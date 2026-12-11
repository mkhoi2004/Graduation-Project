import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bot, Lock, ShieldCheck, UserCheck, Users } from 'lucide-react'
import { personnelApi } from '../personnel/personnel-api'
import { fetchAiKnowledge } from './admin-api'

interface ItSummary {
  totalUsers: number
  activeUsers: number
  lockedUsers: number
  aiKnowledgeCount: number
}

export function AdminOverviewPage() {
  const [summary, setSummary] = useState<ItSummary>({
    totalUsers: 0,
    activeUsers: 0,
    lockedUsers: 0,
    aiKnowledgeCount: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const loadAll = async () => {
      try {
        const [usersRes, knowRes] = await Promise.allSettled([
          personnelApi.getUserAccounts(),
          fetchAiKnowledge(),
        ])

        if (!active) return
        const next: ItSummary = {
          totalUsers: 0,
          activeUsers: 0,
          lockedUsers: 0,
          aiKnowledgeCount: 0,
        }

        if (usersRes.status === 'fulfilled' && Array.isArray(usersRes.value)) {
          next.totalUsers = usersRes.value.length
          next.activeUsers = usersRes.value.filter((u) => u.isActive).length
          next.lockedUsers = usersRes.value.filter((u) => !u.isActive).length
        }
        if (knowRes.status === 'fulfilled' && Array.isArray(knowRes.value)) {
          next.aiKnowledgeCount = knowRes.value.length
        }

        setSummary(next)
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadAll()
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Quản trị viên</h1>
          <p className="mt-1 text-sm text-slate-500">
            Bộ phận IT hỗ trợ quản lý tài khoản đăng nhập, cấp lại mật khẩu và cấu hình kỹ thuật hệ thống.
          </p>
        </div>
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-2 rounded-xl bg-[#5546e8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4638d4]"
        >
          <Users className="size-4" />
          <span>Quản lý tài khoản</span>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Tổng tài khoản</span>
            <Users className="size-4 text-[#5546e8]" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">{loading ? '...' : summary.totalUsers}</p>
          <p className="mt-1 text-xs text-slate-500">Tài khoản đăng nhập trên toàn hệ thống</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Đang hoạt động</span>
            <UserCheck className="size-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">{loading ? '...' : summary.activeUsers}</p>
          <p className="mt-1 text-xs text-slate-500">Có thể đăng nhập làm việc bình thường</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Đang bị khóa</span>
            <Lock className="size-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">{loading ? '...' : summary.lockedUsers}</p>
          <p className="mt-1 text-xs text-slate-500">Tài khoản tạm ngưng / cần IT hỗ trợ mở lại</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Tri thức Trợ lý AI</span>
            <Bot className="size-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {loading ? '...' : `${summary.aiKnowledgeCount} mục`}
          </p>
          <p className="mt-1 text-xs text-slate-500">Dữ liệu Q&amp;A phục vụ cổng đặt lịch AI</p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck className="size-5 text-[#5546e8]" />
          <h2 className="text-base font-bold text-slate-900">Phạm vi hỗ trợ của Bộ phận IT (Admin)</h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Theo phân tách nhiệm vụ ERP, Quản trị viên chỉ phụ trách hỗ trợ kỹ thuật (khóa/mở tài khoản, đặt lại mật khẩu, theo dõi nhật ký hệ thống và cập nhật tri thức Trợ lý AI). Các nghiệp vụ chuyên môn như khám bệnh, thu chi, kho vật tư và nhân sự tiền lương do từng bộ phận vận hành độc lập.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link
            to="/admin/users"
            className="group flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-[#5546e8] hover:bg-slate-50/70"
          >
            <div>
              <p className="text-sm font-bold text-slate-900 group-hover:text-[#5546e8]">Tài khoản &amp; Phân quyền</p>
              <p className="mt-0.5 text-xs text-slate-500">Khóa/mở tài khoản, đặt lại mật khẩu cho nhân viên.</p>
            </div>
            <ArrowRight className="size-4 text-slate-400 group-hover:text-[#5546e8]" />
          </Link>
          <Link
            to="/admin/system"
            className="group flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-[#5546e8] hover:bg-slate-50/70"
          >
            <div>
              <p className="text-sm font-bold text-slate-900 group-hover:text-[#5546e8]">Hệ thống &amp; Tri thức AI</p>
              <p className="mt-0.5 text-xs text-slate-500">Tra cứu Audit Log và đồng bộ tri thức Trợ lý AI.</p>
            </div>
            <ArrowRight className="size-4 text-slate-400 group-hover:text-[#5546e8]" />
          </Link>
        </div>
      </section>
    </div>
  )
}
