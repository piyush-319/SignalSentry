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

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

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

export default function OverviewCharts() {
  return (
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
  )
}
