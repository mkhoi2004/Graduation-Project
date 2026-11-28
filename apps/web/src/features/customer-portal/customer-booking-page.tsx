import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  HeartPulse,
  LogIn,
  MessageCircle,
  Phone,
  RefreshCw,
  Send,
  Sparkles,
  Stethoscope,
  User,
  X,
} from 'lucide-react';
import {
  fetchPublicDoctors,
  fetchPublicServices,
  sendAiChatApi,
  submitPublicBookingApi,
  syncAiTrainingApi,
  type AiChatMessage,
  type BookingResponse,
  type PublicDentalService,
  type PublicDoctor,
} from './customer-portal-api';
import { DatePicker } from '@/components/ui/date-picker';

const QUICK_PROMPTS = [
  'Trám răng Composite giá bao nhiêu?',
  'Tôi bị buốt răng khi uống nước đá',
  'Nhổ răng khôn mọc lệch có đau không?',
  'Chi phí cạo vôi răng & đánh bóng',
  'Tôi muốn làm trắng răng thẩm mỹ',
];

function parseTimeToMinutes(timeStr: string): number | null {
  const m = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}

function isSlotWithinDoctorHours(slotRange: string, doctor: PublicDoctor | undefined): boolean {
  if (!doctor) return true;
  if (!doctor.workingHours || doctor.workingHours.length === 0) return false;
  const parts = slotRange.split('-').map((p) => p.trim());
  if (parts.length !== 2) return false;
  const slotStart = parseTimeToMinutes(parts[0]);
  const slotEnd = parseTimeToMinutes(parts[1]);
  if (slotStart === null || slotEnd === null || slotEnd <= slotStart) return false;

  return doctor.workingHours.some((wh) => {
    const sStart = parseTimeToMinutes(wh.startTime);
    const sEnd = parseTimeToMinutes(wh.endTime);
    if (sStart === null || sEnd === null) return false;
    if (sEnd > sStart) return slotStart >= sStart && slotEnd <= sEnd;
    return slotStart >= sStart || slotEnd <= sEnd;
  });
}

function renderMessageContent(content: string) {
  const parts = content.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function CustomerBookingPage() {
  // Master data
  const [services, setServices] = useState<PublicDentalService[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [doctors, setDoctors] = useState<PublicDoctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');

  // Booking Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('1995-01-01');
  const [gender, setGender] = useState('Nam');
  const [citizenId, setCitizenId] = useState('');
  const [address, setAddress] = useState('14/13/2 Văn Chung, Phường Tân Bình, TP.HCM');
  const [selectedServiceCode, setSelectedServiceCode] = useState('');
  const [appointmentDate, setAppointmentDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [appointmentTime, setAppointmentTime] = useState('09:00 - 10:00');
  const [symptoms, setSymptoms] = useState('');
  const [priority, setPriority] = useState<'Thường' | 'Ưu tiên'>('Thường');
  const [priorityReason, setPriorityReason] = useState('');

  // Form submission state
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState<BookingResponse | null>(null);

  // AI Chat State
  const [chatMessages, setChatMessages] = useState<AiChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Xin chào quý khách! Mình là **Trợ lý AI của Nha khoa DentalKhoi**.\n\nMình có thể giúp quý khách **tra cứu bảng giá chính xác từ Database**, tư vấn sơ bộ các triệu chứng khó chịu (đau răng, sâu răng, răng khôn...), và gợi ý dịch vụ phù hợp nhất.\n\nQuý khách đang cần tư vấn vấn đề gì ạ?',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const [syncingAi, setSyncingAi] = useState(false);
  const [syncNotification, setSyncNotification] = useState('');
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoadingDoctors(true);
    fetchPublicDoctors(appointmentDate)
      .then((data) => {
        setDoctors(Array.isArray(data) ? data : []);
      })
      .finally(() => setLoadingDoctors(false));
  }, [appointmentDate]);

  const selectedDoctor = doctors.find((d) => String(d.id) === selectedDoctorId);
  const isOutOfWorkingHours = Boolean(
    selectedDoctorId && (!selectedDoctor || !isSlotWithinDoctorHours(appointmentTime, selectedDoctor)),
  );

  useEffect(() => {
    fetchPublicServices()
      .then((data) => {
        setServices(data);
        if (data.length > 0 && !selectedServiceCode) {
          setSelectedServiceCode(data[0].code);
        }
      })
      .finally(() => setLoadingServices(false));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [chatMessages, aiThinking]);

  // Gửi tin nhắn chat tới AI
  async function handleSendChat(customText?: string) {
    const textToSend = (customText ?? chatInput).trim();
    if (!textToSend || aiThinking) return;

    const userMsg: AiChatMessage = { role: 'user', content: textToSend };
    setChatMessages((prev) => [...prev, userMsg]);
    if (!customText) setChatInput('');
    setAiThinking(true);

    try {
      const history = chatMessages.slice(-4).map((m) => ({ role: m.role, content: m.content }));
      const response = await sendAiChatApi(textToSend, history);

      setChatMessages((prev) => [...prev, response]);

      // Nếu AI phát hiện ca cấp cứu/buốt dữ dội -> Tự động đánh dấu gợi ý ưu tiên
      if (response.urgencyLevel === 'Ưu tiên') {
        setPriority('Ưu tiên');
        setPriorityReason('AI Triage phát hiện triệu chứng đau buốt cần khám gấp');
      }
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Xin lỗi, tạm thời Trợ lý AI đang bận xử lý. Quý khách vui lòng thử lại sau giây lát hoặc điền form bên cạnh nhé!',
        },
      ]);
    } finally {
      setAiThinking(false);
    }
  }

  // Áp dụng dịch vụ được AI gợi ý vào form đặt lịch
  function applyAiSuggestion(suggestedService?: AiChatMessage['suggestedService'], clinicalContext?: string) {
    if (suggestedService) {
      const matched = services.find((s) => s.code === suggestedService.code)
        || services.find((s) => s.name.toLowerCase().includes(suggestedService.name.toLowerCase()))
        || services.find((s) => suggestedService.name.toLowerCase().includes(s.name.toLowerCase()));

      const codeToSet = matched ? matched.code : suggestedService.code;
      const nameToDisplay = matched ? matched.name : suggestedService.name;
      const priceToDisplay = matched ? matched.price : suggestedService.price;

      setSelectedServiceCode(codeToSet);
      const serviceNote = `[Dịch vụ mong muốn: ${nameToDisplay} - ${priceToDisplay.toLocaleString('vi-VN')} VNĐ]`;
      if (!symptoms.includes(nameToDisplay)) {
        setSymptoms((prev) => (prev ? `${prev}\n${serviceNote}` : serviceNote));
      }
    }
    if (clinicalContext && !symptoms.includes(clinicalContext)) {
      setSymptoms((prev) => (prev ? `${clinicalContext}\n${prev}` : clinicalContext));
    }
  }

  // Đồng bộ tri thức & bảng giá cho AI
  async function handleSyncAi() {
    setSyncingAi(true);
    setSyncNotification('');
    try {
      const res = await syncAiTrainingApi();
      setSyncNotification(`Đã nạp ${res.servicesCount} dịch vụ & ${res.knowledgeCount} tri thức Q&A vào AI!`);
      setTimeout(() => setSyncNotification(''), 4000);
    } catch (e) {
      setSyncNotification('Không thể đồng bộ dữ liệu AI');
    } finally {
      setSyncingAi(false);
    }
  }

  // Gửi Form Đặt Lịch
  async function handleSubmitBooking(e: FormEvent) {
    e.preventDefault();
    setErrorMessage('');

    if (!fullName.trim() || !phone.trim() || !symptoms.trim()) {
      setErrorMessage('Vui lòng điền đầy đủ Họ tên, Số điện thoại và Nhu cầu khám.');
      return;
    }

    if (isOutOfWorkingHours) {
      setErrorMessage('Ngoài giờ làm việc');
      return;
    }

    setSubmitting(true);
    try {
      const selectedService = services.find((s) => s.code === selectedServiceCode)
        || services.find((s) => s.name.toLowerCase().includes(selectedServiceCode.toLowerCase()))
        || services[0];

      const result = await submitPublicBookingApi({
        fullName: fullName.trim(),
        phone: phone.trim(),
        dateOfBirth,
        gender,
        citizenId: citizenId.trim() || undefined,
        address: address.trim() || undefined,
        symptoms: symptoms.trim(),
        serviceCode: selectedService?.code || 'filling',
        serviceName: selectedService?.name || 'Trám răng',
        doctorId: selectedDoctorId ? Number(selectedDoctorId) : undefined,
        appointmentDate,
        appointmentTime,
        priority,
        priorityReason: priority === 'Ưu tiên' ? priorityReason.trim() : undefined,
      });

      setBookingSuccess(result);
    } catch (cause) {
      setErrorMessage(cause instanceof Error ? cause.message : 'Lỗi khi gửi yêu cầu đặt lịch.');
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setBookingSuccess(null);
    setSymptoms('');
    setPriority('Thường');
    setPriorityReason('');
  }

  const renderChatCard = (isMobileDrawer = false) => (
    <div
      className={`flex flex-col border border-indigo-100/80 bg-white/90 backdrop-blur-md shadow-xl shadow-[#5546e8]/10 overflow-hidden ${
        isMobileDrawer
          ? 'h-[80vh] w-full rounded-t-3xl'
          : 'h-[calc(100vh-48px)] max-h-[760px] rounded-3xl'
      }`}
    >
      {/* Tầng 1: Header Chat (Đứng yên) */}
      <div className="flex shrink-0 items-center justify-between border-b border-indigo-100/80 bg-white/95 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="grid size-10 place-items-center rounded-2xl bg-[#5546e8] text-white shadow-md shadow-[#5546e8]/25">
              <Bot className="size-5" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-emerald-500" />
          </div>
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              Trợ Lý AI DentalKhoi
              <span className="rounded-md bg-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700">
                Local Qwen2.5 / RAG
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">Tư vấn bảng giá &amp; Sàng lọc triệu chứng</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            title="Đồng bộ lại dữ liệu tri thức từ Database"
            onClick={handleSyncAi}
            disabled={syncingAi}
            className="flex items-center gap-1 rounded-xl border border-indigo-100 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-indigo-50/50 disabled:opacity-50"
          >
            <RefreshCw className={`size-3 text-[#5546e8] ${syncingAi ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Nạp tri thức DB</span>
          </button>
          {isMobileDrawer && (
            <button
              type="button"
              aria-label="Đóng khung chat"
              onClick={() => setMobileChatOpen(false)}
              className="grid size-8 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* Thông báo đồng bộ */}
      {syncNotification ? (
        <div className="shrink-0 bg-emerald-50 px-4 py-2 text-center text-xs font-semibold text-emerald-700">
          {syncNotification}
        </div>
      ) : null}

      {/* Tầng 2: Vùng tin nhắn (Chiếm hết chỗ trống & cuộn duy nhất) */}
      <div className="chat-scrollbar flex-1 min-h-0 space-y-4 overflow-y-auto bg-[#f6f5ff] p-4 sm:p-5">
        {chatMessages.map((msg, index) => (
          <div
            key={index}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] px-4 py-3 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'rounded-2xl rounded-br-sm bg-gradient-to-r from-[#5546e8] to-[#9353d3] text-white'
                  : 'rounded-2xl rounded-bl-sm bg-white text-slate-800'
              }`}
            >
              <div className="whitespace-pre-line">{renderMessageContent(msg.content)}</div>

              {/* Gợi ý dịch vụ & Giá từ DB */}
              {msg.suggestedService ? (
                <div className="mt-3 rounded-xl border border-[#5546e8]/20 bg-[#faf9ff] p-3 text-slate-800 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#5546e8]">Dịch vụ đề xuất:</span>
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      {msg.suggestedService.price.toLocaleString('vi-VN')} VNĐ/{msg.suggestedService.unit}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold">{msg.suggestedService.name}</p>

                  <button
                    type="button"
                    onClick={() => {
                      applyAiSuggestion(msg.suggestedService, msg.content);
                      if (isMobileDrawer) setMobileChatOpen(false);
                    }}
                    className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#5546e8] py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#4738d4]"
                  >
                    <Sparkles className="size-3" />
                    <span>👉 Áp dụng vào đơn đặt lịch</span>
                  </button>
                </div>
              ) : null}

              {/* Cảnh báo cấp cứu */}
              {msg.urgencyLevel === 'Ưu tiên' ? (
                <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-rose-100/80 px-2.5 py-1 text-xs font-semibold text-rose-800">
                  <HeartPulse className="size-3.5 animate-pulse text-rose-600" />
                  <span>Dấu hiệu cần ưu tiên thăm khám sớm!</span>
                </div>
              ) : null}
            </div>

            <span className="mt-1 text-[10px] text-slate-400">
              {msg.role === 'user' ? 'Bạn' : msg.source === 'ollama' ? 'AI (Ollama Qwen2.5)' : 'DentalKhoi AI'}
            </span>
          </div>
        ))}

        {aiThinking ? (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <div className="grid size-6 place-items-center rounded-lg bg-purple-100 text-[#5546e8]">
              <Bot className="size-3.5" />
            </div>
            <span>AI đang tra cứu dữ liệu phòng khám...</span>
          </div>
        ) : null}
        <div ref={messagesEndRef} />
      </div>

      {/* Tầng 3: Gợi ý nhanh 1 hàng vuốt ngang + Ô nhập tin nhắn (Đứng yên) */}
      <div className="shrink-0 border-t border-indigo-100/80 bg-white/95">
        <div className="border-b border-indigo-50 bg-[#faf9ff] px-3 py-2">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSendChat(prompt)}
                className="shrink-0 rounded-full border border-indigo-100 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 transition hover:border-[#5546e8] hover:text-[#5546e8]"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Hỏi giá trám răng, triệu chứng buốt nhức..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={aiThinking}
              className="flex-1 rounded-xl border border-indigo-100 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#5546e8] focus:ring-1 focus:ring-[#5546e8]"
            />
            <button
              type="submit"
              disabled={aiThinking || !chatInput.trim()}
              className="grid size-10 place-items-center rounded-xl bg-[#5546e8] text-white shadow-md shadow-[#5546e8]/20 transition hover:bg-[#4738d4] disabled:opacity-40"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f3f4fc] text-slate-800 antialiased">
      {/* Vệt sáng màu nước mờ tạo chiều sâu */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 -right-20 size-[420px] rounded-full bg-emerald-200/35 blur-3xl" />
        <div className="absolute top-[22%] right-[6%] size-[460px] rounded-full bg-[#7c6ef6]/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 size-[440px] rounded-full bg-violet-200/40 blur-3xl" />
      </div>

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-indigo-100/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[96%] flex-wrap items-center justify-between gap-2 px-3 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#5546e8] text-white shadow-md shadow-[#5546e8]/25">
              <Stethoscope className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black tracking-tight text-slate-900">DentalKhoi</span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                  Cổng Bệnh Nhân 24/7
                </span>
              </div>
              <p className="text-xs text-slate-400">14/13/2 Văn Chung, P. Tân Bình, TP.HCM · Hotline: 0375391221</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="tel:0375391221"
              className="hidden items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 sm:flex"
            >
              <Phone className="size-3.5 text-emerald-600" />
              <span>0375391221</span>
            </a>
            <Link
              to="/login"
              className="flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
            >
              <LogIn className="size-3.5 text-slate-500" />
              <span>Đăng nhập nội bộ</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 mx-auto w-full max-w-[96%] px-3 py-5 sm:px-6 sm:py-8">
        {/* Banner giới thiệu chạy hết chiều ngang 2 cột */}
        <div className="mb-7 w-full rounded-3xl bg-gradient-to-r from-[#5546e8] via-[#6857f0] to-[#7f71f6] p-6 text-white shadow-xl shadow-[#5546e8]/15 sm:p-8">
          <div className="max-w-3xl">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Đặt Lịch Khám & Tư Vấn Nha Khoa Trực Tuyến
            </h1>
            <p className="mt-2 text-sm text-white/90">
              Trò chuyện trực tiếp với Trợ lý AI để được giải đáp thắc mắc, kiểm tra bảng giá chính xác và nhận lời
              khuyên lâm sàng. Thông tin đặt lịch sẽ được chuyển tức thời đến quầy Tiếp đón phòng khám!
            </p>
          </div>
        </div>

        {/* Success Modal / Banner */}
        {bookingSuccess ? (
          <div className="mb-8 overflow-hidden rounded-3xl border border-emerald-200 bg-white p-6 shadow-xl sm:p-8">
            <div className="flex flex-col items-center text-center">
              <div className="grid size-16 place-items-center rounded-3xl bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="size-8" />
              </div>
              <h2 className="mt-4 text-2xl font-black text-slate-900">Đặt Lịch Khám Thành Công!</h2>
              <p className="mt-1 text-sm text-slate-500">
                Yêu cầu của bạn đã được ghi nhận vào hệ thống và chuyển thẳng đến quầy Tiếp đón của phòng khám.
              </p>

              <div className="mt-6 grid w-full max-w-lg gap-3 rounded-2xl bg-slate-50 p-4 text-left text-sm sm:grid-cols-2">
                <div>
                  <span className="text-xs text-slate-400">Mã tiếp nhận dự kiến</span>
                  <p className="font-bold text-[#5546e8] text-base">{bookingSuccess.intakeCode}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400">Họ tên bệnh nhân</span>
                  <p className="font-semibold text-slate-800">{bookingSuccess.patientName}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400">Mức độ ưu tiên</span>
                  <p className="font-medium text-slate-700">{bookingSuccess.priority}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400">Mã hồ sơ (MBN)</span>
                  <p className="font-medium text-slate-700">{bookingSuccess.patientCode}</p>
                </div>
                <div className="sm:col-span-2 border-t border-slate-200/60 pt-2">
                  <span className="text-xs text-slate-400">Địa chỉ khám</span>
                  <p className="font-medium text-slate-800">{bookingSuccess.clinicAddress}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl bg-[#5546e8] px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-[#4738d4]"
                >
                  Đặt lịch cho người thân khác
                </button>
                <Link
                  to="/reception"
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Xem trên Quầy Tiếp Nhận (Dành cho Lễ tân)
                </Link>
              </div>
            </div>
          </div>
        ) : null}

        {/* 2 Cột tỉ lệ 11:10, khoảng cách 28px */}
        <div className="grid gap-[28px] lg:grid-cols-[11fr_10fr] lg:items-start">
          {/* CỘT TRÁI: FORM ĐẶT LỊCH */}
          <section className="min-w-0">
            <div className="rounded-3xl border border-indigo-100/80 bg-white/95 p-6 shadow-sm backdrop-blur-sm sm:p-8">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                <div className="grid size-11 place-items-center rounded-2xl bg-[#f0efff] text-[#5546e8]">
                  <User className="size-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Thông Tin Bệnh Nhân & Đặt Hẹn</h2>
                  <p className="text-xs text-slate-400">
                    Tương tự mẫu phiếu tiếp nhận tại quầy · Sinh mã TNK tự động
                  </p>
                </div>
              </div>

              {errorMessage ? (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              ) : null}

              <form onSubmit={handleSubmitBooking} className="mt-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Họ tên */}
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Họ và tên bệnh nhân <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Nguyễn Văn A"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#5546e8] focus:ring-2 focus:ring-[#5546e8]/20"
                    />
                  </div>

                  {/* Số điện thoại */}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Số điện thoại <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="0375xxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#5546e8] focus:ring-2 focus:ring-[#5546e8]/20"
                    />
                  </div>

                  {/* Ngày sinh */}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Ngày sinh <span className="text-rose-500">*</span>
                    </label>
                    <DatePicker
                      required
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#5546e8] focus:ring-2 focus:ring-[#5546e8]/20"
                    />
                  </div>

                  {/* Giới tính */}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Giới tính</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#5546e8] focus:ring-2 focus:ring-[#5546e8]/20"
                    >
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                      <option value="Khác">Khác</option>
                    </select>
                  </div>

                  {/* CCCD (tùy chọn) */}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Số CCCD <span className="text-xs text-slate-400 font-normal">(không bắt buộc)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="12 chữ số"
                      value={citizenId}
                      onChange={(e) => setCitizenId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#5546e8] focus:ring-2 focus:ring-[#5546e8]/20"
                    />
                  </div>

                  {/* Địa chỉ */}
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Địa chỉ</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#5546e8] focus:ring-2 focus:ring-[#5546e8]/20"
                    />
                  </div>

                  {/* Dịch vụ dự kiến */}
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Dịch vụ mong muốn
                    </label>
                    <select
                      value={selectedServiceCode}
                      onChange={(e) => setSelectedServiceCode(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-[#5546e8] focus:ring-2 focus:ring-[#5546e8]/20"
                    >
                      {loadingServices ? (
                        <option>Đang tải bảng giá...</option>
                      ) : (
                        services.map((s) => (
                          <option key={s.code} value={s.code}>
                            {s.name} · {s.price.toLocaleString('vi-VN')} VNĐ/{s.unit} ({s.category})
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  {/* Chọn Bác sĩ */}
                  <div className="sm:col-span-2">
                    <label htmlFor="booking-doctor" className="mb-1 block text-xs font-semibold text-slate-600">
                      <Stethoscope className="mr-1 inline size-3.5" />
                      Chọn bác sĩ khám (theo lịch làm việc)
                    </label>
                    <select
                      id="booking-doctor"
                      aria-label="Chọn bác sĩ khám"
                      value={selectedDoctorId}
                      onChange={(e) => setSelectedDoctorId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-[#5546e8] focus:ring-2 focus:ring-[#5546e8]/20"
                    >
                      <option value="">Không chỉ định (Phòng khám sắp xếp)</option>
                      {loadingDoctors ? (
                        <option disabled>Đang kiểm tra lịch bác sĩ...</option>
                      ) : (
                        doctors.map((doc) => {
                          const hoursLabel =
                            doc.workingHours.length > 0
                              ? doc.workingHours.map((w) => `${w.startTime} - ${w.endTime}`).join(', ')
                              : 'Chưa có lịch làm việc';
                          return (
                            <option key={doc.id} value={String(doc.id)}>
                              {doc.fullName} ({hoursLabel})
                            </option>
                          );
                        })
                      )}
                    </select>
                  </div>

                  {/* Ngày & Giờ hẹn */}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      <Calendar className="mr-1 inline size-3.5" />
                      Ngày hẹn khám
                    </label>
                    <DatePicker
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#5546e8] focus:ring-2 focus:ring-[#5546e8]/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      <Clock className="mr-1 inline size-3.5" />
                      Khung giờ mong muốn
                    </label>
                    <select
                      value={appointmentTime}
                      onChange={(e) => setAppointmentTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#5546e8] focus:ring-2 focus:ring-[#5546e8]/20"
                    >
                      <option value="08:00 - 09:00">Ca sáng: 08:00 - 09:00</option>
                      <option value="09:00 - 10:00">Ca sáng: 09:00 - 10:00</option>
                      <option value="10:00 - 11:30">Ca sáng: 10:00 - 11:30</option>
                      <option value="13:30 - 15:00">Ca chiều: 13:30 - 15:00</option>
                      <option value="15:00 - 17:00">Ca chiều: 15:00 - 17:00</option>
                      <option value="17:30 - 19:30">Ca tối: 17:30 - 19:30</option>
                    </select>
                  </div>

                  {isOutOfWorkingHours && (
                    <div className="sm:col-span-2 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                      <AlertCircle className="size-4 shrink-0 text-rose-600" />
                      <span>
                        Ngoài giờ làm việc
                        {selectedDoctor && selectedDoctor.workingHours.length > 0
                          ? ` — Giờ làm việc của ${selectedDoctor.fullName}: ${selectedDoctor.workingHours
                              .map((w) => `${w.startTime} - ${w.endTime}`)
                              .join(', ')}`
                          : selectedDoctor
                            ? ` — ${selectedDoctor.fullName} chưa có lịch làm việc trong ngày này`
                            : ''}
                      </span>
                    </div>
                  )}

                  {/* Triệu chứng / Nhu cầu */}
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Triệu chứng / Nhu cầu khám ban đầu <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Ví dụ: Răng hàm dưới bên trái bị đau buốt khi ăn đồ ngọt hoặc uống nước đá..."
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#5546e8] focus:ring-2 focus:ring-[#5546e8]/20"
                    />
                  </div>

                  {/* Mức độ ưu tiên */}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Mức độ ưu tiên</label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as 'Thường' | 'Ưu tiên')}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-semibold outline-none transition ${
                        priority === 'Ưu tiên'
                          ? 'border-rose-300 bg-rose-50 text-rose-700'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <option value="Thường">Thường</option>
                      <option value="Ưu tiên">Ưu tiên (Cấp cứu / Đau nhức dữ dội)</option>
                    </select>
                  </div>

                  {priority === 'Ưu tiên' ? (
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-rose-700">Lý do ưu tiên</label>
                      <input
                        type="text"
                        placeholder="Đau tủy buốt óc / Sưng mặt..."
                        value={priorityReason}
                        onChange={(e) => setPriorityReason(e.target.value)}
                        className="w-full rounded-xl border border-rose-300 bg-rose-50/50 px-3.5 py-2.5 text-sm text-rose-800 outline-none"
                      />
                    </div>
                  ) : null}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-2xl bg-gradient-to-r from-[#ff6f76] to-[#ff5961] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#ff6f76]/25 transition hover:brightness-105 disabled:opacity-50"
                  >
                    {submitting ? 'Đang gửi thông tin tiếp nhận...' : 'Xác nhận Đặt Lịch Khám Trực Tuyến'}
                  </button>
                  <p className="mt-2 text-center text-xs text-slate-400">
                    Phiếu tiếp nhận sẽ hiển thị trực tiếp trên màn hình của nhân viên Lễ tân DentalKhoi.
                  </p>
                </div>
              </form>
            </div>
          </section>

          {/* CỘT PHẢI: KHUNG TRỢ LÝ AI LOCAL TƯ VẤN (Desktop Sticky) */}
          <section className="hidden min-w-0 lg:block lg:sticky lg:top-6 lg:self-start">
            {renderChatCard(false)}
          </section>
        </div>
      </main>

      {/* Nút tròn nổi mở chat trên Điện thoại (< lg) */}
      <button
        type="button"
        aria-label="Mở Trợ lý AI DentalKhoi"
        onClick={() => setMobileChatOpen(true)}
        className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-gradient-to-r from-[#5546e8] to-[#9353d3] text-white shadow-xl shadow-[#5546e8]/30 transition hover:scale-105 lg:hidden"
      >
        <MessageCircle className="size-6" />
      </button>

      {/* Bottom-sheet Chat trượt từ dưới lên trên Điện thoại (~4/5 màn hình) */}
      {mobileChatOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileChatOpen(false);
          }}
        >
          {renderChatCard(true)}
        </div>
      )}
    </div>
  );
}
