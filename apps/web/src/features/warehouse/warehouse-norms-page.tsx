import { useEffect, useMemo, useState } from 'react'
import { Plus, RefreshCw, Save, Search, SlidersHorizontal, Trash2 } from 'lucide-react'
import {
  fetchServiceNorms,
  saveServiceNorms,
  type ServiceNormCatalogItem,
  type ServiceNormItem,
  type ServiceWithNorms,
} from './warehouse-api'

function groupLabel(group: string) {
  if (group === 'THUONG') return 'VTYT thường'
  if (group === 'VO_CAM') return 'Thuốc vô cảm'
  if (group === 'THUOC_DON') return 'Đơn thuốc mang về'
  return 'Văn phòng phẩm'
}

function groupBadgeClass(group: string) {
  if (group === 'THUONG') return 'bg-blue-50 text-blue-700'
  if (group === 'VO_CAM') return 'bg-purple-50 text-purple-700'
  if (group === 'THUOC_DON') return 'bg-emerald-50 text-emerald-700'
  return 'bg-amber-50 text-amber-700'
}

export function WarehouseNormsPage() {
  const [services, setServices] = useState<ServiceWithNorms[]>([])
  const [supplies, setSupplies] = useState<ServiceNormCatalogItem[]>([])
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null)
  const [draftNorms, setDraftNorms] = useState<ServiceNormItem[]>([])
  const [search, setSearch] = useState('')

  const [newSupplyId, setNewSupplyId] = useState<string>('')
  const [newQuantity, setNewQuantity] = useState<number>(1)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const loadData = async (keepSelectedId?: number | null) => {
    setLoading(true)
    try {
      const res = await fetchServiceNorms()
      setServices(res.services)
      setSupplies(res.supplies)

      const targetId = keepSelectedId ?? selectedServiceId ?? res.services[0]?.id ?? null
      const found = res.services.find((s) => s.id === targetId) ?? res.services[0] ?? null
      setSelectedServiceId(found?.id ?? null)
      setDraftNorms(found ? found.norms.map((n) => ({ ...n })) : [])
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể tải cấu hình định mức dịch vụ.',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) ?? null,
    [services, selectedServiceId],
  )

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return services
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q),
    )
  }, [services, search])

  const availableSupplies = useMemo(() => {
    const usedIds = new Set(draftNorms.map((d) => d.supplyId))
    return supplies.filter((s) => !usedIds.has(s.id))
  }, [supplies, draftNorms])

  const handleSelectService = (svc: ServiceWithNorms) => {
    setSelectedServiceId(svc.id)
    setDraftNorms(svc.norms.map((n) => ({ ...n })))
    setNewSupplyId('')
    setNewQuantity(1)
    setFeedback(null)
  }

  const handleAddNorm = () => {
    const supplyId = Number(newSupplyId)
    if (!supplyId) return
    const supply = supplies.find((s) => s.id === supplyId)
    if (!supply) return
    const qty = Math.max(1, Math.floor(Number(newQuantity) || 1))
    setDraftNorms((prev) => [
      ...prev,
      {
        supplyId: supply.id,
        supplyCode: supply.code,
        supplyName: supply.name,
        group: supply.group,
        baseUnit: supply.baseUnit,
        defaultQuantity: qty,
      },
    ])
    setNewSupplyId('')
    setNewQuantity(1)
  }

  const handleUpdateQty = (supplyId: number, value: number) => {
    const qty = Math.max(1, Math.floor(Number(value) || 1))
    setDraftNorms((prev) =>
      prev.map((item) => (item.supplyId === supplyId ? { ...item, defaultQuantity: qty } : item)),
    )
  }

  const handleRemoveNorm = (supplyId: number) => {
    setDraftNorms((prev) => prev.filter((item) => item.supplyId !== supplyId))
  }

  const handleSave = async () => {
    if (!selectedService) return
    setSaving(true)
    setFeedback(null)
    try {
      const updated = await saveServiceNorms(
        selectedService.id,
        draftNorms.map((item) => ({
          supplyId: item.supplyId,
          defaultQuantity: item.defaultQuantity,
        })),
      )
      setServices((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
      setDraftNorms(updated.norms.map((n) => ({ ...n })))
      setFeedback({
        type: 'ok',
        text: `Đã lưu định mức cho dịch vụ "${updated.name}". Thay đổi đã đồng bộ sang Tiếp nhận và Bác sĩ.`,
      })
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể lưu định mức dịch vụ.',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Cài đặt định mức VTYT &amp; Thuốc theo dịch vụ
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Cấu hình định mức gợi ý tiêu chuẩn cho từng dịch vụ nha khoa (tự động áp dụng ở Tiếp nhận &amp; Bác sĩ).
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadData(selectedServiceId)}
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

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* Danh sách dịch vụ bên trái */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm dịch vụ..."
              aria-label="Tìm dịch vụ"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#5546e8] focus:bg-white"
            />
          </div>

          <div className="max-h-[560px] space-y-1.5 overflow-y-auto pr-1">
            {filteredServices.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">Không tìm thấy dịch vụ phù hợp.</p>
            ) : (
              filteredServices.map((svc) => {
                const isSelected = svc.id === selectedServiceId
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => handleSelectService(svc)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-[#5546e8] bg-[#f5f3ff]'
                        : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-bold ${isSelected ? 'text-[#5546e8]' : 'text-slate-900'}`}>
                        {svc.name}
                      </p>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {svc.norms.length} định mức
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {svc.category} · {new Intl.NumberFormat('vi-VN').format(svc.price)} đ/{svc.unit}
                    </p>
                  </button>
                )
              })
            )}
          </div>
        </section>

        {/* Chi tiết định mức bên phải */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          {!selectedService ? (
            <div className="flex h-64 flex-col items-center justify-center text-center text-slate-400">
              <SlidersHorizontal className="mb-2 size-8" />
              <p className="text-sm font-medium">Chọn một dịch vụ ở cột bên trái để cấu hình định mức.</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-[#5546e8]">
                    {selectedService.code} · {selectedService.category}
                  </span>
                  <h2 className="mt-1.5 text-lg font-black text-slate-900">{selectedService.name}</h2>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSave()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5546e8] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#4638d4] disabled:opacity-50"
                >
                  <Save className="size-4" />
                  <span>{saving ? 'Đang lưu...' : 'Lưu định mức dịch vụ'}</span>
                </button>
              </div>

              {/* Thanh thêm VTYT / Thuốc mới vào định mức */}
              <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-[1fr_110px_auto]">
                <select
                  aria-label="Chọn vật tư hoặc thuốc"
                  value={newSupplyId}
                  onChange={(e) => setNewSupplyId(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-[#5546e8]"
                >
                  <option value="">-- Chọn VTYT / Đơn thuốc mang về để thêm --</option>
                  {availableSupplies.map((sup) => (
                    <option key={sup.id} value={sup.id}>
                      [{groupLabel(sup.group)}] {sup.name} ({sup.baseUnit} · Tồn: {sup.inStock})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={newQuantity}
                  onChange={(e) => setNewQuantity(Number(e.target.value))}
                  aria-label="Số lượng định mức mới"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 outline-none focus:border-[#5546e8]"
                />
                <button
                  type="button"
                  disabled={!newSupplyId}
                  onClick={handleAddNorm}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-40"
                >
                  <Plus className="size-4" />
                  <span>Thêm</span>
                </button>
              </div>

              {/* Bảng định mức hiện tại */}
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="p-3">Vật tư / Thuốc</th>
                      <th className="p-3">Nhóm</th>
                      <th className="p-3 text-center">Đơn vị</th>
                      <th className="p-3 text-center w-32">Định mức / ca</th>
                      <th className="p-3 text-right w-20">Xóa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {draftNorms.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-xs text-slate-400">
                          Dịch vụ này chưa có định mức VTYT/Thuốc nào. Chọn vật tư ở phía trên để thêm.
                        </td>
                      </tr>
                    ) : (
                      draftNorms.map((item) => (
                        <tr key={item.supplyId} className="hover:bg-slate-50/70">
                          <td className="p-3">
                            <p className="font-semibold text-slate-900">{item.supplyName}</p>
                            <p className="text-xs text-slate-400 font-mono">{item.supplyCode}</p>
                          </td>
                          <td className="p-3">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${groupBadgeClass(item.group)}`}
                            >
                              {groupLabel(item.group)}
                            </span>
                          </td>
                          <td className="p-3 text-center font-medium text-slate-700">{item.baseUnit}</td>
                          <td className="p-3 text-center">
                            <input
                              type="number"
                              min={1}
                              value={item.defaultQuantity}
                              onChange={(e) => handleUpdateQty(item.supplyId, Number(e.target.value))}
                              aria-label={`Định mức ${item.supplyName}`}
                              className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-center text-sm font-bold text-slate-900 outline-none focus:border-[#5546e8]"
                            />
                          </td>
                          <td className="p-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveNorm(item.supplyId)}
                              title="Xóa khỏi định mức"
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
