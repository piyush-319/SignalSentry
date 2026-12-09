import { useState } from 'react'
import {
  Activity,
  RefreshCw,
  Wifi,
  WifiOff,
  Clock,
  Gauge,
  AlertCircle,
} from 'lucide-react'

import DashboardLayout from '@/components/layout/DashboardLayout'
import { useDevices } from '@/hooks/useDevices'
import {
  useDeviceHistory,
  useCheckDevice,
} from '@/hooks/useMonitoring'

function MetricCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <Icon className="h-5 w-5 text-violet-600" />
      </div>
      <p className="mt-3 text-2xl font-semibold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  )
}

export default function LiveMonitoring() {
  const [selectedDeviceId, setSelectedDeviceId] = useState('')

  const {
    data: devices = [],
    isLoading: devicesLoading,
    isError: devicesError,
    error: devicesQueryError,
  } = useDevices()

  const selectedDevice = devices.find(
    (device) => String(device.id) === String(selectedDeviceId)
  )

  const {
    data: history = [],
    isLoading: historyLoading,
    isError: historyError,
    error: historyQueryError,
    refetch,
    isFetching,
  } = useDeviceHistory(selectedDeviceId)

  const checkMutation = useCheckDevice()

  const latest = history[0]


  const onlineCount = history.filter(
    (item) => item.status === 'online'
  ).length

  const handleCheck = () => {
    if (selectedDeviceId) {
      checkMutation.mutate(Number(selectedDeviceId))
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="h-6 w-6 text-violet-600" />
              <h1 className="text-2xl font-bold text-slate-900">
                Live Monitoring
              </h1>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Real-time network device monitoring and measurement history.
            </p>
          </div>

          <button
            onClick={handleCheck}
            disabled={!selectedDeviceId || checkMutation.isPending || historyLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                checkMutation.isPending ? 'animate-spin' : ''
              }`}
            />
            {checkMutation.isPending ? 'Checking...' : 'Check Now'}
          </button>
        </div>

        {devicesError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {devicesQueryError?.response?.data?.detail || devicesQueryError?.message || 'Please try again.'}
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Select Monitoring Device
          </label>

          <select
            value={selectedDeviceId}
            onChange={(event) => setSelectedDeviceId(event.target.value)}
            disabled={devicesLoading || devices.length === 0}
            className="w-full max-w-md rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          >
            <option value="">
              {devicesLoading ? 'Loading devices...' : 'Select a device'}
            </option>

            {devices.map((device) => (
              <option key={device.id} value={device.id}>
                {device.name} — {device.ip_address}
              </option>
            ))}
          </select>
        </div>

        {!selectedDeviceId && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Activity className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 font-semibold text-slate-800">
              Select a device to begin
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose a monitored device to view its actual measurements.
            </p>
          </div>
        )}

        {selectedDeviceId && (
          <>
            {historyError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {historyQueryError?.response?.data?.detail || historyQueryError?.message || 'Please try again.'}
              </div>
            )}

            {checkMutation.isError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {checkMutation.error?.response?.data?.detail || checkMutation.error?.message || 'Please try again.'}
              </div>
            )}

            {checkMutation.isSuccess && (
              <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                Device check completed successfully.
              </div>
            )}

            {historyLoading ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Loading measurements...
              </p>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <MetricCard
                    title="Current Status"
                    value={latest?.status?.toUpperCase() ?? 'NO DATA'}
                    subtitle={selectedDevice?.name ?? 'Selected device'}
                    icon={latest?.status === 'online' ? Wifi : WifiOff}
                  />

                  <MetricCard
                    title="Latency"
                    value={
                      latest?.latency_ms != null
                        ? `${latest.latency_ms.toFixed(2)} ms`
                        : 'N/A'
                    }
                    subtitle="Latest ICMP measurement"
                    icon={Gauge}
                  />

                  <MetricCard
                    title="Packet Loss"
                    value={
                      latest?.packet_loss_percent != null
                        ? `${latest.packet_loss_percent}%`
                        : 'N/A'
                    }
                    subtitle="Latest measurement"
                    icon={Activity}
                  />

                  <MetricCard
                    title="Successful Checks"
                    value={`${onlineCount}/${history.length}`}
                    subtitle="From loaded history"
                    icon={Clock}
                  />
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-semibold text-slate-900">
                        Measurement History
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        Latest 50 saved measurements
                      </p>
                    </div>

                    <button
                      onClick={() => refetch()}
                      disabled={isFetching}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`h-4 w-4 ${
                          isFetching ? 'animate-spin' : ''
                        }`}
                      />
                      Refresh
                    </button>
                  </div>

                  {history.length === 0 ? (
                    <div className="py-10 text-center">
                      <AlertCircle className="mx-auto h-8 w-8 text-slate-400" />
                      <p className="mt-2 text-sm text-slate-500">
                        No measurements available. Click Check Now to run
                        the first check.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs text-slate-500">
                            <th className="px-3 py-3 font-medium">Status</th>
                            <th className="px-3 py-3 font-medium">Latency</th>
                            <th className="px-3 py-3 font-medium">Packet Loss</th>
                            <th className="px-3 py-3 font-medium">Checked At</th>
                          </tr>
                        </thead>

                        <tbody>
                          {history.map((item) => (
                            <tr
                              key={item.id}
                              className="border-b border-slate-100 last:border-0"
                            >
                              <td className="px-3 py-3">
                                <span
                                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                    item.status === 'online'
                                      ? 'bg-green-100 text-green-700'
                                      : 'bg-red-100 text-red-700'
                                  }`}
                                >
                                  {item.status}
                                </span>
                              </td>

                              <td className="px-3 py-3 text-slate-700">
                                {item.latency_ms != null
                                  ? `${item.latency_ms.toFixed(2)} ms`
                                  : 'N/A'}
                              </td>

                              <td className="px-3 py-3 text-slate-700">
                                {item.packet_loss_percent != null
                                  ? `${item.packet_loss_percent}%`
                                  : 'N/A'}
                              </td>

                              <td className="whitespace-nowrap px-3 py-3 text-slate-500">
                                {new Date(item.checked_at).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  )
}
