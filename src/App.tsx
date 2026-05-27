import { Route, Routes } from 'react-router-dom'
import { useNostalgiaAnalytics } from './hooks/useNostalgiaAnalytics'
import { Dashboard } from './pages/Dashboard'
import { Install } from './pages/Install'
import { Landing } from './pages/Landing'

export default function App() {
  useNostalgiaAnalytics()

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/install" element={<Install />} />
    </Routes>
  )
}
