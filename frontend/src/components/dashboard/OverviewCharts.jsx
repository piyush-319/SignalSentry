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

function buildChartData(measurements, field) {
  const buckets = new Map()

  measurements
    .filter((item) => item[field] != null && item.checked_at)
    .forEach((item) => {
      const timestamp = new Date(item.checked_at)
      if (Number.isNaN(timestamp.getTime())) return

      const minute = new Date(timestamp)
      minute.setSeconds(0, 0)
      const key = minute.toISOString()

      const bucket = buckets.get(key) ?? {
        timestamp: key,
        total: 0,
        count: 0,
      }

      bucket.total += Number(item[field])
      bucket.count += 1
      buckets.set(key, bucket)
    })

  return [...buckets.values()]
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    .map((bucket) => ({
      time: new Date(bucket.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      value: Number((bucket.total / bucket.count).toFixed(2)),
    }))
}

function EmptyChart({ message }) {
  return (
    <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">
      {message}
    </div>
  )
}

export default function OverviewCharts({ measurements = [] }) {
  const latencyData = buildChartData(measurements, 'latency_ms')
  const packetData = buildChartData(measurements, 'packet_loss_percent')

  return (
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Network Latency</CardTitle>
          <p className="text-xs text-slate-400">
            Average latency across monitored devices · Last 50 checks per device
          </p>
        </CardHeader>
        <CardContent>
          <div className="h-[260px] w-full">
            {latencyData.length === 0 ? (
              <EmptyChart message="No latency measurements available yet." />
            ) : (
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
                    dataKey="value"
                    name="Latency"
                    unit=" ms"
                    stroke="#8b5cf6"
                    strokeWidth={2.5}
                    fill="url(#latencyFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Packet Loss</CardTitle>
          <p className="text-xs text-slate-400">
            Average packet loss across monitored devices · Last 50 checks per device
          </p>
        </CardHeader>
        <CardContent>
          <div className="h-[260px] w-full">
            {packetData.length === 0 ? (
              <EmptyChart message="No packet-loss measurements available yet." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={packetData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="value"
                    name="Packet loss"
                    unit="%"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
