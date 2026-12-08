import { useEffect, useState } from 'react'
import { Bot, Plus, RefreshCw, Sparkles } from 'lucide-react'
import { fetchAuditLogs } from '../accounting/accounting-api'
import { formatDate } from '../accounting/accounting-format'
import type { AccountingAuditLog } from '../accounting/accounting-types'
import { createAiKnowledge, fetchAiKnowledge, syncAiTraining, type AiKnowledgeItem } from './admin-api'

export function AdminSystemPage() {
  const [auditLogs, setAuditLogs] = useState<AccountingAuditLog[]>([])
  const [knowledge, setKnowledge] = useState<AiKnowledgeItem[]>([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const [form, setForm] = useState({
    category: 'Tư vấn dịch vụ',
    triggerKeywords: '',
    patientQuery: '',
    clinicalAdvice: '',
    recommendedService: '',
    estimatedPrice: '',
    urgencyLevel: 'Thường' as 'Thường' | 'Ưu tiên',
  })

  const loadData = async () => {
    setLoading(true)
    try {
      const [logsRes, knowRes] = await Promise.allSettled([fetchAuditLogs(), fetchAiKnowledge()])
      if (logsRes.status === 'fulfilled') setAuditLogs(logsRes.value)
      if (knowRes.status === 'fulfilled') setKnowledge(knowRes.value)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const handleSyncAi = async () => {
    setSyncing(true)
    setFeedback(null)
    try {
      const res = await syncAiTraining()
      setFeedback({ type: 'ok', text: res.message || 'Đã đồng bộ dữ liệu tri thức và bảng giá cho Trợ lý AI.' })
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Đồng bộ AI thất bại.' })
    } finally {
      setSyncing(false)
    }
  }

  const handleAddKnowledge = async (e: React.FormEvent) => {
    e.preventDefault()
    setFeedback(null)
    try {
      await createAiKnowledge({
        category: form.category.trim(),
        triggerKeywords: form.triggerKeywords.trim(),
        patientQuery: form.patientQuery.trim(),
        clinicalAdvice: form.clinicalAdvice.trim(),
        recommendedService: form.recommendedService.trim() || undefined,
        estimatedPrice: form.estimatedPrice.trim() || undefined,
        urgencyLevel: form.urgencyLevel,
      })
      setForm({
        category: 'Tư vấn dịch vụ',
        triggerKeywords: '',
        patientQuery: '',
        clinicalAdvice: '',
        recommendedService: '',
        estimatedPrice: '',
        urgencyLevel: 'Thường',
      })
      setFeedback({ type: 'ok', text: 'Đã bổ sung tri thức mới cho Trợ lý AI.' })
      await loadData()
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Không thể thêm tri thức AI.' })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Nhật ký Kiểm toán &amp; Tri thức AI</h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi dấu vết kiểm toán (Audit Log) và quản lý kho tri thức tư vấn cho Trợ lý AI đặt lịch.
          </p>
        </div>
        <button
          type="button"
          disabled={syncing}
          onClick={() => void handleSyncAi()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5546e8] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#4638d4] disabled:opacity-50"
        >
          <Sparkles className={`size-4 ${syncing ? 'animate-pulse' : ''}`} />
          <span>{syncing ? 'Đang đồng bộ...' : 'Đồng bộ Training AI'}</span>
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
        {/* Audit Log */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Nhật ký Kiểm toán Kế toán ({auditLogs.length})</h2>
            <button
              type="button"
              onClick={() => void loadData()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw className={`size-3 ${loading ? 'animate-spin' : ''}`} />
              <span>Tải lại</span>
            </button>
          </div>
          {auditLogs.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">Chưa có bản ghi kiểm toán nào.</p>
          ) : (
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {auditLogs.slice(0, 30).map((log) => (
                <div key={log.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-900">
                    <span>
                      {log.action} · {log.entityType} #{log.entityId}
                    </span>
                    <span className="font-normal text-slate-400">{formatDate(log.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-slate-600">
                    Người thực hiện: {log.actorId ? `User #${log.actorId}` : 'Hệ thống'}{log.reason ? ` · Lý do: ${log.reason}` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Thêm tri thức AI */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center gap-2">
            <Bot className="size-5 text-[#5546e8]" />
            <h2 className="text-base font-bold text-slate-900">Bổ sung tri thức Trợ lý AI ({knowledge.length})</h2>
          </div>

          <form onSubmit={handleAddKnowledge} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                placeholder="Nhóm (VD: Trám răng, Nhổ răng khôn)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                value={form.triggerKeywords}
                onChange={(e) => setForm((f) => ({ ...f, triggerKeywords: e.target.value }))}
                placeholder="Từ khóa kích hoạt (cách nhau dấu phẩy)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <input
              required
              value={form.patientQuery}
              onChange={(e) => setForm((f) => ({ ...f, patientQuery: e.target.value }))}
              placeholder="Câu hỏi mẫu của khách hàng..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={2}
              value={form.clinicalAdvice}
              onChange={(e) => setForm((f) => ({ ...f, clinicalAdvice: e.target.value }))}
              placeholder="Nội dung tư vấn chuyên môn..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                value={form.recommendedService}
                onChange={(e) => setForm((f) => ({ ...f, recommendedService: e.target.value }))}
                placeholder="Dịch vụ gợi ý"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                value={form.estimatedPrice}
                onChange={(e) => setForm((f) => ({ ...f, estimatedPrice: e.target.value }))}
                placeholder="Khoảng giá tham khảo"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <select
                value={form.urgencyLevel}
                onChange={(e) => setForm((f) => ({ ...f, urgencyLevel: e.target.value as 'Thường' | 'Ưu tiên' }))}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="Thường">Mức: Thường</option>
                <option value="Ưu tiên">Mức: Ưu tiên</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Plus className="size-3.5" />
              <span>Thêm tri thức AI</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
