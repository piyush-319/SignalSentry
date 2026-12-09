import {
  Activity,
  RefreshCw,
  Server,
  Cpu,
  MemoryStick,
  HardDrive,
  Container,
  Clock,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from 'lucide-react'

import DashboardLayout from '@/components/layout/DashboardLayout'

import {
  useLatestServerMetrics,
  useServerHistory,
  useCheckServerNow,
} from '@/hooks/useServerMonitoring'


function MetricCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <Icon className="h-5 w-5 text-violet-600" />
      </div>

      <p className="mt-3 text-2xl font-semibold text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  )
}


function UsageBar({ label, value }) {
  const percentage = Math.min(Math.max(Number(value) || 0, 0), 100)

  return (
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="text-slate-500">{percentage.toFixed(1)}%</span>
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${
            percentage >= 90
              ? 'bg-red-500'
              : percentage >= 75
                ? 'bg-amber-500'
                : 'bg-violet-600'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}


export default function ServerMonitoring() {
  const {
    data: latest,
    isLoading,
    isError,
    error: latestError,
    refetch: refreshLatest,
    isFetching,
  } = useLatestServerMetrics()

  const {
    data: history = [],
    isLoading: historyLoading,
    isError: historyError,
    error: historyQueryError,
    isFetching: historyFetching,
    refetch: refreshHistory,
  } = useServerHistory(50)

  const checkMutation = useCheckServerNow()

  const containers = latest?.container_details ?? []

  const handleRefresh = () => {
    refreshLatest()
    refreshHistory()
  }

  const handleCheck = () => {
    checkMutation.mutate()
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Server className="h-6 w-6 text-violet-600" />

              <h1 className="text-2xl font-bold text-slate-900">
                Server Monitoring
              </h1>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Real-time server resource utilization and Docker container health.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleRefresh}
              disabled={isFetching || historyFetching}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isFetching || historyFetching ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>

            <button
              onClick={handleCheck}
              disabled={checkMutation.isPending}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50"
            >
              <Activity
                className={`h-4 w-4 ${
                  checkMutation.isPending ? 'animate-spin' : ''
                }`}
              />
              {checkMutation.isPending ? 'Checking...' : 'Check Now'}
            </button>
          </div>
        </div>

        {/* Error messages */}
        {isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {latestError?.response?.data?.detail || latestError?.message || 'Unable to load server metrics. Check the backend connection.'}
          </div>
        )}

        {checkMutation.isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {checkMutation.error?.response?.data?.detail || checkMutation.error?.message || 'Server check failed. Please try again.'}
          </div>
        )}

        {checkMutation.isSuccess && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            Server check completed successfully.
          </div>
        )}

        {isLoading ? (
          <p className="py-12 text-center text-sm text-slate-500">
            Loading server metrics...
          </p>
        ) : latest ? (
          <>
            {/* Server Information */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Monitored Host</p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">
                    {latest.hostname}
                  </h2>
                </div>

                <div className="flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-sm font-medium text-green-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Monitoring Active
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-500">
                Last checked: {new Date(latest.checked_at).toLocaleString()}
              </p>
            </div>

            {/* Metric Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                title="CPU Usage"
                value={`${latest.cpu_percent.toFixed(1)}%`}
                subtitle="Current processor utilization"
                icon={Cpu}
              />

              <MetricCard
                title="Memory Usage"
                value={`${latest.memory_percent.toFixed(1)}%`}
                subtitle={`${latest.memory_used_mb.toFixed(0)} / ${latest.memory_total_mb.toFixed(0)} MB`}
                icon={MemoryStick}
              />

              <MetricCard
                title="Disk Usage"
                value={`${latest.disk_percent.toFixed(1)}%`}
                subtitle={`${latest.disk_used_gb.toFixed(2)} / ${latest.disk_total_gb.toFixed(2)} GB`}
                icon={HardDrive}
              />

              <MetricCard
                title="Running Containers"
                value={latest.containers_running}
                subtitle={`${latest.containers_stopped} stopped containers`}
                icon={Container}
              />
            </div>

            {/* Resource Utilization */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-5 font-semibold text-slate-900">
                Resource Utilization
              </h2>

              <div className="space-y-6">
                <UsageBar
                  label="CPU"
                  value={latest.cpu_percent}
                />

                <UsageBar
                  label="Memory"
                  value={latest.memory_percent}
                />

                <UsageBar
                  label="Disk"
                  value={latest.disk_percent}
                />
              </div>
            </div>

            {/* Docker Status */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-slate-900">
                    Docker Containers
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Container health and runtime status
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    latest.docker_status === 'connected'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  Docker {latest.docker_status}
                </span>
              </div>

              <div className="mb-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-green-50 p-4">
                  <p className="text-sm text-green-700">
                    Running Containers
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-green-800">
                    {latest.containers_running}
                  </p>
                </div>

                <div className="rounded-lg bg-red-50 p-4">
                  <p className="text-sm text-red-700">
                    Stopped Containers
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-red-800">
                    {latest.containers_stopped}
                  </p>
                </div>
              </div>

              {containers.length === 0 ? (
                <p className="py-5 text-center text-sm text-slate-500">
                  No container details available.
                </p>
              ) : (
                <div className="space-y-3">
                  {containers.map((container, index) => {
                    const running =
                      String(container.status ?? '')
                        .toLowerCase()
                        .includes('running')

                    return (
                      <div
                        key={container.id ?? index}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4"
                      >
                        <div className="flex items-center gap-3">
                          {running ? (
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-500" />
                          )}

                          <div>
                            <p className="text-sm font-medium text-slate-800">
                              {container.name ?? container.id ?? `Container ${index + 1}`}
                            </p>

                            <p className="text-xs text-slate-500">
                              {container.image ?? 'Docker container'}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            running
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {container.status ?? 'Unknown'}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Measurement History */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4">
                <h2 className="font-semibold text-slate-900">
                  Server Measurement History
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Latest saved server measurements
                </p>
              </div>

              {historyError ? (
                <p className="py-6 text-center text-sm text-red-600">
                  {historyQueryError?.response?.data?.detail || historyQueryError?.message || 'Unable to load server history.'}
                </p>
              ) : historyLoading ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  Loading history...
                </p>
              ) : history.length === 0 ? (
                <div className="py-8 text-center">
                  <AlertCircle className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="mt-2 text-sm text-slate-500">
                    No server measurements available.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-slate-500">
                        <th className="px-3 py-3 font-medium">CPU</th>
                        <th className="px-3 py-3 font-medium">Memory</th>
                        <th className="px-3 py-3 font-medium">Disk</th>
                        <th className="px-3 py-3 font-medium">Docker</th>
                        <th className="px-3 py-3 font-medium">Checked At</th>
                      </tr>
                    </thead>

                    <tbody>
                      {history.map((item) => (
                        <tr
                          key={item.id}
                          className="border-b border-slate-100 last:border-0"
                        >
                          <td className="px-3 py-3 text-slate-700">
                            {item.cpu_percent.toFixed(1)}%
                          </td>

                          <td className="px-3 py-3 text-slate-700">
                            {item.memory_percent.toFixed(1)}%
                          </td>

                          <td className="px-3 py-3 text-slate-700">
                            {item.disk_percent.toFixed(1)}%
                          </td>

                          <td className="px-3 py-3 text-slate-700">
                            {item.docker_status}
                          </td>

                          <td className="whitespace-nowrap px-3 py-3 text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {new Date(item.checked_at).toLocaleString()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Server className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 font-semibold text-slate-800">
              No Server Metrics Available
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Click Check Now to collect the first server measurement.
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
