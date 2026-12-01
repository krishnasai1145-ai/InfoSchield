import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { Layout } from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import AIScan from './pages/AIScan'
import ThreatDetection from './pages/ThreatDetection'
import SecurityScore from './pages/SecurityScore'
import AIAdvisor from './pages/AIAdvisor'
import PhishingDetection from './pages/PhishingDetection'
import ThreatPredictor from './pages/ThreatPredictor'
import Plans from './pages/Plans'
import Settings from './pages/Settings'

function Guard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}
function Public({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <Navigate to="/home" replace /> : <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"    element={<Public><Login /></Public>} />
        <Route path="/register" element={<Public><Register /></Public>} />

        <Route element={<Guard><Layout /></Guard>}>
          <Route path="/home"             element={<Home />} />
          <Route path="/ai-scan"          element={<AIScan />} />
          <Route path="/threat-detection" element={<ThreatDetection />} />
          <Route path="/security-score"   element={<SecurityScore />} />
          <Route path="/ai-advisor"       element={<AIAdvisor />} />
          <Route path="/phishing"         element={<PhishingDetection />} />
          <Route path="/threat-predictor" element={<ThreatPredictor />} />
          <Route path="/plans"            element={<Plans />} />
          <Route path="/settings"         element={<Settings />} />
        </Route>

        <Route path="/"  element={<Navigate to="/home" replace />} />
        <Route path="*"  element={<Navigate to="/home" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
