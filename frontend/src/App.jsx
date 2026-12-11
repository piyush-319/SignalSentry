import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import DashboardLayout from '@/components/layout/DashboardLayout'

const Overview = lazy(() => import('@/pages/Overview'))
const NetworkDevices = lazy(() => import('@/pages/NetworkDevices'))
const LiveMonitoring = lazy(() => import('@/pages/LiveMonitoring'))
const Applications = lazy(() => import('@/pages/Applications'))
const ServerMonitoring = lazy(() => import('@/pages/ServerMonitoring'))
const DevOps = lazy(() => import('@/pages/DevOps'))
const Alerts = lazy(() => import('@/pages/Alerts'))
const NetworkTopology = lazy(() => import('@/pages/NetworkTopology'))

function PlaceholderPage() {
  const location = useLocation()

  const titles = {
    '/topology': 'Network Topology',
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
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
          Loading SignalSentry...
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/devices" element={<NetworkDevices />} />
        <Route path="/monitoring" element={<LiveMonitoring />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/server" element={<ServerMonitoring />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/devops" element={<DevOps />} />
        <Route path="/topology" element={<NetworkTopology />} />
        <Route path="/simulator" element={<PlaceholderPage />} />
        <Route path="/settings" element={<PlaceholderPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default App
