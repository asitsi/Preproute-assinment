import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'

function UserAvatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4b8bf4] text-sm font-semibold text-white">
      {initials || 'U'}
    </div>
  )
}

export function UserProfileMenu() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const displayName = user?.name ?? user?.userId ?? 'User'
  const role = user?.role ?? 'Admin'

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  const handleLogout = () => {
    setOpen(false)
    logout()
    navigate('/login')
  }

  return (
    <div ref={menuRef} className="relative border-l border-[#e8ecf1] pl-4">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-3 rounded-lg py-1 pr-1 transition hover:bg-[#f8fafc]"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="User menu"
      >
        <UserAvatar name={displayName} />
        <div className="hidden text-left sm:block">
          <p className="text-sm font-semibold text-[#1e293b]">{displayName}</p>
          <p className="text-xs capitalize text-[#94a3b8]">{role}</p>
        </div>
        <ChevronDown
          size={16}
          className={`shrink-0 text-[#94a3b8] transition ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 z-50 mt-2 min-w-[180px] overflow-hidden rounded-lg border border-[#e8ecf1] bg-white py-1 shadow-lg"
        >
          <div className="border-b border-[#e8ecf1] px-4 py-3 sm:hidden">
            <p className="text-sm font-semibold text-[#1e293b]">{displayName}</p>
            <p className="text-xs capitalize text-[#94a3b8]">{role}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[#64748b] hover:bg-[#f8fafc] hover:text-[#1e293b]"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      )}
    </div>
  )
}
