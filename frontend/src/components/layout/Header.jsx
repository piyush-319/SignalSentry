import { useLocation } from 'react-router-dom'
import {
  Search,
  Bell,
  Sun,
  Moon,
  Monitor,
  ChevronDown,
  Command,
  Check,
} from 'lucide-react'
import { useTheme } from '@/context/useTheme'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'

const pageTitles = {
  '/': 'Overview Dashboard',
  '/devices': 'Network Devices',
  '/topology': 'Network Topology',
  '/monitoring': 'Live Monitoring',
  '/applications': 'Applications',
  '/server': 'Server Monitoring',
  '/devops': 'DevOps',
  '/alerts': 'Alerts & Incidents',
  '/simulator': 'Network Simulator',
  '/settings': 'Settings',
}

const themeOptions = [
  { value: 'hybrid', label: 'Hybrid', description: 'Dark sidebar, light workspace', icon: Monitor },
  { value: 'dark', label: 'Full Dark', description: 'Dark workspace and sidebar', icon: Moon },
  { value: 'light', label: 'Full Light', description: 'Light workspace and sidebar', icon: Sun },
]

export default function Header() {
  const location = useLocation()
  const title = pageTitles[location.pathname] || 'SignalSentry'
  const { theme, setTheme } = useTheme()

  const ActiveThemeIcon =
    themeOptions.find((option) => option.value === theme)?.icon || Monitor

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

        {/* Appearance */}
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-violet-600"
            aria-label="Appearance settings"
            title="Appearance"
          >
            <ActiveThemeIcon size={19} />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
              <DropdownMenuLabel>Appearance</DropdownMenuLabel>
              {themeOptions.map((option) => {
                const Icon = option.icon

                return (
                  <DropdownMenuRadioItem
                    key={option.value}
                    value={option.value}
                    className="min-h-12 py-2 pr-8"
                  >
                    <Icon size={17} className="mr-2 text-muted-foreground" />
                    <span className="flex flex-1 flex-col gap-0.5">
                      <span className="font-medium">{option.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {option.description}
                      </span>
                    </span>
                    {theme === option.value && (
                      <Check size={16} className="ml-auto text-violet-600" />
                    )}
                  </DropdownMenuRadioItem>
                )
              })}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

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
