import { Outlet } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { UserProfileMenu } from '@/components/layout/UserProfileMenu'
import { IconRail } from './IconRail'
import { QuestionSidebar } from './QuestionSidebar'

const PREPROUTE_LOGO = '/preproute lofo.png'

export function TestCreationShell() {
  return (
    <div className="flex h-screen flex-col bg-[#f8fafc]">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#e8ecf1] bg-white px-5">
        <img src={PREPROUTE_LOGO} alt="PrepRoute" className="h-7 w-auto" />
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="relative rounded-lg p-2 text-[#64748b]"
            aria-label="Notifications"
          >
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
          </button>
          <UserProfileMenu />
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <IconRail />
        <QuestionSidebar />
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
