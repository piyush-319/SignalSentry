import Sidebar from './Sidebar'
import Header from './Header'

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Sidebar />

      <div className="min-h-screen pl-64">
        <Header />

        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
