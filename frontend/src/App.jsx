import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import DashboardLayout from '@/components/layout/DashboardLayout'
import Overview from '@/pages/Overview'
import NetworkDevices from '@/pages/NetworkDevices'
import LiveMonitoring from '@/pages/LiveMonitoring'
import Applications from '@/pages/Applications'
import ServerMonitoring from '@/pages/ServerMonitoring'
import DevOps from '@/pages/DevOps'
import Alerts from '@/pages/Alerts'
function PlaceholderPage() {
  const location = useLocation()

  const titles = {
    '/topology': 'Network Topology',
    '/alerts': 'Alerts & Incidents',
    '/simulator': 'Network Simulator',
    '/settings': 'Settings',
  }

  return (
    <DashboardLayout>
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="text-xl font-bold text-slate-800">
          {titles[location.pathname]}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          This module is under development.
        </p>
      </div>
    </DashboardLayout>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Overview />} />
      <Route path="/devices" element={<NetworkDevices />} />
      <Route path="/monitoring" element={<LiveMonitoring />} />
      <Route path="/applications" element={<Applications />} />
      <Route path="/server" element={<ServerMonitoring />} />
      <Route path="/topology" element={<PlaceholderPage />} />
      <Route path="/simulator" element={<PlaceholderPage />} />
      <Route path="/settings" element={<PlaceholderPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
      <Route path="/alerts" element={<Alerts />} />
      <Route path="/devops" element={<DevOps />} />
    </Routes>
  )
}

export default App
