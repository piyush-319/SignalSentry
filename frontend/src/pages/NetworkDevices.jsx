import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Plus, Search, Pencil, Trash2, RefreshCw,
  Monitor, X, CheckCircle2,
  XCircle, Loader2
} from 'lucide-react'

import DashboardLayout from '@/components/layout/DashboardLayout'
import { useDevices } from '@/hooks/useDevices'
import {
  createDevice,
  updateDevice,
  deleteDevice,
} from '@/services/deviceService'

const initialForm = {
  name: '',
  hostname: '',
  ip_address: '',
  device_type: 'Server',
  monitoring_method: 'icmp',
  group_id: '',
  is_enabled: true,
}

export default function NetworkDevices() {
  const queryClient = useQueryClient()
  const { data: devices = [], isLoading, isError, error, isFetching, refetch } = useDevices()

  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [formError, setFormError] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const refreshDevices = () =>
    queryClient.invalidateQueries({ queryKey: ['devices'] })

  const createMutation = useMutation({
    mutationFn: createDevice,
    onSuccess: async () => {
      await refreshDevices()
      closeForm()
    },
    onError: (err) => {
      setFormError(err.response?.data?.detail || 'Unable to create device.')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateDevice(id, data),
    onSuccess: async () => {
      await refreshDevices()
      closeForm()
    },
    onError: (err) => {
      setFormError(err.response?.data?.detail || 'Unable to update device.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteDevice,
    onSuccess: refreshDevices,
    onError: (err) => {
      setDeleteError(err.response?.data?.detail || err.message || 'Unable to delete device.')
    },
  })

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

  const openEditForm = (device) => {
    setForm({
      name: device.name,
      hostname: device.hostname,
      ip_address: device.ip_address,
      device_type: device.device_type,
      monitoring_method: device.monitoring_method,
      group_id: device.group_id ?? '',
      is_enabled: device.is_enabled,
    })
    setEditingId(device.id)
    setFormError('')
    setShowForm(true)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setFormError('')

    const payload = {
      ...form,
      group_id: form.group_id ? Number(form.group_id) : null,
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload })
    } else {
      createMutation.mutate(payload)
    }
  }

  const handleDelete = (device) => {
    setDeleteError('')
    if (window.confirm(`Delete device "${device.name}"?`)) {
      deleteMutation.mutate(device.id)
    }
  }

  const filteredDevices = devices.filter((device) =>
    [
      device.name,
      device.hostname,
      device.ip_address,
      device.device_type,
    ].some((value) =>
      String(value).toLowerCase().includes(search.toLowerCase())
    )
  )

  const enabledCount = devices.filter((d) => d.is_enabled).length
  const disabledCount = devices.length - enabledCount

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100'

  const isSaving = createMutation.isPending || updateMutation.isPending

  return (
    <DashboardLayout>
      <div className="space-y-6">

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Network Devices
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage and monitor your network infrastructure.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
          >
            <Plus size={18} />
            Add Device
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total Devices</p>
            <p className="mt-2 text-3xl font-bold text-slate-800">
              {devices.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Enabled Devices</p>
            <p className="mt-2 text-3xl font-bold text-emerald-600">
              {enabledCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Disabled Devices</p>
            <p className="mt-2 text-3xl font-bold text-slate-500">
              {disabledCount}
            </p>
          </div>

        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">

            <div>
              <h2 className="font-semibold text-slate-800">
                Device Inventory
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Devices retrieved from the database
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
                  placeholder="Search devices..."
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-violet-500 sm:w-56"
                />
              </div>

              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
                title="Refresh devices"
              >
                <RefreshCw size={18} className={isFetching ? 'animate-spin' : ''} />
              </button>
            </div>

          </div>

          {deleteError && (
            <div className="mx-5 mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {deleteError}
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-slate-500">
              <Loader2 className="animate-spin" size={20} />
              Loading devices...
            </div>
          ) : isError ? (
            <div className="p-8 text-center text-sm text-red-600">
              Failed to load devices: {error?.response?.data?.detail || error?.message || 'Please try again.'}
            </div>
          ) : filteredDevices.length === 0 ? (
            <div className="p-12 text-center">
              <Monitor size={35} className="mx-auto text-slate-300" />
              <p className="mt-3 font-medium text-slate-700">
                No devices found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Add a device or change your search.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">

                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Device</th>
                    <th className="px-5 py-4">IP Address</th>
                    <th className="px-5 py-4">Type</th>
                    <th className="px-5 py-4">Method</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {filteredDevices.map((device) => (
                    <tr key={device.id} className="hover:bg-slate-50">

                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-800">
                          {device.name}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {device.hostname}
                        </div>
                      </td>

                      <td className="px-5 py-4 font-mono text-xs text-slate-600">
                        {device.ip_address}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {device.device_type}
                      </td>

                      <td className="px-5 py-4 uppercase text-xs text-slate-600">
                        {device.monitoring_method}
                      </td>

                      <td className="px-5 py-4">
                        {device.is_enabled ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2 size={14} />
                            Enabled
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                            <XCircle size={14} />
                            Disabled
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">

                          <button
                            onClick={() => openEditForm(device)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-600"
                            title="Edit device"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(device)}
                            disabled={deleteMutation.isPending}
                            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                            title="Delete device"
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

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">

            <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl">

              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    {editingId ? 'Edit Device' : 'Add New Device'}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Enter device information below.
                  </p>
                </div>

                <button
                  onClick={closeForm}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 p-5">

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Device Name
                  </label>
                  <input
                    required
                    maxLength={100}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Main Router"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Hostname
                  </label>
                  <input
                    required
                    maxLength={255}
                    value={form.hostname}
                    onChange={(e) => setForm({ ...form, hostname: e.target.value })}
                    placeholder="e.g. router.local"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    IP Address
                  </label>
                  <input
                    required
                    value={form.ip_address}
                    onChange={(e) => setForm({ ...form, ip_address: e.target.value })}
                    placeholder="e.g. 192.168.1.1"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Device Type
                    </label>
                    <select
                      value={form.device_type}
                      onChange={(e) => setForm({ ...form, device_type: e.target.value })}
                      className={inputClass}
                    >
                      <option>Router</option>
                      <option>Switch</option>
                      <option>Server</option>
                      <option>Endpoint</option>
                      <option>Public Target</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Monitoring Method
                    </label>
                    <select
                      value={form.monitoring_method}
                      onChange={(e) => setForm({ ...form, monitoring_method: e.target.value })}
                      className={inputClass}
                    >
                      <option value="icmp">ICMP</option>
                      <option value="tcp">TCP</option>
                      <option value="snmp">SNMP</option>
                    </select>
                  </div>

                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Group ID (Optional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.group_id}
                    onChange={(e) => setForm({ ...form, group_id: e.target.value })}
                    placeholder="Leave blank for no group"
                    className={inputClass}
                  />
                </div>

                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.is_enabled}
                    onChange={(e) => setForm({ ...form, is_enabled: e.target.checked })}
                    className="h-4 w-4 accent-violet-600"
                  />
                  Enable monitoring for this device
                </label>

                {formError && (
                  <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {formError}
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
                    {editingId ? 'Save Changes' : 'Add Device'}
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
