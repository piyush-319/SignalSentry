import { useState } from 'react'
import {
  Plus, Search, Pencil, Trash2, RefreshCw,
  Globe, X, CheckCircle2, XCircle,
  Loader2, ExternalLink, Play, History,
} from 'lucide-react'

import DashboardLayout from '@/components/layout/DashboardLayout'

import {
  useApplications,
  useApplicationHistory,
  useCreateApplication,
  useUpdateApplication,
  useDeleteApplication,
  useCheckApplication,
} from '@/hooks/useApplications'

const initialForm = {
  name: '',
  url: '',
  application_type: 'website',
  http_method: 'GET',
  expected_status_code: 200,
  check_interval_seconds: 60,
  timeout_seconds: 10,
  is_enabled: true,
}

export default function Applications() {
  const { data: applications = [], isLoading, isFetching, isError, error, refetch } =
    useApplications()

  const createMutation = useCreateApplication()
  const updateMutation = useUpdateApplication()
  const deleteMutation = useDeleteApplication()
  const checkMutation = useCheckApplication()

  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [formError, setFormError] = useState('')
  const [selectedId, setSelectedId] = useState(null)

  const {
    data: history = [],
    isLoading: historyLoading,
    isError: historyError,
    error: historyQueryError,
  } = useApplicationHistory(selectedId)

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(initialForm)
    setFormError('')
  }

  const openAddForm = () => {
    setForm(initialForm)
    setEditingId(null)
    setFormError('')
    setShowForm(true)
  }

  const openEditForm = (application) => {
    setForm({
      name: application.name,
      url: application.url,
      application_type: application.application_type,
      http_method: application.http_method,
      expected_status_code: application.expected_status_code,
      check_interval_seconds: application.check_interval_seconds,
      timeout_seconds: application.timeout_seconds,
      is_enabled: application.is_enabled,
    })

    setEditingId(application.id)
    setFormError('')
    setShowForm(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    const payload = {
      ...form,
      expected_status_code: Number(form.expected_status_code),
      check_interval_seconds: Number(form.check_interval_seconds),
      timeout_seconds: Number(form.timeout_seconds),
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          applicationId: editingId,
          data: payload,
        })
      } else {
        await createMutation.mutateAsync(payload)
      }

      closeForm()
    } catch (err) {
      setFormError(
        err.response?.data?.detail || 'Unable to save application.'
      )
    }
  }

  const handleDelete = async (application) => {
    if (
      window.confirm(
        `Delete application "${application.name}"? Its monitoring history will also be deleted.`
      )
    ) {
      try {
        await deleteMutation.mutateAsync(application.id)

        if (selectedId === application.id) {
          setSelectedId(null)
        }
      } catch (err) {
        window.alert(
          err.response?.data?.detail || 'Unable to delete application.'
        )
      }
    }
  }

  const handleCheck = async (applicationId) => {
    try {
      await checkMutation.mutateAsync(applicationId)
    } catch (err) {
      window.alert(
        err.response?.data?.detail || 'Application check failed.'
      )
    }
  }

  const filteredApplications = applications.filter((application) =>
    [application.name, application.url, application.application_type]
      .some((value) =>
        String(value).toLowerCase().includes(search.toLowerCase())
      )
  )

  const enabledCount = applications.filter((app) => app.is_enabled).length
  const disabledCount = applications.length - enabledCount

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100'

  const isSaving =
    createMutation.isPending || updateMutation.isPending

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Application Monitoring
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Monitor website and API availability, HTTP status and response time.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
          >
            <Plus size={18} />
            Add Application
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total Applications</p>
            <p className="mt-2 text-3xl font-bold text-slate-800">
              {applications.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Enabled Applications</p>
            <p className="mt-2 text-3xl font-bold text-emerald-600">
              {enabledCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Disabled Applications</p>
            <p className="mt-2 text-3xl font-bold text-slate-500">
              {disabledCount}
            </p>
          </div>
        </div>

        {/* Inventory */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-slate-800">
                Application Inventory
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Applications retrieved from the database
              </p>
            </div>

            <div className="flex gap-2">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search applications..."
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-violet-500 sm:w-60"
                />
              </div>

              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                title="Refresh applications"
              >
                <RefreshCw size={18} className={isFetching ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-slate-500">
              <Loader2 className="animate-spin" size={20} />
              Loading applications...
            </div>
          ) : isError ? (
            <div className="p-8 text-center text-sm text-red-600">
              Failed to load applications: {error?.message}
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="p-12 text-center">
              <Globe size={35} className="mx-auto text-slate-300" />
              <p className="mt-3 font-medium text-slate-700">
                No applications found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Add an application or change your search.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Application</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Interval</th>
                    <th className="px-5 py-3">Monitoring</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredApplications.map((application) => (
                    <tr key={application.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {application.name}
                        </p>
                        <a
                          href={application.url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 flex items-center gap-1 text-xs text-slate-500 hover:text-violet-600"
                        >
                          {application.url}
                          <ExternalLink size={12} />
                        </a>
                      </td>

                      <td className="px-5 py-4 capitalize text-slate-600">
                        {application.application_type}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {application.check_interval_seconds}s
                      </td>

                      <td className="px-5 py-4">
                        {application.is_enabled ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2 size={13} />
                            Enabled
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                            <XCircle size={13} />
                            Disabled
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCheck(application.id)}
                            disabled={
                              checkMutation.isPending ||
                              !application.is_enabled
                            }
                            title="Check Now"
                            className="rounded-lg border border-slate-200 p-2 text-emerald-600 hover:bg-emerald-50 disabled:opacity-40"
                          >
                            <Play size={16} />
                          </button>

                          <button
                            onClick={() => setSelectedId(application.id)}
                            title="View History"
                            className="rounded-lg border border-slate-200 p-2 text-violet-600 hover:bg-violet-50"
                          >
                            <History size={16} />
                          </button>

                          <button
                            onClick={() => openEditForm(application)}
                            title="Edit"
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(application)}
                            title="Delete"
                            className="rounded-lg border border-slate-200 p-2 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* History */}
        {selectedId && (
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="font-semibold text-slate-800">
                  Monitoring History
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Latest recorded application checks
                </p>
              </div>

              <button
                onClick={() => setSelectedId(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {historyLoading ? (
              <div className="p-8 text-center text-slate-500">
                Loading history...
              </div>
            ) : historyError ? (
              <div className="p-8 text-center text-sm text-red-600">
                Failed to load monitoring history: {historyQueryError?.message || 'Please try again.'}
              </div>
            ) : history.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No monitoring records available yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">HTTP Code</th>
                      <th className="px-5 py-3">Response Time</th>
                      <th className="px-5 py-3">Checked At</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {history.map((record) => (
                      <tr key={record.id}>
                        <td className="px-5 py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                              record.status === 'online'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {record.status}
                          </span>
                        </td>

                        <td className="px-5 py-3 text-slate-600">
                          {record.http_status_code ?? 'N/A'}
                        </td>

                        <td className="px-5 py-3 text-slate-600">
                          {record.response_time_ms != null
                            ? `${record.response_time_ms} ms`
                            : 'N/A'}
                        </td>

                        <td className="px-5 py-3 text-slate-500">
                          {new Date(record.checked_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Add / Edit Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
            <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    {editingId ? 'Edit Application' : 'Add Application'}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Configure application health monitoring
                  </p>
                </div>

                <button
                  onClick={closeForm}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 p-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Application Name
                  </label>
                  <input
                    required
                    maxLength={100}
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Example Website"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Website / API URL
                  </label>
                  <input
                    required
                    type="url"
                    value={form.url}
                    onChange={(e) =>
                      setForm({ ...form, url: e.target.value })
                    }
                    placeholder="https://example.com"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Application Type
                    </label>
                    <select
                      value={form.application_type}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          application_type: e.target.value,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="website">Website</option>
                      <option value="api">API</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      HTTP Method
                    </label>
                    <select
                      value={form.http_method}
                      onChange={(e) =>
                        setForm({ ...form, http_method: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="GET">GET</option>
                      <option value="HEAD">HEAD</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Expected HTTP Status
                    </label>
                    <input
                      type="number"
                      min="100"
                      max="599"
                      required
                      value={form.expected_status_code}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          expected_status_code: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Check Interval (seconds)
                    </label>
                    <input
                      type="number"
                      min="30"
                      max="3600"
                      required
                      value={form.check_interval_seconds}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          check_interval_seconds: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Timeout (seconds)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="60"
                      required
                      value={form.timeout_seconds}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          timeout_seconds: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-6">
                    <input
                      id="application-enabled"
                      type="checkbox"
                      checked={form.is_enabled}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          is_enabled: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-violet-600"
                    />
                    <label
                      htmlFor="application-enabled"
                      className="text-sm font-medium text-slate-700"
                    >
                      Enable Monitoring
                    </label>
                  </div>
                </div>

                {formError && (
                  <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {Array.isArray(formError)
                      ? formError.map((item) => item.msg).join(', ')
                      : formError}
                  </div>
                )}

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
                  >
                    {isSaving && <Loader2 size={16} className="animate-spin" />}
                    {editingId ? 'Save Changes' : 'Add Application'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  )
}
