-- Nostalgia Analytics — Supabase schema (run entire file in SQL Editor)

-- ── Sites (one row per customer property) ──

create table if not exists public.na_sites (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  domain text,
  site_key text not null unique,
  report_secret text not null,
  created_at timestamptz not null default now()
);

-- ── Page views (UA-style hits) ──

create table if not exists public.na_page_views (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.na_sites(id) on delete cascade,
  path text not null,
  referrer text,
  utm jsonb not null default '{}'::jsonb,
  device_class text,
  session_id text not null,
  visitor_id text,
  duration_ms int check (duration_ms is null or duration_ms >= 0),
  created_at timestamptz not null default now()
);

create index if not exists na_page_views_site_created_idx
  on public.na_page_views (site_id, created_at desc);

create index if not exists na_page_views_site_path_idx
  on public.na_page_views (site_id, path);

-- ── Custom events (goals / conversions) ──

create table if not exists public.na_events (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.na_sites(id) on delete cascade,
  event_name text not null,
  path text,
  session_id text,
  properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists na_events_site_created_idx
  on public.na_events (site_id, created_at desc);

create index if not exists na_events_name_idx
  on public.na_events (site_id, event_name, created_at desc);

-- ── RLS: anon can insert via RPC only; no public select ──

alter table public.na_sites enable row level security;
alter table public.na_page_views enable row level security;
alter table public.na_events enable row level security;

drop policy if exists "na_sites_no_public" on public.na_sites;
create policy "na_sites_no_public" on public.na_sites for all using (false);

drop policy if exists "na_page_views_no_public" on public.na_page_views;
create policy "na_page_views_no_public" on public.na_page_views for all using (false);

drop policy if exists "na_events_no_public" on public.na_events;
create policy "na_events_no_public" on public.na_events for all using (false);

-- ── Tracker RPC (public site_key writes) ──

create or replace function public.na_track(
  p_site_key text,
  p_kind text,
  p_payload jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_site_id uuid;
  v_path text;
  v_session text;
begin
  select id into v_site_id
  from public.na_sites
  where site_key = nullif(trim(p_site_key), '');

  if v_site_id is null then
    return jsonb_build_object('ok', false, 'error', 'invalid_site_key');
  end if;

  v_path := left(coalesce(p_payload->>'path', '/'), 500);
  v_session := left(coalesce(p_payload->>'session_id', 'anon'), 120);

  if p_kind = 'pageview' then
    insert into public.na_page_views (
      site_id, path, referrer, utm, device_class, session_id, visitor_id, duration_ms
    ) values (
      v_site_id,
      v_path,
      left(nullif(p_payload->>'referrer', ''), 500),
      coalesce(p_payload->'utm', '{}'::jsonb),
      left(nullif(p_payload->>'device_class', ''), 32),
      v_session,
      left(nullif(p_payload->>'visitor_id', ''), 120),
      nullif((p_payload->>'duration_ms')::int, 0)
    );
  elsif p_kind = 'event' then
    insert into public.na_events (
      site_id, event_name, path, session_id, properties
    ) values (
      v_site_id,
      left(coalesce(p_payload->>'event_name', 'custom'), 120),
      v_path,
      v_session,
      coalesce(p_payload->'properties', '{}'::jsonb)
    );
  else
    return jsonb_build_object('ok', false, 'error', 'invalid_kind');
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

grant execute on function public.na_track(text, text, jsonb) to anon, authenticated;

-- Browser tracking: hosted Supabase PostgREST allows CORS from any origin for RPC.
-- Tracker sends apikey, Authorization, Content-Type, and x-client-info (see public/na.js).
-- Smoke test: npm run verify:track (with VITE_* env set)

-- ── Dashboard RPC (report_secret reads aggregates) ──

create or replace function public.na_dashboard_report(
  p_site_key text,
  p_secret text,
  p_days int default 7
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_site_id uuid;
  since timestamptz;
  days_clamped int;
begin
  select id into v_site_id
  from public.na_sites
  where site_key = nullif(trim(p_site_key), '')
    and report_secret = nullif(trim(p_secret), '');

  if v_site_id is null then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  days_clamped := greatest(1, least(coalesce(p_days, 7), 90));
  since := now() - (days_clamped || ' days')::interval;

  return jsonb_build_object(
    'generated_at', now(),
    'days', days_clamped,
    'site_name', (select name from public.na_sites where id = v_site_id),
    'overview', jsonb_build_object(
      'pageviews', (
        select count(*)::int from public.na_page_views
        where site_id = v_site_id and created_at >= since
      ),
      'sessions', (
        select count(distinct session_id)::int from public.na_page_views
        where site_id = v_site_id and created_at >= since
      ),
      'visitors', (
        select count(distinct coalesce(visitor_id, session_id))::int
          from public.na_page_views
        where site_id = v_site_id and created_at >= since
      ),
      'avg_session_seconds', (
        select coalesce(round((
          select avg(sdur)::numeric
          from (
            select sum(coalesce(duration_ms, 0)) as sdur
            from public.na_page_views
            where site_id = v_site_id and created_at >= since
            group by session_id
          ) x
        ), 1), 0)
      ),
      'total_minutes', (
        select coalesce(round((sum(coalesce(duration_ms, 0)) / 60000.0)::numeric, 1), 0)
        from public.na_page_views
        where site_id = v_site_id and created_at >= since
      )
    ),
    'top_pages', coalesce((
      select jsonb_agg(jsonb_build_object('path', path, 'views', views) order by views desc)
      from (
        select path, count(*)::int as views
        from public.na_page_views
        where site_id = v_site_id and created_at >= since
        group by path
        order by views desc
        limit 12
      ) t
    ), '[]'::jsonb),
    'sources', coalesce((
      select jsonb_agg(jsonb_build_object('source', source, 'sessions', sessions) order by sessions desc)
      from (
        select
          coalesce(nullif(trim(referrer), ''), '(direct)') as source,
          count(distinct session_id)::int as sessions
        from public.na_page_views
        where site_id = v_site_id and created_at >= since
        group by 1
        order by sessions desc
        limit 10
      ) s
    ), '[]'::jsonb),
    'utm_sources', coalesce((
      select jsonb_agg(jsonb_build_object('utm_source', utm_source, 'sessions', sessions) order by sessions desc)
      from (
        select
          coalesce(nullif(trim(utm->>'utm_source'), ''), '(none)') as utm_source,
          count(distinct session_id)::int as sessions
        from public.na_page_views
        where site_id = v_site_id and created_at >= since
        group by 1
        order by sessions desc
        limit 10
      ) u
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(jsonb_build_object('device', device, 'sessions', sessions) order by sessions desc)
      from (
        select coalesce(device_class, 'unknown') as device, count(distinct session_id)::int as sessions
        from public.na_page_views
        where site_id = v_site_id and created_at >= since
        group by 1
      ) d
    ), '[]'::jsonb),
    'daily', coalesce((
      select jsonb_agg(jsonb_build_object('day', day, 'pageviews', pageviews, 'sessions', sessions) order by day asc)
      from (
        select
          (date_trunc('day', created_at at time zone 'utc'))::date as day,
          count(*)::int as pageviews,
          count(distinct session_id)::int as sessions
        from public.na_page_views
        where site_id = v_site_id and created_at >= since
        group by 1
      ) dd
    ), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object('event_name', event_name, 'count', cnt) order by cnt desc)
      from (
        select event_name, count(*)::int as cnt
        from public.na_events
        where site_id = v_site_id and created_at >= since
        group by event_name
      ) e
    ), '[]'::jsonb)
  );
end;
$$;

grant execute on function public.na_dashboard_report(text, text, int) to anon, authenticated;

-- ── Demo site (change secrets before production) ──

insert into public.na_sites (name, domain, site_key, report_secret)
values (
  'Demo Site',
  'localhost',
  'demo_site_key_change_me',
  'demo_report_secret_change_me'
)
on conflict (site_key) do nothing;
