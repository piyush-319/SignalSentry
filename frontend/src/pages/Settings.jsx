import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Bell,
  Mail,
  Send,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'

import DashboardLayout from '@/components/layout/DashboardLayout'
import {
  getNotificationSettings,
  updateNotificationSettings,
  sendTestNotification,
} from '@/services/notificationService'

function Toggle({ label, description, checked, disabled, onChange, icon: Icon }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
          <Icon size={19} />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">{label}</p>
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? 'bg-violet-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  )
}

export default function SettingsPage() {
  const queryClient = useQueryClient()
  const [notice, setNotice] = useState(null)
  const [testingChannel, setTestingChannel] = useState(null)

  const {
    data: settings,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['notification-settings'],
    queryFn: getNotificationSettings,
    staleTime: 0,
    retry: 1,
  })

  const updateMutation = useMutation({
    mutationFn: updateNotificationSettings,
    onSuccess: (data) => {
      queryClient.setQueryData(['notification-settings'], data)
      setNotice({ type: 'success', text: 'Notification settings saved.' })
    },
    onError: (error) => {
      setNotice({
        type: 'error',
        text: error.response?.data?.detail || 'Unable to save notification settings.',
      })
    },
  })

  const testMutation = useMutation({
    mutationFn: sendTestNotification,
    onMutate: (channel) => setTestingChannel(channel),
    onSuccess: (data) => {
      setNotice({ type: 'success', text: data.message })
    },
    onError: (error) => {
      setNotice({
        type: 'error',
        text: error.response?.data?.detail || 'Test notification failed.',
      })
    },
    onSettled: () => setTestingChannel(null),
  })

  const changeSetting = (field, value) => {
    setNotice(null)
    updateMutation.mutate({ [field]: value })
  }

  const canTest = (channel) => (
    settings?.master_enabled &&
    settings?.[`${channel}_enabled`] &&
    !testMutation.isPending
  )

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-slate-500">
          <LoaderCircle className="animate-spin" size={18} />
          Loading notification settings...
        </div>
      </DashboardLayout>
    )
  }

  if (isError || !settings) {
    return (
      <DashboardLayout>
        <div className="rounded-xl border border-red-200 bg-white p-6">
          <p className="font-semibold text-red-700">Unable to load notification settings.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white"
          >
            <RefreshCw size={15} /> Retry
          </button>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Notification Settings</h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage SignalSentry incident notification delivery.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching || updateMutation.isPending}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <ShieldCheck className="shrink-0 text-blue-600" size={22} />
          <p className="text-sm text-blue-800">
            Monitoring and alert generation continue even when notifications are disabled.
          </p>
        </div>

        {notice && (
          <div className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${
            notice.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-700'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}>
            {notice.type === 'success'
              ? <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
              : <XCircle size={17} className="mt-0.5 shrink-0" />}
            {notice.text}
          </div>
        )}

        <section className="space-y-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Delivery Controls</h2>
            <p className="mt-1 text-xs text-slate-500">
              Changes are saved automatically.
            </p>
          </div>

          <Toggle
            label="Master Notifications"
            description="Enable or disable all outgoing incident notifications."
            icon={Bell}
            checked={settings.master_enabled}
            disabled={updateMutation.isPending}
            onChange={(value) => changeSetting('master_enabled', value)}
          />

          <Toggle
            label="Gmail Notifications"
            description="Send incident alerts to configured email recipients."
            icon={Mail}
            checked={settings.email_enabled}
            disabled={updateMutation.isPending}
            onChange={(value) => changeSetting('email_enabled', value)}
          />

          <Toggle
            label="Telegram Notifications"
            description="Send incident alerts to configured Telegram recipients."
            icon={Send}
            checked={settings.telegram_enabled}
            disabled={updateMutation.isPending}
            onChange={(value) => changeSetting('telegram_enabled', value)}
          />
        </section>

        <section className="space-y-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Test Notifications</h2>
            <p className="mt-1 text-xs text-slate-500">
              Send a test message to all active recipients configured for that channel.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Mail size={18} className="text-violet-600" />
                Test Email
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Verify SMTP delivery to your configured email recipient.
              </p>
              <button
                type="button"
                disabled={!canTest('email')}
                onClick={() => testMutation.mutate('email')}
                className="mt-4 w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {testingChannel === 'email' ? 'Sending...' : 'Send Test Email'}
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Send size={18} className="text-violet-600" />
                Test Telegram
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Verify Telegram bot delivery to your configured chat.
              </p>
              <button
                type="button"
                disabled={!canTest('telegram')}
                onClick={() => testMutation.mutate('telegram')}
                className="mt-4 w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {testingChannel === 'telegram' ? 'Sending...' : 'Send Test Telegram'}
              </button>
            </div>
          </div>
        </section>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">
            Current delivery status
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
            <span className={`rounded-full px-3 py-1 ${
              settings.master_enabled ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'
            }`}>
              Master: {settings.master_enabled ? 'ON' : 'OFF'}
            </span>
            <span className={`rounded-full px-3 py-1 ${
              settings.email_enabled ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'
            }`}>
              Gmail: {settings.email_enabled ? 'ON' : 'OFF'}
            </span>
            <span className={`rounded-full px-3 py-1 ${
              settings.telegram_enabled ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'
            }`}>
              Telegram: {settings.telegram_enabled ? 'ON' : 'OFF'}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            Last updated: {settings.updated_at ? new Date(settings.updated_at).toLocaleString() : 'Not available'}
          </p>
        </div>
      </div>
    </DashboardLayout>
  )
}
