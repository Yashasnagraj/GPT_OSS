import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import TelemetryBar from './components/TelemetryBar'
import Starfield from './components/Starfield'
import Dashboard from './pages/Dashboard'
import Classification from './pages/Classification'
import ChangeDetection from './pages/ChangeDetection'
import QA from './pages/QA'
import Explorer from './pages/Explorer'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-space-gradient relative overflow-hidden">
        {/* Animated Starfield Background */}
        <Starfield />

        {/* Main Layout */}
        <div className="relative z-10">
          <Sidebar />
          <TelemetryBar />

          {/* Main Content Area */}
          <main className="ml-72 mt-16">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/classification" element={<Classification />} />
              <Route path="/change-detection" element={<ChangeDetection />} />
              <Route path="/qa" element={<QA />} />
              <Route path="/explorer" element={<Explorer />} />
            </Routes>
          </main>
        </div>

        {/* Ambient Glow Effects */}
        <div className="fixed top-0 left-0 w-96 h-96 bg-isro-neon-blue/10 rounded-full blur-[128px] pointer-events-none" />
        <div className="fixed bottom-0 right-0 w-96 h-96 bg-isro-cosmic-purple/10 rounded-full blur-[128px] pointer-events-none" />
      </div>
    </BrowserRouter>
  )
}

export default App
