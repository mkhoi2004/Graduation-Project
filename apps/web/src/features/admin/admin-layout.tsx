import { LayoutDashboard, LogOut, ScrollText, ShieldCheck, Users } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { type AuthSession } from '@/lib/auth-session'
import { useAuth } from '@/features/auth/auth-context'
import { AttendanceHeaderWidget } from '../personnel/attendance-header-widget'

const tabs = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/admin/approvals', label: 'Phê duyệt & Khóa sổ', icon: ShieldCheck },
  { to: '/admin/users', label: 'Tài khoản & Phân quyền', icon: Users },
  { to: '/admin/system', label: 'Audit Log & Tri thức AI', icon: ScrollText },
]

export function AdminLayout({ session }: { session: AuthSession }) {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-950">
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[96%] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-3 sm:px-6 sm:py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <img src="/Logo.png" alt="DentalKhoi" className="h-10 w-auto object-contain" />
            <div>
              <p className="font-bold">DentalKhoi</p>
              <p className="text-xs text-slate-400">Trung tâm Quản trị &amp; Phê duyệt</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <AttendanceHeaderWidget session={session} />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{session.user.fullName}</p>
              <p className="text-xs text-slate-400">{session.user.title || session.user.roleName}</p>
            </div>
            <button
              aria-label="Đăng xuất"
              onClick={handleLogout}
              className="grid size-10 place-items-center rounded-xl border border-slate-200 hover:bg-slate-50"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <nav aria-label="Chức năng quản trị viên" className="no-print border-b border-slate-200 bg-white">
        <div className="no-scrollbar mx-auto flex w-full max-w-[96%] gap-1 overflow-x-auto px-3 sm:px-6 lg:px-8">
          {tabs.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 whitespace-nowrap items-center gap-2 border-b-2 px-3 sm:px-4 py-4 text-sm font-semibold transition ${
                  isActive
                    ? 'border-[#5546e8] text-[#5546e8]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`
              }
            >
              <Icon className="size-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <main className="mx-auto w-full max-w-[96%] px-3 py-5 sm:px-6 sm:py-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}
