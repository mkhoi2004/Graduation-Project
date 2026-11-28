import { getSession } from '../../lib/auth-session';

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export interface PublicDentalService {
  id: number;
  code: string;
  name: string;
  category: string;
  price: number;
  unit: string;
}

export interface PublicDoctorWorkingHour {
  shiftName: string;
  startTime: string;
  endTime: string;
}

export interface PublicDoctor {
  id: number;
  fullName: string;
  title: string;
  workingHours: PublicDoctorWorkingHour[];
}

export interface AiChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  suggestedService?: {
    code: string;
    name: string;
    price: number;
    unit: string;
    category?: string;
  };
  followUpQuestion?: string;
  urgencyLevel?: 'Thường' | 'Ưu tiên';
  source?: 'ollama' | 'local_knowledge_base';
}

export interface PublicBookingPayload {
  fullName: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  citizenId?: string;
  address?: string;
  symptoms: string;
  serviceCode?: string;
  serviceName?: string;
  doctorId?: number;
  appointmentDate?: string;
  appointmentTime?: string;
  priority?: 'Thường' | 'Ưu tiên';
  priorityReason?: string;
}

export interface BookingResponse {
  success: boolean;
  intakeCode: string;
  patientCode: string;
  patientName: string;
  priority: string;
  symptoms: string;
  clinicAddress: string;
  hotline: string;
  message: string;
}

export async function fetchPublicServices(): Promise<PublicDentalService[]> {
  try {
    const res = await fetch(`${apiUrl}/ai-assistant/services`);
    if (!res.ok) throw new Error('Không thể tải danh sách dịch vụ');
    return res.json();
  } catch (err) {
    // Fallback chuẩn khớp 100% với danh mục DentalService trong Database
    return [
      { id: 1, code: 'filling', name: 'Trám răng', category: 'Nha khoa cơ bản', price: 300000, unit: '1 chiếc' },
      { id: 2, code: 'cleaning', name: 'Cạo vôi + đánh bóng', category: 'Nha khoa cơ bản', price: 400000, unit: '2 hàm' },
      { id: 3, code: 'root-front', name: 'Lấy tủy răng cửa', category: 'Nha khoa cơ bản', price: 2000000, unit: '1 chiếc' },
      { id: 4, code: 'extract-wisdom', name: 'Nhổ răng khôn', category: 'Nha khoa cơ bản', price: 500000, unit: '1 chiếc' },
      { id: 5, code: 'whitening-clinic', name: 'Tẩy trắng tại phòng', category: 'Thẩm mỹ & phục hình', price: 3000000, unit: '2 hàm' },
    ];
  }
}

export async function fetchPublicDoctors(date?: string): Promise<PublicDoctor[]> {
  try {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    const res = await fetch(`${apiUrl}/ai-assistant/doctors${query}`);
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export async function sendAiChatApi(
  message: string,
  history: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = [],
): Promise<AiChatMessage> {
  const res = await fetch(`${apiUrl}/ai-assistant/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Không thể kết nối đến Trợ lý AI.');
  }

  const data = await res.json();
  return {
    role: 'assistant',
    content: data.reply,
    suggestedService: data.suggestedService,
    followUpQuestion: data.followUpQuestion,
    urgencyLevel: data.urgencyLevel,
    source: data.source,
  };
}

export async function syncAiTrainingApi() {
  const session = getSession();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(session ? { Authorization: `${session.tokenType} ${session.accessToken}` } : {}),
  };

  const res = await fetch(`${apiUrl}/ai-assistant/sync-training`, {
    method: 'POST',
    headers,
  });

  if (!res.ok) {
    throw new Error('Lỗi khi đồng bộ dữ liệu huấn luyện AI');
  }

  return res.json();
}

export async function submitPublicBookingApi(payload: PublicBookingPayload): Promise<BookingResponse> {
  const res = await fetch(`${apiUrl}/ai-assistant/book`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Không thể tạo đơn đặt lịch.');
  }

  return res.json();
}
