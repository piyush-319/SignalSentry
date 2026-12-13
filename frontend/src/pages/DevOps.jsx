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
  GitBranch,
  GitCommit,
  ExternalLink,
  LoaderCircle,
  Workflow,
} from 'lucide-react'

import DashboardLayout from '@/components/layout/DashboardLayout'
import {
  getDockerStatus,
  getGitHubActionsRuns,
} from '@/services/devopsService'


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


function getRunStatus(run) {
  if (run.status !== 'completed') {
    return {
      label: run.status === 'in_progress'
        ? 'Running'
        : run.status === 'queued'
          ? 'Queued'
          : run.status ?? 'Unknown',
      className: 'bg-blue-50 text-blue-700',
      icon: LoaderCircle,
    }
  }

  if (run.conclusion === 'success') {
    return {
      label: 'Success',
      className: 'bg-green-50 text-green-700',
      icon: CheckCircle2,
    }
  }

  if (['failure', 'timed_out', 'action_required'].includes(run.conclusion)) {
    return {
      label: 'Failed',
      className: 'bg-red-50 text-red-700',
      icon: XCircle,
    }
  }

  if (run.conclusion === 'cancelled') {
    return {
      label: 'Cancelled',
      className: 'bg-amber-50 text-amber-700',
      icon: AlertCircle,
    }
  }

  return {
    label: run.conclusion ?? 'Completed',
    className: 'bg-slate-100 text-slate-700',
    icon: CheckCircle2,
  }
}


function formatDate(value) {
  if (!value) return 'Not available'

  return new Date(value).toLocaleString()
}


function getDuration(run) {
  if (!run.run_started_at) return 'Not available'

  const start = new Date(run.run_started_at).getTime()
  const end = new Date(
    run.status === 'completed'
      ? run.updated_at
      : Date.now(),
  ).getTime()

  const seconds = Math.max(0, Math.floor((end - start) / 1000))

  if (seconds < 60) return `${seconds}s`

  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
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

  const {
    data: githubData,
    isLoading: githubLoading,
    isError: githubError,
    error: githubQueryError,
    isFetching: githubFetching,
    refetch: refetchGithub,
  } = useQuery({
    queryKey: ['devops-github-actions'],
    queryFn: getGitHubActionsRuns,
    refetchInterval: 60000,
    staleTime: 30000,
    retry: 1,
  })

  const containers = data?.container_details ?? []
  const runs = githubData?.runs ?? []
  const dockerConnected = data?.docker_status === 'connected'

  const successfulRuns = runs.filter(
    (run) => run.status === 'completed' && run.conclusion === 'success',
  ).length

  const failedRuns = runs.filter(
    (run) => run.status === 'completed' && run.conclusion === 'failure',
  ).length

  const activeRuns = runs.filter(
    (run) => ['in_progress', 'queued'].includes(run.status),
  ).length

  const handleRefresh = () => {
    refetch()
    refetchGithub()
  }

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
              Monitor Docker infrastructure and GitHub Actions CI/CD pipelines.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={isFetching || githubFetching}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                isFetching || githubFetching ? 'animate-spin' : ''
              }`}
            />
            Refresh
          </button>
        </div>

        {/* Docker Error */}
        {isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error?.response?.data?.detail || error?.message || 'Unable to load Docker information.'}
          </div>
        )}

        {/* Docker Monitoring */}
        {isLoading ? (
          <p className="py-12 text-center text-sm text-slate-500">
            Loading Docker metrics...
          </p>
        ) : data ? (
          <>
            <div className="flex items-center gap-2">
              <Container className="h-5 w-5 text-violet-600" />
              <h2 className="text-lg font-semibold text-slate-900">
                Docker Infrastructure
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Docker Engine</p>
                  <h3 className="mt-1 text-lg font-semibold text-slate-900">
                    Container Runtime
                  </h3>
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
                Last checked: {formatDate(data.checked_at)}
              </p>
            </div>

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
                <h3 className="font-semibold text-slate-900">
                  Docker Containers
                </h3>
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
                              healthy ? 'text-green-700' : 'text-slate-700'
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

            <p className="text-xs text-slate-500">
              Docker information refreshes automatically every 30 seconds.
              Last checked: {formatDate(data.checked_at)}
            </p>
          </>
        ) : null}

        {/* GitHub Actions */}
        <div className="flex items-center gap-2 border-t border-slate-200 pt-6">
          <GitBranch className="h-5 w-5 text-violet-600" />
          <h2 className="text-lg font-semibold text-slate-900">
            GitHub Actions CI/CD
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500">Connected Repository</p>
              <h3 className="mt-1 font-semibold text-slate-900">
                {githubData?.repository ?? 'piyush-319/SignalSentry'}
              </h3>
            </div>

            <a
              href="https://github.com/piyush-319/SignalSentry/actions"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              View Workflows
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        {githubError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {githubQueryError?.response?.data?.detail ||
              githubQueryError?.message ||
              'Unable to load GitHub Actions data.'}
          </div>
        )}

        {githubLoading ? (
          <div className="rounded-xl border border-slate-200 bg-white py-12 text-center">
            <LoaderCircle className="mx-auto h-7 w-7 animate-spin text-violet-600" />
            <p className="mt-3 text-sm text-slate-500">
              Loading GitHub Actions runs...
            </p>
          </div>
        ) : githubData ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                title="Total Workflow Runs"
                value={githubData.total_count ?? 0}
                subtitle="Repository workflow executions"
                icon={Workflow}
              />

              <MetricCard
                title="Successful Runs"
                value={successfulRuns}
                subtitle="Success in latest 10 runs"
                icon={CheckCircle2}
              />

              <MetricCard
                title="Failed Runs"
                value={failedRuns}
                subtitle="Failure in latest 10 runs"
                icon={XCircle}
              />

              <MetricCard
                title="Active Runs"
                value={activeRuns}
                subtitle="Running or queued"
                icon={Activity}
              />
            </div>

            {/* Workflow Runs */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    Recent Workflow Runs
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Latest GitHub Actions executions
                  </p>
                </div>

                <span className="text-xs text-slate-500">
                  Auto-refresh: 60 seconds
                </span>
              </div>

              {runs.length === 0 ? (
                <div className="py-10 text-center">
                  <Workflow className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="mt-2 text-sm text-slate-500">
                    No workflow runs found.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {runs.map((run) => {
                    const status = getRunStatus(run)
                    const StatusIcon = status.icon

                    return (
                      <div
                        key={run.id}
                        className="rounded-lg border border-slate-200 p-4"
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Workflow className="h-4 w-4 text-violet-600" />
                              <h4 className="font-medium text-slate-900">
                                {run.name ?? 'GitHub Actions Workflow'}
                              </h4>

                              <span className="text-xs text-slate-400">
                                #{run.run_number}
                              </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-600">
                              {run.workflow_name}
                            </p>
                          </div>

                          <span
                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${status.className}`}
                          >
                            <StatusIcon className={`h-4 w-4 ${
                              run.status === 'in_progress' ? 'animate-spin' : ''
                            }`} />
                            {status.label}
                          </span>
                        </div>

                        <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <GitBranch className="h-4 w-4 text-slate-400" />
                            <span>{run.branch ?? 'Unknown branch'}</span>
                          </div>

                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <GitCommit className="h-4 w-4 text-slate-400" />
                            <span className="font-mono">
                              {run.head_sha?.slice(0, 7) ?? 'Unknown'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <Clock className="h-4 w-4 text-slate-400" />
                            <span>{getDuration(run)}</span>
                          </div>

                          <div className="text-xs text-slate-500">
                            Event: {run.event ?? 'Unknown'}
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          <span className="text-xs text-slate-500">
                            Started: {formatDate(run.created_at)}
                          </span>

                          {run.html_url && (
                            <a
                              href={run.html_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 hover:text-violet-900"
                            >
                              View Run
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </>
        ) : null}

      </div>
    </DashboardLayout>
  )
}
