import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  AlertTriangle,
  AlertCircle,
  Info,
  Check,
  CheckCheck,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import {
  useNotifications,
  useUnreadNotificationCount,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from '@/hooks/useNotifications'

function formatTime(value) {
  if (!value) return ''

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function SeverityIcon({ severity }) {
  if (severity === 'critical') {
    return <AlertCircle size={17} className="text-red-500" />
  }

  if (severity === 'warning') {
    return <AlertTriangle size={17} className="text-amber-500" />
  }

  return <Info size={17} className="text-blue-500" />
}

export default function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  const navigate = useNavigate()

  const { data: notifications = [], isLoading } = useNotifications()
  const { data: unreadData } = useUnreadNotificationCount()

  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()

  const unreadCount = unreadData?.unread_count ?? 0

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('pointerdown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const handleNotificationClick = (notification) => {
    if (!notification.is_read) {
      markRead.mutate(notification.id)
    }

    setIsOpen(false)
    navigate('/alerts')
  }

  const handleMarkAllRead = () => {
    if (unreadCount === 0 || markAllRead.isPending) return
    markAllRead.mutate()
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-violet-600"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isOpen}
        title="Notifications"
      >
        <Bell size={19} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-violet-600 px-1 text-[9px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[min(380px,calc(100vw-24px))] overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-xl">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <h3 className="text-sm font-semibold">Notifications</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {unreadCount} unread
              </p>
            </div>

            <button
              type="button"
              disabled={unreadCount === 0 || markAllRead.isPending}
              onClick={handleMarkAllRead}
              className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-violet-600 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck size={14} />
              {markAllRead.isPending ? 'Marking...' : 'Mark all read'}
            </button>
          </div>

          <div className="max-h-[390px] overflow-y-auto">
            {isLoading ? (
              <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Bell size={25} className="mx-auto mb-2 text-muted-foreground/50" />
                <p className="text-sm font-medium">No notifications yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  New monitoring alerts will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() => handleNotificationClick(notification)}
                  className={`flex w-full items-start gap-3 border-b border-border/60 px-4 py-3 text-left transition hover:bg-accent ${
                    notification.is_read ? 'opacity-75' : 'bg-violet-50/50'
                  }`}
                >
                  <span className="mt-0.5 shrink-0">
                    <SeverityIcon severity={notification.severity} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-foreground">
                        {notification.title}
                      </span>
                      {!notification.is_read && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-violet-600" />
                      )}
                    </span>

                    <span className="mt-1 block line-clamp-2 text-xs leading-5 text-muted-foreground">
                      {notification.description || 'New monitoring alert'}
                    </span>

                    <span className="mt-1.5 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="capitalize">{notification.source_type}</span>
                      <span>·</span>
                      <span>{formatTime(notification.started_at)}</span>
                      {notification.is_read && (
                        <>
                          <span>·</span>
                          <Check size={11} />
                          <span>Read</span>
                        </>
                      )}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>

          <div className="border-t border-border px-4 py-2.5">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false)
                navigate('/alerts')
              }}
              className="w-full text-center text-xs font-semibold text-violet-600 transition hover:text-violet-700"
            >
              View all alerts
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
