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

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Line,
  LineChart,
} from 'recharts'

import DashboardLayout from '@/components/layout/DashboardLayout'
import { useDevices } from '@/hooks/useDevices'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import { Badge } from '@/components/ui/badge'

const latencyData = [
  { time: '09:00', latency: 24 },
  { time: '10:00', latency: 31 },
  { time: '11:00', latency: 27 },
  { time: '12:00', latency: 42 },
  { time: '13:00', latency: 35 },
  { time: '14:00', latency: 29 },
  { time: '15:00', latency: 32 },
  { time: '16:00', latency: 26 },
  { time: '17:00', latency: 21 },
]

const packetData = [
  { time: '09:00', loss: 0 },
  { time: '10:00', loss: 0.2 },
  { time: '11:00', loss: 0.1 },
  { time: '12:00', loss: 0.8 },
  { time: '13:00', loss: 0.3 },
  { time: '14:00', loss: 0 },
  { time: '15:00', loss: 0.1 },
  { time: '16:00', loss: 0 },
  { time: '17:00', loss: 0 },
]

const incidents = [
  {
    title: 'Example Web Server unreachable',
    time: '12 minutes ago',
    severity: 'Critical',
  },
  {
    title: 'Elevated network latency',
    time: '38 minutes ago',
    severity: 'Warning',
  },
  {
    title: 'Monitoring service recovered',
    time: '1 hour ago',
    severity: 'Info',
  },
]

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
    isLoading,
    isError,
    error,
  } = useDevices()

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-[1600px] space-y-7">

        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-800">
                Network Overview
              </h1>
              <Badge className="border-violet-200 bg-violet-50 text-violet-700">
                Demo Preview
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
                Device inventory is connected to the live backend API.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/10 px-5 py-4">
              <CheckCircle2 className="text-emerald-300" size={27} />
              <div>
                <p className="text-lg font-bold">API Connected</p>
                <p className="text-xs text-slate-300">Backend device service</p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Devices"
            value="25"
            subtitle="Demo metric"
            icon={Network}
            color="bg-violet-50 text-violet-600"
          />
          <StatCard
            title="Online Devices"
            value="22"
            subtitle="Demo metric"
            trend="88%"
            icon={Wifi}
            color="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            title="Offline Devices"
            value="3"
            subtitle="Demo metric"
            icon={ShieldAlert}
            color="bg-rose-50 text-rose-600"
          />
          <StatCard
            title="Active Incidents"
            value="2"
            subtitle="Demo metric"
            icon={Activity}
            color="bg-amber-50 text-amber-600"
          />
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Network Latency</CardTitle>
              <p className="text-xs text-slate-400">Sample chart data</p>
            </CardHeader>
            <CardContent>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={latencyData}>
                    <defs>
                      <linearGradient id="latencyFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e9edf5" />
                    <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="latency"
                      stroke="#8b5cf6"
                      strokeWidth={2.5}
                      fill="url(#latencyFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Packet Loss</CardTitle>
              <p className="text-xs text-slate-400">Sample chart data</p>
            </CardHeader>
            <CardContent>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={packetData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e9edf5" />
                    <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="loss"
                      stroke="#f59e0b"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </section>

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
              {isLoading ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  Loading devices...
                </p>
              ) : isError ? (
                <p className="py-8 text-center text-sm text-rose-600">
                  Unable to load devices: {error?.message || 'API error'}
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
                    {devices.map((device) => (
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
                          Not available yet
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
                description="Sample network events"
              />
            </CardHeader>

            <CardContent>
              <div className="space-y-5">
                {incidents.map((incident, index) => (
                  <div key={index} className="flex gap-3">
                    <div className="mt-1">
                      {incident.severity === 'Critical' ? (
                        <ShieldAlert className="text-rose-500" size={18} />
                      ) : incident.severity === 'Warning' ? (
                        <Activity className="text-amber-500" size={18} />
                      ) : (
                        <CheckCircle2 className="text-emerald-500" size={18} />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">
                        {incident.title}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {incident.time}
                      </p>
                      <p className="mt-2 text-[10px] font-semibold uppercase text-slate-400">
                        {incident.severity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <footer className="flex justify-between border-t border-slate-200 pt-5 text-xs text-slate-400">
          <span>SignalSentry · Network Intelligence Platform</span>
          <span>Dashboard Preview</span>
        </footer>
      </div>
    </DashboardLayout>
  )
}
