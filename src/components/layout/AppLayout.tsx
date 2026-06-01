import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, LayoutDashboard, LogOut, PenLine, Search } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { UserProfileMenu } from '@/components/layout/UserProfileMenu'

const PREPROUTE_LOGO = '/preproute lofo.png'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  {
    to: '/tests/new',
    label: 'Test Creation',
    icon: PenLine,
    end: false,
    match: (path: string) => path.startsWith('/tests'),
  },
  {
    to: '/tracking',
    label: 'Test Tracking',
    icon: Search,
    end: true,
  },
]

export function AppLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isNavActive = (item: (typeof navItems)[0]) => {
    if (item.match) return item.match(location.pathname)
    return item.end
      ? location.pathname === item.to
      : location.pathname.startsWith(item.to)
  }

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      {/* White sidebar — Figma */}
      <aside className="flex w-[220px] shrink-0 flex-col border-r border-[#e8ecf1] bg-white">
        <div className="px-5 py-6">
          <img
            src={PREPROUTE_LOGO}
            alt="PrepRoute"
            className="h-8 w-auto"
            draggable={false}
          />
        </div>
        <nav className="flex-1 space-y-0.5 px-3">
          {navItems.map((item) => {
            const { to, label, icon: Icon, end } = item
            const active = isNavActive(item)
            return (
              <NavLink
                key={label}
                to={to}
                end={end}
                className={`relative flex items-center gap-3 rounded-r-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#ebf3ff] text-[#4b8bf4]'
                    : 'text-[#64748b] hover:bg-[#f8fafc] hover:text-[#334155]'
                }`}
              >
                {active && (
                  <span className="absolute top-1/2 left-0 h-8 w-1 -translate-y-1/2 rounded-r bg-[#4b8bf4]" />
                )}
                <Icon size={18} strokeWidth={active ? 2.25 : 2} />
                {label}
              </NavLink>
            )
          })}
        </nav>
        <div className="border-t border-[#e8ecf1] p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#64748b] hover:bg-[#f8fafc]"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[64px] shrink-0 items-center justify-end gap-4 border-b border-[#e8ecf1] bg-white px-8">
          <button
            type="button"
            className="relative rounded-lg p-2 text-[#64748b] hover:bg-[#f8fafc]"
            aria-label="Notifications"
          >
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
          </button>
          <UserProfileMenu />
        </header>

        <main className="flex-1 overflow-auto bg-[#f8fafc] p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
