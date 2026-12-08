import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Boxes,
  Calculator,
  ClipboardCheck,
  Landmark,
  ShieldAlert,
  Stethoscope,
  Users,
  Wallet,
} from 'lucide-react'
import { fetchOverview as fetchAccountingOverview, fetchRefunds } from '../accounting/accounting-api'
import { formatCurrency } from '../accounting/accounting-format'
import { fetchOverview as fetchWarehouseOverview } from '../warehouse/warehouse-api'
import { personnelApi } from '../personnel/personnel-api'

interface DashboardSummary {
  moneyIn: number
  moneyOut: number
  netCash: number
  grossProfit: number
  receivable: number
  payable: number
  totalItems: number
  lowStockCount: number
  expiringCount: number
  totalEmployees: number
  activeEmployees: number
  pendingRefunds: number
  pendingPayrolls: number
  pendingRoles: number
}

const initialSummary: DashboardSummary = {
  moneyIn: 0,
  moneyOut: 0,
  netCash: 0,
  grossProfit: 0,
  receivable: 0,
  payable: 0,
  totalItems: 0,
  lowStockCount: 0,
  expiringCount: 0,
  totalEmployees: 0,
  activeEmployees: 0,
  pendingRefunds: 0,
  pendingPayrolls: 0,
  pendingRoles: 0,
}

const moduleLinks = [
  {
    to: '/reception',
    title: 'Tiếp nhận & Thanh toán',
    desc: 'Quản lý khách hàng, tiếp nhận khám, thu tiền & chuyển phòng.',
    icon: ClipboardCheck,
    accent: 'bg-sky-50 text-sky-600',
  },
  {
    to: '/doctor',
    title: 'Bác sĩ điều trị',
    desc: 'Hàng chờ khám, kê VTTH & đơn thuốc mang về, hoàn thành ca.',
    icon: Stethoscope,
    accent: 'bg-emerald-50 text-emerald-600',
  },
  {
    to: '/warehouse',
    title: 'Quản lý kho',
    desc: 'Tồn kho theo lô FEFO, nhập/xuất vật tư, cảnh báo hết hạn.',
    icon: Boxes,
    accent: 'bg-amber-50 text-amber-600',
  },
  {
    to: '/accounting',
    title: 'Kế toán quản trị',
    desc: 'Sổ quỹ thu chi, công nợ, duyệt nhập kho, kiểm quỹ & khóa kỳ.',
    icon: Calculator,
    accent: 'bg-indigo-50 text-indigo-600',
  },
  {
    to: '/hr',
    title: 'Hành chính nhân sự',
    desc: 'Hồ sơ nhân sự, phân ca, chấm công, bảng lương & phân quyền.',
    icon: Users,
    accent: 'bg-purple-50 text-purple-600',
  },
]

export function AdminOverviewPage() {
  const [summary, setSummary] = useState<DashboardSummary>(initialSummary)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const loadAll = async () => {
      try {
        const [accRes, whRes, hrRes, refundsRes, payrollsRes, rolesRes] = await Promise.allSettled([
          fetchAccountingOverview({}),
          fetchWarehouseOverview(),
          personnelApi.getOverview(),
          fetchRefunds(),
          personnelApi.getPayrolls(),
          personnelApi.getUserRoleAssignments(),
        ])

        if (!active) return
        const next: DashboardSummary = { ...initialSummary }

        if (accRes.status === 'fulfilled') {
          next.moneyIn = accRes.value.cash.summary.moneyIn || 0
          next.moneyOut = accRes.value.cash.summary.moneyOut || 0
          next.netCash = accRes.value.cash.summary.netCash || 0
          next.grossProfit = accRes.value.performance.grossProfit || 0
          next.receivable = accRes.value.debt.receivable || 0
          next.payable = accRes.value.debt.payable || 0
        }
        if (whRes.status === 'fulfilled') {
          const wh = whRes.value as {
            totalItems?: number
            lowStockCount?: number
            expiringCount?: number
          }
          next.totalItems = wh.totalItems || 0
          next.lowStockCount = wh.lowStockCount || 0
          next.expiringCount = wh.expiringCount || 0
        }
        if (hrRes.status === 'fulfilled') {
          const hr = hrRes.value as { totalEmployees?: number; activeEmployees?: number }
          next.totalEmployees = hr.totalEmployees || 0
          next.activeEmployees = hr.activeEmployees || 0
        }
        if (refundsRes.status === 'fulfilled') {
          next.pendingRefunds = refundsRes.value.filter((r) => r.status === 'PENDING_APPROVAL').length
        }
        if (payrollsRes.status === 'fulfilled') {
          next.pendingPayrolls = payrollsRes.value.filter((p) => p.status === 'DRAFT' || p.status === 'APPROVED').length
        }
        if (rolesRes.status === 'fulfilled') {
          next.pendingRoles = rolesRes.value.filter((r) => !r.isApproved).length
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

  const totalPending = summary.pendingRefunds + summary.pendingPayrolls + summary.pendingRoles

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Quản trị viên</h1>
          <p className="mt-1 text-sm text-slate-500">
            Tổng quan vận hành toàn phòng khám DentalKhoi và lối tắt điều phối các phân hệ.
          </p>
        </div>
        <Link
          to="/admin/approvals"
          className="inline-flex items-center gap-2 rounded-xl bg-[#5546e8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4638d4]"
        >
          <ShieldAlert className="size-4" />
          <span>Hàng đợi phê duyệt ({totalPending})</span>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Tồn quỹ ròng</span>
            <Wallet className="size-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {loading ? '...' : formatCurrency(summary.netCash)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Thu: {formatCurrency(summary.moneyIn)} · Chi: {formatCurrency(summary.moneyOut)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Công nợ hiện hành</span>
            <Landmark className="size-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {loading ? '...' : formatCurrency(summary.receivable)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Phải trả NCC/Nhân sự: {formatCurrency(summary.payable)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Kho vật tư &amp; Thuốc</span>
            <Boxes className="size-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {loading ? '...' : `${summary.totalItems} mặt hàng`}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tồn thấp: {summary.lowStockCount} · Sắp hết hạn: {summary.expiringCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Hồ sơ chờ Admin duyệt</span>
            <ShieldAlert className="size-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {loading ? '...' : `${totalPending} yêu cầu`}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Hoàn tiền: {summary.pendingRefunds} · Lương: {summary.pendingPayrolls} · Quyền: {summary.pendingRoles}
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Truy cập nhanh các phân hệ nghiệp vụ</h2>
            <p className="text-xs text-slate-500">
              Tài khoản Quản trị viên có thể chuyển trực tiếp sang từng phân hệ để kiểm tra hoặc xử lý nghiệp vụ.
            </p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {moduleLinks.map(({ to, title, desc, icon: Icon, accent }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-[#5546e8] hover:bg-slate-50/70"
            >
              <div className="flex items-start gap-3">
                <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${accent}`}>
                  <Icon className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 group-hover:text-[#5546e8]">{title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{desc}</p>
                </div>
              </div>
              <ArrowRight className="mt-1 size-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#5546e8]" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
