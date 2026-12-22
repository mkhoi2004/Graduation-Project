import { useEffect, useState } from 'react'
import { Calendar, ClipboardList, History, Package, Search, Stethoscope, User } from 'lucide-react'
import { fetchPatientMedicalHistory } from '../doctor-api'
import { useDoctor } from '../doctor-context'
import type { PatientMedicalHistoryResponse } from '../doctor-types'

function formatDateTime(value?: string | null): string {
  if (!value) return 'Chưa xác định'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function HistoryStep() {
  const { currentExam } = useDoctor()
  const [searchCode, setSearchCode] = useState(currentExam?.patient.code ?? '')
  const [historyData, setHistoryData] = useState<PatientMedicalHistoryResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function loadHistory(code: string, excludeId?: number) {
    const trimmed = code.trim()
    if (!trimmed) {
      setHistoryData(null)
      setError(null)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await fetchPatientMedicalHistory(trimmed, excludeId)
      setHistoryData(data)
    } catch (err) {
      setHistoryData(null)
      setError(err instanceof Error ? err.message : 'Không thể tải lịch sử khám bệnh.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (currentExam?.patient.code) {
      setSearchCode(currentExam.patient.code)
      void loadHistory(currentExam.patient.code, currentExam.id)
    }
  }, [currentExam?.id, currentExam?.patient.code])

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    const excludeId =
      currentExam && searchCode.trim() === currentExam.patient.code ? currentExam.id : undefined
    void loadHistory(searchCode, excludeId)
  }

  return (
    <div className="space-y-6">
      {/* Header & Search Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-[#5546e8]">
              <History className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Lịch sử khám bệnh điện tử (EMR)
              </h2>
              <p className="text-xs text-slate-500">
                Chỉ hiển thị cho Bác sĩ điều trị theo Luật 15/2023/QH15 &amp; Nghị định 13/2023/NĐ-CP.
              </p>
            </div>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="Nhập mã bệnh nhân (MBN...)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-[#5546e8] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !searchCode.trim()}
              className="rounded-xl bg-[#5546e8] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4638d1] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Đang tải...' : 'Tra cứu'}
            </button>
          </form>
        </div>

        {historyData?.patient && (
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-slate-700">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-900">
              <User className="size-3.5 text-[#5546e8]" />
              {historyData.patient.fullName}
            </span>
            <span>
              Mã BN: <strong className="text-[#5546e8]">{historyData.patient.code}</strong>
            </span>
            <span>Ngày sinh: <strong>{historyData.patient.dateOfBirth}</strong></span>
            <span>Giới tính: <strong>{historyData.patient.gender}</strong></span>
            <span>SĐT: <strong>{historyData.patient.phone}</strong></span>
            {historyData.patient.note && (
              <span className="text-amber-700">
                Ghi chú y bạ: <strong>{historyData.patient.note}</strong>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && !historyData && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Hãy gọi một bệnh nhân ở <strong>Hàng đợi tiếp nhận</strong> hoặc nhập{' '}
          <strong>Mã bệnh nhân (MBN...)</strong> để xem lịch sử các lần khám trước.
        </div>
      )}

      {!loading && !error && historyData && historyData.items.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Bệnh nhân <strong>{historyData.patient.fullName}</strong> chưa có ca khám nào hoàn thành trước đó.
        </div>
      )}

      {/* Timeline Cards */}
      {!loading && historyData && historyData.items.length > 0 && (
        <div className="space-y-4">
          {historyData.items.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-[#5546e8]">
                    {item.code}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                    <Calendar className="size-3.5 text-slate-400" />
                    {formatDateTime(item.completedAt ?? item.startedAt)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <span>Phòng: <strong className="text-slate-800">{item.roomName}</strong></span>
                  <span className="inline-flex items-center gap-1">
                    <Stethoscope className="size-3.5 text-[#5546e8]" />
                    <strong className="text-slate-800">{item.doctorName}</strong>
                  </span>
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {/* Left: Symptoms, Services & Supplies */}
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Triệu chứng ban đầu
                    </p>
                    <p className="mt-1 text-slate-800">{item.symptoms || 'Không ghi nhận'}</p>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Dịch vụ đã thực hiện
                    </p>
                    <ul className="mt-1 space-y-1">
                      {item.services.map((srv, idx) => (
                        <li key={idx} className="text-slate-700">
                          • {srv.name} (SL: {srv.quantity}{srv.unit ? ` ${srv.unit}` : ''})
                        </li>
                      ))}
                    </ul>
                  </div>

                  {item.supplies.length > 0 && (
                    <div>
                      <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-slate-400">
                        <Package className="size-3.5" />
                        Vật tư tiêu hao đã dùng
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {item.supplies.map((sup, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700"
                          >
                            {sup.supplyName} ({sup.quantityInBaseUnit} {sup.conversionUnitUsed})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right: Clinical Result */}
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-sm space-y-2.5">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#5546e8]">
                    <ClipboardList className="size-3.5" />
                    Kết luận chuyên môn (EMR)
                  </p>
                  {item.result ? (
                    <>
                      <div>
                        <span className="text-xs font-semibold text-slate-500">Tóm tắt kết quả:</span>
                        <p className="text-slate-900">{item.result.summary}</p>
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-slate-500">Phương pháp điều trị:</span>
                        <p className="text-slate-900">{item.result.treatmentMethod}</p>
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-slate-500">Hướng điều trị tiếp theo:</span>
                        <p className="text-slate-900">{item.result.treatmentOrientation}</p>
                      </div>
                      {item.result.nextAppointmentDate && (
                        <div className="pt-1 text-xs font-semibold text-emerald-700">
                          Hẹn tái khám: {item.result.nextAppointmentDate}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-slate-500">Chưa có dữ liệu tổng kết.</p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
