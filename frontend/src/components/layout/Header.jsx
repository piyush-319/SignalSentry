import { useLocation } from 'react-router-dom'
import {
  Search,
  Bell,
  Sun,
  ChevronDown,
  Command,
} from 'lucide-react'

const pageTitles = {
  '/': 'Overview Dashboard',
  '/devices': 'Network Devices',
  '/topology': 'Network Topology',
  '/monitoring': 'Live Monitoring',
  '/alerts': 'Alerts & Incidents',
  '/simulator': 'Network Simulator',
  '/settings': 'Settings',
}

export default function Header() {
  const location = useLocation()
  const title = pageTitles[location.pathname] || 'SignalSentry'

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-8 backdrop-blur">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-800">
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Monitor your network infrastructure
        </p>
      </div>

      <div className="flex items-center gap-5">
        {/* Search */}
        <div className="hidden h-10 w-64 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 md:flex">
          <Search size={16} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
          />
          <span className="flex items-center gap-1 rounded border border-slate-200 bg-white px-1.5 py-1 text-[10px] text-slate-400">
            <Command size={10} /> K
          </span>
        </div>

        {/* Theme placeholder */}
        <button
          type="button"
          aria-label="Theme settings"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-violet-600"
        >
          <Sun size={19} />
        </button>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-violet-600"
        >
          <Bell size={19} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-violet-600" />
        </button>

        {/* Profile */}
        <div className="flex cursor-pointer items-center gap-2 border-l border-slate-200 pl-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
            A
          </div>

          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-slate-700">
              Administrator
            </p>
            <p className="text-[10px] text-slate-400">Admin Account</p>
          </div>

          <ChevronDown size={15} className="text-slate-400" />
        </div>
      </div>
    </header>
  )
}
