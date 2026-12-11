import { useState } from 'react'
import {
  useAlerts,
  useAlertCorrelations,
  useResolveAlert,
} from '@/hooks/useAlerts'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ShieldAlert,
  Clock3,
} from 'lucide-react'

import DashboardLayout from '@/components/layout/DashboardLayout'

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-lg p-2 ${color}`}>
          <Icon size={20} />
        </div>
      </div>
      <h2 className="mt-3 text-3xl font-bold text-slate-800">{value}</h2>
    </div>
  )
}

function SeverityBadge({ severity }) {
  const styles = {
    critical: 'bg-rose-50 text-rose-700 border-rose-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    info: 'bg-blue-50 text-blue-700 border-blue-200',
  }

  return (
    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold uppercase ${styles[severity?.toLowerCase()] || styles.info}`}>
      {severity}
    </span>
  )
}

function StatusBadge({ status }) {
  const resolved = status?.toLowerCase() === 'resolved'

  return (
    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
      resolved
        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
        : 'border-rose-200 bg-rose-50 text-rose-700'
    }`}>
      {status}
    </span>
  )
}

export default function Alerts() {
  const [statusFilter, setStatusFilter] = useState('all')
  const [severityFilter, setSeverityFilter] = useState('all')

  const alertsQuery = useAlerts(statusFilter, severityFilter)
  const correlationsQuery = useAlertCorrelations()
  const resolveMutation = useResolveAlert()

  const alerts = alertsQuery.data ?? []
  const correlations = correlationsQuery.data ?? []

  const loading = alertsQuery.isLoading
  const correlationLoading = correlationsQuery.isLoading
  const error =
    resolveMutation.error?.response?.data?.detail ||
    resolveMutation.error?.message ||
    alertsQuery.error?.response?.data?.detail ||
    alertsQuery.error?.message ||
    ''

  const correlationError =
    correlationsQuery.error?.response?.data?.detail ||
    correlationsQuery.error?.message ||
    ''

  const handleResolve = (alertId) => {
    resolveMutation.mutate(alertId)
  }

  const handleRefresh = () => {
    alertsQuery.refetch()
    correlationsQuery.refetch()
  }

  const openCount = alerts.filter((alert) => alert.status === 'open').length
  const criticalCount = alerts.filter((alert) => alert.severity === 'critical').length
  const resolvedCount = alerts.filter((alert) => alert.status === 'resolved').length

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-[1600px] space-y-7">

        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Alerts & Incidents
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Monitor, track and manage infrastructure incidents.
            </p>
          </div>

          <button
          onClick={handleRefresh}
          disabled={alertsQuery.isFetching || correlationsQuery.isFetching}
	  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={alertsQuery.isFetching || correlationsQuery.isFetching ? 'animate-spin' : ''} />
            Refresh
          </button>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Alerts"
            value={alerts.length}
            icon={Activity}
            color="bg-violet-50 text-violet-600"
          />
          <StatCard
            title="Open Incidents"
            value={openCount}
            icon={AlertTriangle}
            color="bg-rose-50 text-rose-600"
          />
          <StatCard
            title="Critical Alerts"
            value={criticalCount}
            icon={ShieldAlert}
            color="bg-amber-50 text-amber-600"
          />
          <StatCard
            title="Resolved Incidents"
            value={resolvedCount}
            icon={CheckCircle2}
            color="bg-emerald-50 text-emerald-600"
          />
        </section>
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-800">
                Intelligent Incident Correlation
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Related open events detected within a 5-minute window
              </p>
            </div>

            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">
              {correlations.length} correlated groups
            </span>
          </div>

          {correlationLoading ? (
            <p className="py-6 text-center text-sm text-slate-400">
              Loading correlated incidents...
            </p>
          ) : correlationError ? (
            <p className="rounded-lg bg-rose-50 p-4 text-sm text-rose-600">
              {correlationError}
            </p>
          ) : correlations.length === 0 ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-500" />
              <p className="font-medium text-slate-700">
                No correlated incidents
              </p>
              <p className="mt-1 text-sm text-slate-400">
                No related open events detected across monitoring sources.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {correlations.map((group, index) => (
                <div
                  key={`${group.started_at}-${index}`}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <ShieldAlert className="h-5 w-5 text-amber-500" />
                      <h3 className="font-semibold text-slate-800">
                        Correlated Incident Group
                      </h3>
                      <SeverityBadge severity={group.severity} />
                    </div>

                    <span className="text-xs text-slate-500">
                      {group.incident_count} related incidents
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.source_types.map((source) => (
                      <span
                        key={source}
                        className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600"
                      >
                        {source}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 rounded-lg bg-amber-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                      Possible Root Cause
                    </p>
                    <p className="mt-1 text-sm text-slate-700">
                      {group.possible_root_cause}
                    </p>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Correlation Confidence
                      </p>
                      <p className="mt-1 text-2xl font-semibold text-violet-700">
                        {group.confidence_score ?? "—"}{group.confidence_score != null ? "%" : ""}
                      </p>
                      <p className="text-xs text-slate-400">
                        Rule-based estimate, not a statistical probability
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Correlation Basis
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-600">
                        {(group.correlation_basis ?? []).map((basis, i) => (
                          <li key={i}>{basis}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {(group.impacted_devices?.length > 0 ||
                    group.impacted_applications?.length > 0) && (
                    <div className="mt-4">
                      <p className="mb-2 text-sm font-semibold text-slate-700">
                        Impacted Assets
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {group.impacted_devices?.length > 0 && (
                          <div className="rounded-lg bg-slate-50 p-3">
                            <p className="mb-2 text-xs font-semibold uppercase text-slate-500">
                              Network Devices
                            </p>
                            {group.impacted_devices.map((device) => (
                              <p key={device.id} className="text-sm text-slate-700">
                                {device.name} <span className="text-xs text-slate-400">({device.ip_address})</span>
                              </p>
                            ))}
                          </div>
                        )}
                        {group.impacted_applications?.length > 0 && (
                          <div className="rounded-lg bg-slate-50 p-3">
                            <p className="mb-2 text-xs font-semibold uppercase text-slate-500">
                              Applications
                            </p>
                            {group.impacted_applications.map((application) => (
                              <p key={application.id} className="text-sm text-slate-700">
                                {application.name}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {group.troubleshooting_suggestions?.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-sm font-semibold text-slate-700">
                        Troubleshooting Suggestions
                      </p>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-500">
                        {group.troubleshooting_suggestions.map((suggestion, i) => (
                          <li key={i}>{suggestion}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="mb-3 text-sm font-semibold text-slate-700">
                      Related Incidents
                    </p>

                    <div className="space-y-2">
                      {group.incidents.map((incident) => (
                        <div
                          key={incident.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3"
                        >
                          <div>
                            <p className="text-sm font-medium text-slate-700">
                              #{incident.id} — {incident.title}
                            </p>
                            <p className="text-xs capitalize text-slate-400">
                              {incident.source_type}
                            </p>
                          </div>
                          <SeverityBadge severity={incident.severity} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-800">Incident History</h2>
              <p className="mt-1 text-xs text-slate-400">
                Live records retrieved from the SignalSentry API
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none focus:border-violet-400"
              >
                <option value="all">All Status</option>
                <option value="open">Open</option>
                <option value="resolved">Resolved</option>
              </select>

              <select
                value={severityFilter}
                onChange={(event) => setSeverityFilter(event.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none focus:border-violet-400"
              >
                <option value="all">All Severity</option>
                <option value="critical">Critical</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <p className="py-12 text-center text-sm text-slate-500">
              Loading incidents...
            </p>
          ) : alerts.length === 0 ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="mx-auto text-emerald-500" size={35} />
              <p className="mt-3 font-medium text-slate-700">No alerts found</p>
              <p className="mt-1 text-sm text-slate-400">
                No incidents match the selected filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs text-slate-400">
                    <th className="px-3 py-3 font-medium">INCIDENT</th>
                    <th className="px-3 py-3 font-medium">SOURCE</th>
                    <th className="px-3 py-3 font-medium">SEVERITY</th>
                    <th className="px-3 py-3 font-medium">STATUS</th>
                    <th className="px-3 py-3 font-medium">STARTED AT</th>
                    <th className="px-3 py-3 font-medium">ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {alerts.map((alert) => (
                    <tr key={alert.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70">
                      <td className="px-3 py-4">
                        <p className="font-semibold text-slate-700">{alert.title}</p>
                        <p className="mt-1 max-w-xs truncate text-xs text-slate-400">
                          {alert.description || 'No description'}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Incident #{alert.id}
                        </p>
                      </td>

                      <td className="px-3 py-4 text-xs capitalize text-slate-600">
                        {alert.source_type}
                      </td>

                      <td className="px-3 py-4">
                        <SeverityBadge severity={alert.severity} />
                      </td>

                      <td className="px-3 py-4">
                        <StatusBadge status={alert.status} />
                      </td>

                      <td className="px-3 py-4 text-xs text-slate-500">
                        <div className="flex items-center gap-1">
                          <Clock3 size={13} />
                          {new Date(alert.started_at).toLocaleString()}
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        {alert.status === 'open' ? (
                          <button
                            onClick={() => handleResolve(alert.id)}
                            disabled={resolveMutation.isPending && resolveMutation.variables === alert.id}
                            className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                          >
                            {resolveMutation.isPending && resolveMutation.variables === alert.id ? 'Resolving...' : 'Resolve'}
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Completed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="flex justify-between border-t border-slate-200 pt-5 text-xs text-slate-400">
          <span>SignalSentry · Alert Management</span>
          <span>Live API Data</span>
        </footer>

      </div>
    </DashboardLayout>
  )
}
