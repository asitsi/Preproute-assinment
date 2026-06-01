import { NavLink, useLocation } from 'react-router-dom'
import {
  History,
  LayoutDashboard,
  PenLine,
  Settings,
  Users,
} from 'lucide-react'

const icons = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tests/new', icon: PenLine, label: 'Create', match: '/tests' },
  { to: '/dashboard', icon: Users, label: 'Users' },
  { to: '/tracking', icon: History, label: 'Tracking' },
  { to: '/dashboard', icon: Settings, label: 'Settings' },
]

export function IconRail() {
  const { pathname } = useLocation()
  return (
    <aside className="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-[#e8ecf1] bg-white py-4">
      {icons.map(({ to, icon: Icon, label, match }) => (
        <NavLink
          key={label}
          to={to}
          title={label}
          className={({ isActive }) => {
            const active = match ? pathname.startsWith(match) : isActive
            return `flex h-10 w-10 items-center justify-center rounded-lg transition ${
              active
                ? 'bg-[#ebf3ff] text-[#4b8bf4]'
                : 'text-[#94a3b8] hover:bg-[#f8fafc] hover:text-[#64748b]'
            }`
          }}
        >
          <Icon size={20} />
        </NavLink>
      ))}
    </aside>
  )
}
