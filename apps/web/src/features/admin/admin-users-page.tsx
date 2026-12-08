import { useEffect, useMemo, useState } from 'react'
import { KeyRound, Lock, Search, Unlock } from 'lucide-react'
import { personnelApi } from '../personnel/personnel-api'
import type { UserAccount } from '../personnel/personnel-types'

export function AdminUsersPage() {
  const [users, setUsers] = useState<UserAccount[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const loadUsers = async () => {
    setLoading(true)
    try {
      const list = await personnelApi.getUserAccounts()
      setUsers(list)
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể tải danh sách tài khoản.',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadUsers()
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q) ||
        (u.role?.name || '').toLowerCase().includes(q) ||
        (u.role?.code || '').toLowerCase().includes(q),
    )
  }, [users, search])

  const handleToggleActive = async (user: UserAccount) => {
    setFeedback(null)
    try {
      await personnelApi.toggleUserActive(user.id)
      setFeedback({
        type: 'ok',
        text: `${user.isActive ? 'Đã khóa' : 'Đã mở khóa'} tài khoản ${user.username}.`,
      })
      await loadUsers()
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Không thể đổi trạng thái tài khoản.' })
    }
  }

  const handleResetPassword = async (user: UserAccount) => {
    const newPassword = window.prompt(`Nhập mật khẩu mới cho ${user.username} (để trống = mặc định hệ thống):`, 'Dental@123')
    if (newPassword === null) return
    setFeedback(null)
    try {
      const res = await personnelApi.resetUserPassword(user.id, newPassword.trim() || undefined)
      setFeedback({ type: 'ok', text: res.message || `Đã đặt lại mật khẩu cho ${user.username}.` })
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Đặt lại mật khẩu thất bại.' })
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Quản trị Tài khoản &amp; Phân quyền</h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi toàn bộ tài khoản người dùng, khóa/mở tài khoản và cấp lại mật khẩu khi cần.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, username, vai trò..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#5546e8]"
          />
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="p-4">Tài khoản</th>
              <th className="p-4">Họ và tên</th>
              <th className="p-4">Vai trò chính</th>
              <th className="p-4">Trạng thái</th>
              <th className="p-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400">
                  Đang tải danh sách tài khoản...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400">
                  Không tìm thấy tài khoản phù hợp.
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="p-4 font-mono font-bold text-slate-900">{u.username}</td>
                  <td className="p-4 font-medium text-slate-800">{u.fullName}</td>
                  <td className="p-4">
                    <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      {u.role?.name || u.role?.code || '—'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {u.isActive ? 'Đang hoạt động' : 'Đã khóa'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleResetPassword(u)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <KeyRound className="size-3.5" />
                        <span>Đổi MK</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(u)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white ${
                          u.isActive ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                        }`}
                      >
                        {u.isActive ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
                        <span>{u.isActive ? 'Khóa' : 'Mở khóa'}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
