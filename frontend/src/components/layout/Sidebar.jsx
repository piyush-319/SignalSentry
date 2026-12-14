import { NavLink } from 'react-router-dom'
import { useTheme } from '@/context/useTheme'
import {
  Activity,
  Bell,
  FlaskConical,
  LayoutDashboard,
  Network,
  Settings,
  Workflow,
  ShieldCheck,
  ChevronLeft,
  Globe,
  Server,
  Boxes,
} from 'lucide-react'

const navigation = [
  {
    title: 'MAIN MENU',
       items: [
      { name: 'Overview', path: '/', icon: LayoutDashboard },
      { name: 'Network Devices', path: '/devices', icon: Network },
      { name: 'Applications', path: '/applications', icon: Globe },
      { name: 'Server Monitoring', path: '/server', icon: Server },
      { name: 'Topology', path: '/topology', icon: Workflow },
      { name: 'Live Monitoring', path: '/monitoring', icon: Activity },
      { name: 'DevOps Monitoring', path: '/devops', icon: Boxes },
    ],
  },
  {
    title: 'OPERATIONS',
    items: [
      { name: 'Alerts & Incidents', path: '/alerts', icon: Bell },
      { name: 'Simulator', path: '/simulator', icon: FlaskConical },
    ],
  },
]

export default function Sidebar() {
  const { theme } = useTheme()
  const light = theme === 'light'

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col transition-colors duration-200 ${light ? "bg-white text-slate-700 border-r border-slate-200" : "bg-[#101629] text-slate-300"}`}>
      {/* Brand */}
      <div className={`flex h-[76px] items-center gap-3 border-b px-6 ${light ? "border-slate-200" : "border-white/10"}`}>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-lg shadow-violet-900/40">
          <Activity size={23} strokeWidth={2.5} />
        </div>

        <div>
          <h1 className={`text-lg font-bold tracking-wide ${light ? "text-slate-900" : "text-white"}`}>
            Signal<span className="text-violet-400">Sentry</span>
          </h1>
          <p className="text-[10px] font-medium tracking-[2px] text-slate-500">
            NETWORK INTELLIGENCE
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
        {navigation.map((section) => (
          <div key={section.title}>
            <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.8px] text-slate-500">
              {section.title}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition-all ${
                        isActive
                          ? 'bg-violet-600 text-white shadow-md shadow-violet-950/40'
                          : light ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-900' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Settings */}
      <div className={`border-t px-4 py-4 ${light ? "border-slate-200" : "border-white/10"}`}>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition-all ${
              isActive
                ? 'bg-violet-600 text-white'
                : light ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-900' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`
          }
        >
          <Settings size={18} />
          Settings
        </NavLink>
      </div>

      {/* User profile */}
      <div className={`border-t p-4 ${light ? "border-slate-200" : "border-white/10"}`}>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/20 text-violet-300">
            <ShieldCheck size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <p className={`text-sm font-semibold ${light ? "text-slate-800" : "text-white"}`}>Administrator</p>
            <p className="text-xs text-slate-500">System Admin</p>
          </div>

          <ChevronLeft className="rotate-180 text-slate-500" size={16} />
        </div>
      </div>
    </aside>
  )
}
