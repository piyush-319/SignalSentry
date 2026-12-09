
import { useQuery } from '@tanstack/react-query'
import {
  Boxes,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  Container,
  Activity,
} from 'lucide-react'

import DashboardLayout from '@/components/layout/DashboardLayout'
import { getDockerStatus } from '@/services/devopsService'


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


export default function DevOps() {
  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['devops-docker'],
    queryFn: getDockerStatus,
    refetchInterval: 30000,
    staleTime: 15000,
    retry: 1,
  })

  const containers = data?.container_details ?? []

  const dockerConnected = data?.docker_status === 'connected'

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Boxes className="h-6 w-6 text-violet-600" />

              <h1 className="text-2xl font-bold text-slate-900">
                DevOps Monitoring
              </h1>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Monitor Docker infrastructure and container runtime health.
            </p>
          </div>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
        </div>

        {/* Error */}
        {isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error?.response?.data?.detail || error?.message || 'Unable to load Docker information. Check the backend connection.'}
          </div>
        )}

        {isLoading ? (
          <p className="py-12 text-center text-sm text-slate-500">
            Loading DevOps metrics...
          </p>
        ) : data ? (
          <>
            {/* Docker Information */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Docker Engine</p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">
                    Container Runtime
                  </h2>
                </div>

                <div
                  className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${
                    dockerConnected
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {dockerConnected ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  Docker {data.docker_status}
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-500">
                Last checked: {new Date(data.checked_at).toLocaleString()}
              </p>
            </div>

            {/* Metric Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <MetricCard
                title="Docker Status"
                value={dockerConnected ? 'Connected' : 'Unavailable'}
                subtitle="Docker engine connection"
                icon={Activity}
              />

              <MetricCard
                title="Running Containers"
                value={data.containers_running}
                subtitle="Currently active containers"
                icon={Container}
              />

              <MetricCard
                title="Stopped Containers"
                value={data.containers_stopped}
                subtitle="Inactive containers"
                icon={Boxes}
              />
            </div>

            {/* Container List */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4">
                <h2 className="font-semibold text-slate-900">
                  Docker Containers
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Container images, runtime status and health
                </p>
              </div>

              {containers.length === 0 ? (
                <div className="py-8 text-center">
                  <AlertCircle className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="mt-2 text-sm text-slate-500">
                    No container details available.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {containers.map((item, index) => {
                    const running = String(item.status ?? '')
                      .toLowerCase()
                      .includes('running')

                    const image = Array.isArray(item.image)
                      ? item.image.join(', ')
                      : item.image ?? 'Unknown image'

                    const healthy = String(item.health ?? '')
                      .toLowerCase() === 'healthy'

                    return (
                      <div
                        key={item.id ?? item.name ?? index}
                        className="rounded-lg border border-slate-200 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            {running ? (
                              <CheckCircle2 className="h-5 w-5 text-green-600" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-500" />
                            )}

                            <div>
                              <p className="text-sm font-medium text-slate-800">
                                {item.name ?? `Container ${index + 1}`}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {image}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              running
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {item.status ?? 'Unknown'}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-xs">
                          <span className="text-slate-500">
                            Health:
                            <span className={`ml-1 font-medium ${
                              healthy
                                ? 'text-green-700'
                                : 'text-slate-700'
                            }`}>
                              {item.health ?? 'Unknown'}
                            </span>
                          </span>

                          <span className="text-slate-500">
                            Runtime:
                            <span className="ml-1 font-medium text-slate-700">
                              {running ? 'Active' : 'Inactive'}
                            </span>
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Monitoring Information */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-violet-600" />
                <h2 className="font-semibold text-slate-900">
                  Monitoring Information
                </h2>
              </div>

              <p className="mt-2 text-sm text-slate-500">
                Docker information refreshes automatically every 30 seconds.
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Last checked: {new Date(data.checked_at).toLocaleString()}
              </p>
            </div>
          </>
        ) : null}
      </div>
    </DashboardLayout>
  )
}
