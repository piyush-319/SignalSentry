import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Network,
  Server,
  ShieldAlert,
  Wifi,
} from 'lucide-react'


import DashboardLayout from '@/components/layout/DashboardLayout'
import { useDevices } from '@/hooks/useDevices'
import { useAlerts } from '@/hooks/useAlerts'
import { useQueries } from '@tanstack/react-query'
import { getDeviceHistory } from '@/services/monitoringService'

import { lazy, Suspense } from 'react'

import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card'

const OverviewCharts = lazy(() => import('@/components/dashboard/OverviewCharts'))

import { Badge } from '@/components/ui/badge'

function StatCard({ title, value, subtitle, icon: Icon, trend, color }) {
  return (
    <Card className="border-slate-200 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <h3 className="mt-3 text-3xl font-bold text-slate-800">
              {value}
            </h3>
            <div className="mt-3 flex items-center gap-1 text-xs text-slate-400">
              {trend && (
                <span className="flex items-center gap-1 font-semibold text-emerald-600">
                  <ArrowUpRight size={14} />
                  {trend}
                </span>
              )}
              {subtitle}
            </div>
          </div>

          <div className={`rounded-xl p-3 ${color}`}>
            <Icon size={22} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function SectionHeading({ title, description, action }) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <div>
        <h3 className="font-semibold text-slate-800">{title}</h3>
        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>
      {action}
    </div>
  )
}

export default function Overview() {
  const {
    data: devices = [],
    isLoading: devicesLoading,
    isError: devicesError,
    error: devicesQueryError,
  } = useDevices()

  const alertsQuery = useAlerts('all', 'all')
  const alerts = alertsQuery.data ?? []

  const deviceHistoryQueries = useQueries({
    queries: devices.map((device) => ({
      queryKey: ['monitoring-history', device.id],
      queryFn: () => getDeviceHistory(device.id, 50),
      enabled: device.is_enabled,
      staleTime: 30000,
      refetchInterval: 60000,
    })),
  })

  const latestMeasurements = devices.map((device, index) => ({
    device,
    measurement: deviceHistoryQueries[index]?.data?.[0] ?? null,
  }))

  const onlineCount = latestMeasurements.filter(
    ({ device, measurement }) =>
      device.is_enabled && measurement?.status === 'online'
  ).length

  const offlineCount = latestMeasurements.filter(
    ({ device, measurement }) =>
      device.is_enabled && measurement?.status === 'offline'
  ).length

  const activeIncidentCount = alerts.filter(
    (alert) => alert.status === 'open'
  ).length

  const recentAlerts = [...alerts]
    .sort((a, b) => new Date(b.started_at) - new Date(a.started_at))
    .slice(0, 4)

  const formatAlertTime = (value) => {
    if (!value) return 'Time unavailable'

    return new Date(value).toLocaleString([], {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-[1600px] space-y-7">

        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-800">
                Network Overview
              </h1>
              <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">
                Live Data
              </Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Monitor your infrastructure health and network performance.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500 shadow-sm">
            <Clock3 size={15} />
            Last 24 hours
          </div>
        </section>

        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#171d38] via-[#24224e] to-[#35236a] p-6 text-white shadow-lg">
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-sm text-violet-200">
                <Activity size={17} />
                NETWORK HEALTH
              </div>
              <h2 className="mt-3 text-3xl font-bold">
                Monitoring Dashboard
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Live device measurements and incident data from the backend.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/10 px-5 py-4">
              <CheckCircle2 className="text-emerald-300" size={27} />
              <div>
                <p className="text-lg font-bold">
                  {devicesError || alertsQuery.isError ? 'API Error' : 'Live Backend'}
                </p>
                <p className="text-xs text-slate-300">
                  Device and alert monitoring
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Devices"
            value={devices.length}
            subtitle="Registered devices"
            icon={Network}
            color="bg-violet-50 text-violet-600"
          />
          <StatCard
            title="Online Devices"
            value={onlineCount}
            subtitle="Latest successful checks"
            icon={Wifi}
            color="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            title="Offline Devices"
            value={offlineCount}
            subtitle="Latest failed checks"
            icon={ShieldAlert}
            color="bg-rose-50 text-rose-600"
          />
          <StatCard
            title="Active Incidents"
            value={activeIncidentCount}
            subtitle="Currently open alerts"
            icon={Activity}
            color="bg-amber-50 text-amber-600"
          />
        </section>

        <Suspense fallback={<div className="h-64 rounded-xl border border-slate-200 bg-white" />}>
          <OverviewCharts
            measurements={deviceHistoryQueries.flatMap(
              (query) => query.data ?? []
            )}
          />
        </Suspense>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card className="border-slate-200 shadow-sm xl:col-span-2">
            <CardHeader>
              <SectionHeading
                title="Monitored Devices"
                description="Actual devices retrieved from PostgreSQL through FastAPI"
                action={<Badge variant="outline">Live API</Badge>}
              />
            </CardHeader>

            <CardContent className="overflow-x-auto">
              {devicesLoading ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  Loading devices...
                </p>
              ) : devicesError ? (
                <p className="py-8 text-center text-sm text-rose-600">
                  Unable to load devices: {devicesQueryError?.message || 'API error'}
                </p>
              ) : devices.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No devices registered yet.
                </p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs text-slate-400">
                      <th className="pb-3 font-medium">DEVICE</th>
                      <th className="pb-3 font-medium">TYPE</th>
                      <th className="pb-3 font-medium">MONITORING</th>
                      <th className="pb-3 font-medium">LATENCY</th>
                    </tr>
                  </thead>

                  <tbody>
                    {latestMeasurements.map(({ device, measurement }) => (
                      <tr
                        key={device.id}
                        className="border-b border-slate-50 last:border-0"
                      >
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                              <Server size={17} />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-700">
                                {device.name}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-400">
                                {device.ip_address}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 text-xs text-slate-500">
                          {device.device_type}
                        </td>

                        <td className="py-4">
                          <Badge
                            className={
                              device.is_enabled
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-slate-100 text-slate-600'
                            }
                          >
                            {device.is_enabled ? 'Enabled' : 'Disabled'}
                          </Badge>
                        </td>

                        <td className="py-4 text-xs text-slate-500">
                          {measurement?.latency_ms != null
                            ? `${measurement.latency_ms.toFixed(2)} ms`
                            : 'No data'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <SectionHeading
                title="Recent Activity"
                description="Latest incidents from the alert service"
              />
            </CardHeader>

            <CardContent>
              <div className="space-y-5">
                {alertsQuery.isLoading ? (
                  <p className="text-xs text-slate-500">Loading recent activity...</p>
                ) : alertsQuery.isError ? (
                  <p className="text-xs text-rose-600">
                    Unable to load alerts: {alertsQuery.error?.message || 'API error'}
                  </p>
                ) : recentAlerts.length === 0 ? (
                  <p className="text-xs text-slate-500">No incidents recorded yet.</p>
                ) : (
                  recentAlerts.map((alert) => (
                    <div key={alert.id} className="flex gap-3">
                      <div className="mt-1">
                        {alert.severity === 'critical' ? (
                          <ShieldAlert className="text-rose-500" size={18} />
                        ) : alert.severity === 'warning' ? (
                          <Activity className="text-amber-500" size={18} />
                        ) : (
                          <CheckCircle2 className="text-emerald-500" size={18} />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-700">
                          {alert.title}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatAlertTime(alert.started_at)}
                        </p>
                        <p className="mt-2 text-[10px] font-semibold uppercase text-slate-400">
                          {alert.severity} · {alert.status}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </section>

        <footer className="flex justify-between border-t border-slate-200 pt-5 text-xs text-slate-400">
          <span>SignalSentry · Network Intelligence Platform</span>
          <span>Live monitoring data</span>
        </footer>
      </div>
    </DashboardLayout>
  )
}
