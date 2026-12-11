import { useEffect, useState } from 'react'
import { CheckCircle2, Lock, RefreshCw, ShieldCheck, Unlock } from 'lucide-react'
import {
  approveRefund,
  confirmReconciliation,
  fetchPeriodLocks,
  fetchReconciliations,
  fetchRefunds,
  lockPeriod,
} from '../accounting/accounting-api'
import { formatCurrency, formatDate } from '../accounting/accounting-format'
import type { AccountingPeriodLock, CashReconciliation, RefundRequest } from '../accounting/accounting-types'
import { personnelApi } from '../personnel/personnel-api'
import type { Payroll, UserRoleAssignment } from '../personnel/personnel-types'
import { fetchLockedExaminations, unlockExaminationByAdmin, type LockedExaminationItem } from './admin-api'

export function AdminApprovalsPage() {
  const [refunds, setRefunds] = useState<RefundRequest[]>([])
  const [reconciliations, setReconciliations] = useState<CashReconciliation[]>([])
  const [payrolls, setPayrolls] = useState<Payroll[]>([])
  const [roleAssignments, setRoleAssignments] = useState<UserRoleAssignment[]>([])
  const [periodLocks, setPeriodLocks] = useState<AccountingPeriodLock[]>([])
  const [lockedExams, setLockedExams] = useState<LockedExaminationItem[]>([])
  const [unlockReasons, setUnlockReasons] = useState<Record<number, string>>({})

  const [lockYear, setLockYear] = useState(new Date().getFullYear())
  const [lockMonth, setLockMonth] = useState(new Date().getMonth() + 1)
  const [lockReason, setLockReason] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyKey, setBusyKey] = useState('')
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const [rfs, recs, pays, roles, locks, lockedEx] = await Promise.allSettled([
        fetchRefunds(),
        fetchReconciliations(),
        personnelApi.getPayrolls(),
        personnelApi.getUserRoleAssignments(),
        fetchPeriodLocks(),
        fetchLockedExaminations(),
      ])
      if (rfs.status === 'fulfilled' && Array.isArray(rfs.value)) setRefunds(rfs.value)
      if (recs.status === 'fulfilled' && Array.isArray(recs.value)) setReconciliations(recs.value)
      if (pays.status === 'fulfilled' && Array.isArray(pays.value)) setPayrolls(pays.value)
      if (roles.status === 'fulfilled' && Array.isArray(roles.value)) setRoleAssignments(roles.value)
      if (locks.status === 'fulfilled' && Array.isArray(locks.value)) setPeriodLocks(locks.value)
      if (lockedEx.status === 'fulfilled' && Array.isArray(lockedEx.value)) setLockedExams(lockedEx.value)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const runAction = async (key: string, fn: () => Promise<unknown>, okMessage: string) => {
    setBusyKey(key)
    setFeedback(null)
    try {
      await fn()
      setFeedback({ type: 'ok', text: okMessage })
      await loadData()
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Thao tác phê duyệt thất bại.',
      })
    } finally {
      setBusyKey('')
    }
  }

  const handleLockPeriod = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lockReason.trim()) {
      setFeedback({ type: 'err', text: 'Vui lòng nhập lý do khóa kỳ kế toán.' })
      return
    }
    await runAction(
      'lock-period',
      () => lockPeriod({ year: Number(lockYear), month: Number(lockMonth), reason: lockReason.trim() }),
      `Đã khóa kỳ kế toán tháng ${lockMonth}/${lockYear}.`,
    )
    setLockReason('')
  }

  const pendingRefunds = refunds.filter((r) => r.status === 'PENDING_APPROVAL')
  const pendingRecons = reconciliations.filter((r) => !r.confirmedAt)
  const pendingPayrolls = payrolls.filter((p) => p.status === 'DRAFT' || p.status === 'APPROVED')
  const pendingRoles = roleAssignments.filter((r) => !r.isApproved)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Phê duyệt Độc lập &amp; Khóa sổ</h1>
          <p className="mt-1 text-sm text-slate-500">
            Xử lý các yêu cầu bắt buộc kiểm soát 2 lớp (SoD) dành riêng cho Quản trị viên.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Làm mới</span>
        </button>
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

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Duyệt hoàn tiền */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">1. Duyệt yêu cầu hoàn tiền ({pendingRefunds.length})</h2>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">Chỉ Admin</span>
          </div>
          {pendingRefunds.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">Không có yêu cầu hoàn tiền nào đang chờ duyệt.</p>
          ) : (
            <div className="space-y-2.5">
              {pendingRefunds.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      #{item.id} · {formatCurrency(item.amount)}
                    </p>
                    <p className="text-xs text-slate-500">Lý do: {item.reason}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busyKey === `refund-${item.id}`}
                    onClick={() =>
                      void runAction(`refund-${item.id}`, () => approveRefund(item.id), `Đã duyệt hoàn tiền #${item.id}.`)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#5546e8] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#4638d4] disabled:opacity-50"
                  >
                    <CheckCircle2 className="size-3.5" />
                    <span>Duyệt</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 2. Xác nhận kiểm quỹ */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">2. Xác nhận biên bản kiểm quỹ ({pendingRecons.length})</h2>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">SoD</span>
          </div>
          {pendingRecons.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">Tất cả biên bản kiểm quỹ đã được xác nhận.</p>
          ) : (
            <div className="space-y-2.5">
              {pendingRecons.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Ngày {formatDate(item.businessDate)} · Thực tế: {formatCurrency(item.countedBalance)}
                    </p>
                    <p className="text-xs text-slate-500">
                      Chênh lệch: {formatCurrency(item.differenceAmount)} {item.reason ? `(${item.reason})` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyKey === `recon-${item.id}`}
                    onClick={() =>
                      void runAction(
                        `recon-${item.id}`,
                        () => confirmReconciliation(item.id),
                        `Đã xác nhận biên bản kiểm quỹ #${item.id}.`,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <ShieldCheck className="size-3.5" />
                    <span>Xác nhận</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Duyệt & Khóa bảng lương */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">3. Phê duyệt &amp; Khóa bảng lương ({pendingPayrolls.length})</h2>
          </div>
          {pendingPayrolls.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">Không có bảng lương chờ duyệt hoặc chờ khóa sổ.</p>
          ) : (
            <div className="space-y-2.5">
              {pendingPayrolls.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {p.code} · {p.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      Tháng {p.month}/{p.year} · Thực lĩnh: {formatCurrency(p.totalNet)} · Trạng thái: {p.status}
                    </p>
                  </div>
                  {p.status === 'DRAFT' ? (
                    <button
                      type="button"
                      disabled={busyKey === `pay-app-${p.id}`}
                      onClick={() =>
                        void runAction(
                          `pay-app-${p.id}`,
                          () => personnelApi.approvePayroll(p.id),
                          `Đã duyệt bảng lương ${p.code}.`,
                        )
                      }
                      className="rounded-lg bg-[#5546e8] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#4638d4] disabled:opacity-50"
                    >
                      Duyệt lương
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyKey === `pay-lock-${p.id}`}
                      onClick={() =>
                        void runAction(
                          `pay-lock-${p.id}`,
                          () => personnelApi.lockPayroll(p.id),
                          `Đã chốt khóa sổ bảng lương ${p.code}.`,
                        )
                      }
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                    >
                      Chốt khóa sổ
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Duyệt gán vai trò nhạy cảm */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">4. Duyệt phân quyền vai trò ({pendingRoles.length})</h2>
          </div>
          {pendingRoles.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">Không có yêu cầu gán vai trò nào chờ duyệt.</p>
          ) : (
            <div className="space-y-2.5">
              {pendingRoles.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {r.user?.fullName || r.user?.username || `User #${r.userId}`} → {r.role?.name || r.role?.code}
                    </p>
                    <p className="text-xs text-slate-500">Chờ duyệt phân quyền độc lập (SoD)</p>
                  </div>
                  <button
                    type="button"
                    disabled={busyKey === `role-${r.id}`}
                    onClick={() =>
                      void runAction(
                        `role-${r.id}`,
                        () => personnelApi.approveRole(r.id),
                        `Đã phê duyệt phân quyền #${r.id}.`,
                      )
                    }
                    className="rounded-lg bg-[#5546e8] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#4638d4] disabled:opacity-50"
                  >
                    Duyệt quyền
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 5. Khóa kỳ kế toán tháng */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">5. Khóa kỳ kế toán tháng (Chỉ Admin)</h2>
            <p className="text-xs text-slate-500">
              Sau khi khóa kỳ, mọi thao tác phát sinh thu chi / công nợ / hoàn tiền trong tháng đó sẽ bị chặn.
            </p>
          </div>
        </div>

        <form onSubmit={handleLockPeriod} className="grid gap-3 sm:grid-cols-4">
          <input
            type="number"
            min={2020}
            max={2100}
            value={lockYear}
            onChange={(e) => setLockYear(Number(e.target.value))}
            aria-label="Năm khóa kỳ"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            placeholder="Năm"
          />
          <input
            type="number"
            min={1}
            max={12}
            value={lockMonth}
            onChange={(e) => setLockMonth(Number(e.target.value))}
            aria-label="Tháng khóa kỳ"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            placeholder="Tháng (1-12)"
          />
          <input
            type="text"
            value={lockReason}
            onChange={(e) => setLockReason(e.target.value)}
            aria-label="Lý do khóa kỳ"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-1"
            placeholder="Lý do khóa kỳ kế toán..."
          />
          <button
            type="submit"
            disabled={busyKey === 'lock-period'}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Lock className="size-4" />
            <span>Khóa kỳ kế toán</span>
          </button>
        </form>

        {periodLocks.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {periodLocks.map((lock) => (
              <span
                key={lock.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
              >
                <Lock className="size-3 text-slate-500" />
                Tháng {lock.month}/{lock.year} ({lock.reason})
              </span>
            ))}
          </div>
        )}
      </section>

      {/* 6. Mở khóa ca khám Bác sĩ & Hoàn nhập kho FEFO */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              6. Mở khóa ca khám Bác sĩ &amp; Hoàn nhập kho FEFO ({lockedExams.length})
            </h2>
            <p className="text-xs text-slate-500">
              Khi mở khóa ca khám đã hoàn thành, hệ thống tự đẩy bút toán đảo sang Kế toán và lập phiếu Hoàn nhập kho (RETURN_IN) cộng lại tồn kho lô FEFO đã trừ.
            </p>
          </div>
        </div>

        {lockedExams.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">Không có ca khám nào đang khóa sổ.</p>
        ) : (
          <div className="space-y-3">
            {lockedExams.map((exam) => {
              const reasonVal = unlockReasons[exam.id] ?? ''
              return (
                <div
                  key={exam.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {exam.code} · {exam.patientName} ({exam.patientCode})
                    </p>
                    <p className="text-xs text-slate-500">
                      BS: {exam.doctorName} · {exam.roomName} · VTYT/Thuốc đã xuất: {exam.suppliesCount} mục
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={reasonVal}
                      onChange={(e) => setUnlockReasons((prev) => ({ ...prev, [exam.id]: e.target.value }))}
                      placeholder="Lý do mở khóa (bắt buộc)..."
                      aria-label={`Lý do mở khóa ${exam.code}`}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={busyKey === `unlock-${exam.id}` || !reasonVal.trim()}
                      onClick={() =>
                        void runAction(
                          `unlock-${exam.id}`,
                          () => unlockExaminationByAdmin(exam.id, reasonVal.trim()),
                          `Đã mở khóa ca khám ${exam.code} và hoàn nhập kho (RETURN_IN) nếu có.`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50"
                    >
                      <Unlock className="size-3.5" />
                      <span>Mở khóa &amp; Hoàn nhập kho</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
