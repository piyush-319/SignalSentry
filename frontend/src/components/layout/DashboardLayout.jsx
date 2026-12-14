import Sidebar from './Sidebar'
import Header from './Header'
import { useTheme } from '@/context/useTheme'

export default function DashboardLayout({ children }) {
  const { theme } = useTheme()

  return (
    <div
      data-theme={theme}
      className="min-h-screen bg-[#f8fafc] transition-colors duration-200"
    >
      <Sidebar />

      <div className="theme-workspace min-h-screen pl-64">
        <Header />

        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
