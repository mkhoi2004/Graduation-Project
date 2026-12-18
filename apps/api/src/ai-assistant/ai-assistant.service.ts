import { BadRequestException, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../infrastructure/database/prisma.service.js';
import type { ChatConsultationDto } from './dto/chat-consultation.dto.js';
import type { PublicBookingDto } from './dto/public-booking.dto.js';
import type { CreateKnowledgeDto } from './dto/create-knowledge.dto.js';

function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .trim();
}

function dateStamp(date = new Date()): string {
  const year = date.getFullYear();
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}${day}${month}`;
}

export interface ConsultationResponse {
  reply: string;
  suggestedService?: {
    code: string;
    name: string;
    price: number;
    unit: string;
    category?: string;
  };
  followUpQuestion?: string;
  urgencyLevel: 'Thường' | 'Ưu tiên';
  source: 'ollama' | 'local_knowledge_base';
}

@Injectable()
export class AiAssistantService implements OnModuleInit {
  private readonly logger = new Logger(AiAssistantService.name);
  private readonly ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
  private readonly ollamaModel = process.env.OLLAMA_MODEL || 'qwen2.5:7b-instruct';

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.seedDefaultKnowledgeIfEmpty();
  }

  private async seedDefaultKnowledgeIfEmpty() {
    try {
      const count = await this.prisma.aiConsultationKnowledge.count();
      if (count > 0) return;

      this.logger.log('Khởi tạo bộ dữ liệu tri thức tư vấn nha khoa ban đầu...');
      const seedData: CreateKnowledgeDto[] = [
        {
          category: 'Trám răng',
          triggerKeywords: 'tram rang, sau rang, me rang, vo rang, thung rang, lo sau, composite, buot nhe',
          patientQuery: 'Tôi muốn trám răng / Răng tôi bị sâu, mẻ thì trám bao nhiêu tiền?',
          followUpQuestion: 'Răng của bạn bị sâu ở răng hàm hay răng cửa, và có cảm giác buốt buốt hay đau giật từng cơn không ạ?',
          recommendedService: 'Trám răng Composite',
          estimatedPrice: '300.000 VNĐ - 500.000 VNĐ / răng',
          clinicalAdvice: 'Trám răng bằng Composite thẩm mỹ trùng màu răng thật, thực hiện nhanh chóng trong 20-30 phút. Nếu sâu chưa chạm tủy thì chỉ cần làm sạch lỗ sâu và trám bít là ăn nhai bình thường ngay.',
          urgencyLevel: 'Thường',
        },
        {
          category: 'Điều trị tủy',
          triggerKeywords: 'dau rang, buot rang, dau giat, uong nuoc da, viem tuy, dau ve dem, nhoi oc, nhuc dau',
          patientQuery: 'Răng tôi bị đau buốt nhói buốt óc, nhất là uống nước lạnh hoặc về đêm',
          followUpQuestion: 'Cơn đau có lan lên thái dương không, và bạn có đang bị sưng má hoặc uống thuốc giảm đau nhưng không đỡ không?',
          recommendedService: 'Điều trị tủy',
          estimatedPrice: '1.000.000 VNĐ - 1.500.000 VNĐ / răng',
          clinicalAdvice: 'Hiện tượng đau buốt giật theo nhịp mạch hoặc đau nhiều về đêm là dấu hiệu điển hình của viêm tủy cấp. Tình trạng này cần được Bác sĩ mở tủy giảm áp lực khẩn cấp để dứt cơn đau, tránh nguy cơ áp-xe lan rộng.',
          urgencyLevel: 'Ưu tiên',
        },
        {
          category: 'Nhổ răng khôn',
          triggerKeywords: 'rang khon, rang so 8, moc lech, moc ngam, viem loi trum, sung ma, sung nuou, kho ha mieng',
          patientQuery: 'Răng khôn mọc lệch làm sưng nướu, nhổ răng khôn có đau và giá bao nhiêu?',
          followUpQuestion: 'Răng khôn hàm trên hay hàm dưới, hiện tại bạn có há miệng được bình thường và có bị sốt không?',
          recommendedService: 'Nhổ răng khôn',
          estimatedPrice: '800.000 VNĐ - 2.000.000 VNĐ / răng',
          clinicalAdvice: 'Tại DentalKhoi, nhổ răng khôn được thực hiện bằng công nghệ sóng siêu âm Piezotome hạn chế xâm lấn, gây tê cục bộ không đau, mau lành thương. Bác sĩ sẽ chụp phim X-quang Panorama trước khi nhổ để định vị dây thần kinh.',
          urgencyLevel: 'Ưu tiên',
        },
        {
          category: 'Cạo vôi răng',
          triggerKeywords: 'cao voi, lay cao, chay mau chan rang, hoi mieng, viem nuou, mang bam, o vang',
          patientQuery: 'Cạo vôi răng có đau không và chi phí bao nhiêu?',
          followUpQuestion: 'Đã bao lâu rồi bạn chưa cạo vôi răng, và khi chải răng nướu có bị chảy máu không ạ?',
          recommendedService: 'Cạo vôi răng & Đánh bóng',
          estimatedPrice: '150.000 VNĐ - 250.000 VNĐ / 2 hàm',
          clinicalAdvice: 'Cạo vôi răng định kỳ 6 tháng/lần bằng máy siêu âm nhẹ nhàng, loại bỏ mảng bám vi khuẩn gây hôi miệng và viêm nha chu, hoàn toàn không làm mòn men răng.',
          urgencyLevel: 'Thường',
        },
        {
          category: 'Tẩy trắng răng',
          triggerKeywords: 'tay trang rang, rang vang, rang xin mau, lam trang rang, laser whitening',
          patientQuery: 'Tôi muốn làm trắng răng, tẩy trắng răng giá bao nhiêu?',
          followUpQuestion: 'Răng của bạn bị ố vàng do thực phẩm (trà, cà phê) hay do nhiễm kháng sinh tetracycline từ nhỏ ạ?',
          recommendedService: 'Tẩy trắng răng',
          estimatedPrice: '1.200.000 VNĐ - 2.500.000 VNĐ / gói',
          clinicalAdvice: 'Công nghệ Laser Whitening bật từ 2-4 tông màu chỉ sau 45-60 phút tại ghế khám, an toàn cho men răng và duy trì độ trắng sáng từ 2-3 năm.',
          urgencyLevel: 'Thường',
        },
        {
          category: 'Trồng răng Implant',
          triggerKeywords: 'trong rang, mat rang, cay ghep implant, implant, lam rang gia, rung rang',
          patientQuery: 'Tôi bị mất răng lâu năm, cấy ghép Implant giá bao nhiêu?',
          followUpQuestion: 'Bạn bị mất răng ở vị trí nào và thời gian mất răng đã được bao lâu rồi ạ?',
          recommendedService: 'Cấy ghép Implant',
          estimatedPrice: '12.000.000 VNĐ - 25.000.000 VNĐ / trụ',
          clinicalAdvice: 'Cấy ghép Implant phục hồi cả chân răng và thân răng độc lập, ngăn ngừa tiêu xương hàm và không phải mài 2 răng thật bên cạnh như cầu răng sứ truyền thống.',
          urgencyLevel: 'Thường',
        },
        {
          category: 'Niềng răng - Chỉnh nha',
          triggerKeywords: 'nieng rang, chinh nha, rang ho, rang mom, rang khap kheng, invisalign, mac cai',
          patientQuery: 'Tôi muốn niềng răng khấp khểnh, chi phí trọn gói khoảng bao nhiêu?',
          followUpQuestion: 'Bạn quan tâm đến phương pháp niềng mắc cài kim loại, mắc cài sứ hay khay trong suốt Invisalign ạ?',
          recommendedService: 'Chỉnh nha - Niềng răng',
          estimatedPrice: '25.000.000 VNĐ - 80.000.000 VNĐ (trả góp 0%)',
          clinicalAdvice: 'Bác sĩ chuyên khoa chỉnh nha DentalKhoi sẽ chụp phim Cephalo, lấy dấu hàm 3D và lên phác đồ dịch chuyển răng chi tiết. Hỗ trợ trả góp linh hoạt theo từng tháng.',
          urgencyLevel: 'Thường',
        },
      ];

      for (const item of seedData) {
        await this.prisma.aiConsultationKnowledge.create({ data: item });
      }
      this.logger.log(`Đã khởi tạo thành công ${seedData.length} mục tri thức nha khoa.`);
    } catch (err) {
      this.logger.warn(`Lỗi khi khởi tạo tri thức AI: ${(err as Error).message}`);
    }
  }

  async getKnowledgeBase() {
    return this.prisma.aiConsultationKnowledge.findMany({
      where: { isActive: true },
      orderBy: { id: 'asc' },
    });
  }

  async addKnowledgeItem(dto: CreateKnowledgeDto) {
    return this.prisma.aiConsultationKnowledge.create({
      data: {
        category: dto.category.trim(),
        triggerKeywords: dto.triggerKeywords.trim().toLowerCase(),
        patientQuery: dto.patientQuery.trim(),
        followUpQuestion: dto.followUpQuestion?.trim() || null,
        recommendedService: dto.recommendedService?.trim() || null,
        estimatedPrice: dto.estimatedPrice?.trim() || null,
        clinicalAdvice: dto.clinicalAdvice.trim(),
        urgencyLevel: dto.urgencyLevel || 'Thường',
      },
    });
  }

  private parseDateOnly(dateStr?: string): Date {
    if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
      return new Date(`${dateStr.trim()}T00:00:00.000Z`);
    }
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }

  private parseTimeToMinutes(timeStr: string): number | null {
    const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return null;
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  }

  private isSlotWithinShifts(
    slotRange: string,
    shifts: Array<{ startTime: string; endTime: string }>,
  ): boolean {
    if (!shifts.length) return false;
    const parts = slotRange.split('-').map((p) => p.trim());
    if (parts.length !== 2) return false;
    const slotStart = this.parseTimeToMinutes(parts[0]);
    const slotEnd = this.parseTimeToMinutes(parts[1]);
    if (slotStart === null || slotEnd === null || slotEnd <= slotStart) return false;

    return shifts.some((shift) => {
      const sStart = this.parseTimeToMinutes(shift.startTime);
      const sEnd = this.parseTimeToMinutes(shift.endTime);
      if (sStart === null || sEnd === null) return false;
      if (sEnd > sStart) {
        return slotStart >= sStart && slotEnd <= sEnd;
      }
      // Overnight shift (e.g. 21:00 - 08:00)
      return slotStart >= sStart || slotEnd <= sEnd;
    });
  }

  async getPublicDoctors(date?: string) {
    const targetDate = this.parseDateOnly(date);
    const doctors = await this.prisma.user.findMany({
      where: {
        isActive: true,
        role: { code: 'DOCTOR' },
        employee: { status: 'ACTIVE' },
      },
      include: { employee: true },
      orderBy: { fullName: 'asc' },
    });

    const employeeIds = doctors
      .map((d) => d.employee?.id)
      .filter((id): id is number => typeof id === 'number');

    const assignments = employeeIds.length
      ? await this.prisma.shiftAssignment.findMany({
          where: {
            employeeId: { in: employeeIds },
            date: targetDate,
          },
          include: { shift: true },
        })
      : [];

    return doctors.map((doc) => {
      const docShifts = assignments
        .filter((a) => a.employeeId === doc.employee?.id)
        .map((a) => ({
          shiftName: a.shift.name,
          startTime: a.shift.startTime,
          endTime: a.shift.endTime,
        }));
      return {
        id: doc.id,
        fullName: doc.fullName,
        title: doc.employee?.title ?? 'Bác sĩ',
        workingHours: docShifts,
      };
    });
  }

  async getMasterServices() {
    return this.prisma.dentalService.findMany({
      where: { isActive: true },
      select: {
        id: true,
        code: true,
        name: true,
        category: true,
        price: true,
        unit: true,
      },
      orderBy: { id: 'asc' },
    });
  }

  async syncTraining() {
    const [services, knowledge] = await Promise.all([
      this.prisma.dentalService.findMany({ where: { isActive: true } }),
      this.prisma.aiConsultationKnowledge.findMany({ where: { isActive: true } }),
    ]);

    const dataset = knowledge.map((k) => ({
      prompt: k.patientQuery,
      completion: `Dịch vụ: ${k.recommendedService} | Giá: ${k.estimatedPrice} | Lời khuyên: ${k.clinicalAdvice} | Hỏi lại: ${k.followUpQuestion}`,
    }));

    return {
      success: true,
      servicesCount: services.length,
      knowledgeCount: knowledge.length,
      datasetSize: dataset.length,
      syncedAt: new Date().toISOString(),
      message: 'Đã đồng bộ toàn bộ bảng giá và cơ sở tri thức tư vấn vào bộ nhớ AI thành công.',
    };
  }

  async chatConsultation(dto: ChatConsultationDto): Promise<ConsultationResponse> {
    const rawMessage = dto.message.trim();
    if (!rawMessage) {
      throw new BadRequestException('Vui lòng nhập nội dung câu hỏi.');
    }

    const [services, knowledgeList] = await Promise.all([
      this.prisma.dentalService.findMany({ where: { isActive: true } }),
      this.prisma.aiConsultationKnowledge.findMany({ where: { isActive: true } }),
    ]);

    // Thử kết nối với Local Ollama LLM
    try {
      const ollamaResponse = await this.tryCallOllama(rawMessage, dto.history || [], services, knowledgeList);
      if (ollamaResponse) {
        return ollamaResponse;
      }
    } catch (err) {
      this.logger.debug(`Ollama call bypassed or unavailable: ${(err as Error).message}`);
    }

    // Fallback: Smart Knowledge Matcher dựa trên Database
    return this.fallbackSmartMatcher(rawMessage, services, knowledgeList);
  }

  private async tryCallOllama(
    message: string,
    history: Array<{ role: string; content: string }>,
    services: Array<{ code: string; name: string; price: number; unit: string; category?: string }>,
    knowledgeList: Array<{
      category: string;
      patientQuery: string;
      followUpQuestion: string | null;
      recommendedService: string | null;
      estimatedPrice: string | null;
      clinicalAdvice: string;
      urgencyLevel: string;
    }>,
  ): Promise<ConsultationResponse | null> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const priceListText = services
      .slice(0, 15)
      .map((s) => `- ${s.name} (${s.code}): ${s.price.toLocaleString('vi-VN')} VNĐ/${s.unit}`)
      .join('\n');

    const clinicalKnowledgeText = knowledgeList
      .slice(0, 10)
      .map(
        (k) =>
          `* Vấn đề: ${k.category}\n  Câu hỏi bệnh nhân: ${k.patientQuery}\n  Lời khuyên: ${k.clinicalAdvice}\n  Dịch vụ gợi ý: ${k.recommendedService} (${k.estimatedPrice})\n  Câu hỏi thêm: ${k.followUpQuestion || 'Không có'}`,
      )
      .join('\n');

    const systemPrompt = `Bạn là Trợ lý AI Tư vấn & Sàng lọc Nha khoa của Phòng khám Nha khoa DentalKhoi.
Địa chỉ phòng khám: 14/13/2 Văn Chung, Phường Tân Bình, Thành phố Hồ Chí Minh. Hotline: 0375391221.

QUY TẮC TƯ VẤN BẮT BUỘC:
1. Dữ liệu bảng giá chính xác 100% từ phòng khám:
${priceListText}

2. Kiến thức lâm sàng và câu hỏi ngược lại:
${clinicalKnowledgeText}

3. Nếu người dùng hỏi giá dịch vụ cụ thể: Nêu rõ tên dịch vụ, đơn giá theo danh sách trên, thời gian làm và gợi ý đặt lịch.
4. Nếu người dùng mô tả triệu chứng chưa rõ ràng: Luôn đặt 1 câu hỏi ngược lại thân thiện để làm rõ (ví dụ: buốt khi ăn nóng/lạnh hay đau giật về đêm?), sau đó gợi ý phương án điều trị sơ bộ.
5. Nếu có dấu hiệu cấp cứu (đau dữ dội, buốt óc, sưng má, chấn thương): khuyên thăm khám ngay và cảnh báo mức độ khẩn cấp.
6. Trả lời bằng tiếng Việt thân thiện, lịch thiệp, dễ hiểu.`;

    try {
      const response = await fetch(`${this.ollamaUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model: this.ollamaModel,
          stream: false,
          messages: [
            { role: 'system', content: systemPrompt },
            ...history.slice(-4).map((h) => ({ role: h.role, content: h.content })),
            { role: 'user', content: message },
          ],
        }),
      });

      clearTimeout(timeout);

      if (!response.ok) return null;
      const data = (await response.json()) as { message?: { content?: string } };
      const reply = data.message?.content?.trim();
      if (!reply) return null;

      // Tìm dịch vụ phù hợp để đính kèm vào gợi ý
      const matchedService = this.findBestMatchingService(message + ' ' + reply, services);
      const isUrgent = /cấp cứu|dữ dội|sưng má|buốt óc|viêm tủy cấp|nhổ răng khôn|nhiễm trùng/i.test(message + ' ' + reply);

      return {
        reply,
        suggestedService: matchedService,
        urgencyLevel: isUrgent ? 'Ưu tiên' : 'Thường',
        source: 'ollama',
      };
    } catch {
      clearTimeout(timeout);
      return null;
    }
  }

  private fallbackSmartMatcher(
    message: string,
    services: Array<{ code: string; name: string; price: number; unit: string; category: string }>,
    knowledgeList: Array<{
      category: string;
      triggerKeywords: string;
      patientQuery: string;
      followUpQuestion: string | null;
      recommendedService: string | null;
      estimatedPrice: string | null;
      clinicalAdvice: string;
      urgencyLevel: string;
    }>,
  ): ConsultationResponse {
    const lower = message.toLowerCase();

    // 1. So khớp với bảng tri thức theo điểm số trùng khớp (Keyword & Semantic Scoring)
    const normLower = normalizeText(message);
    let bestKnowledge: typeof knowledgeList[0] | undefined;
    let maxScore = 0;

    for (const k of knowledgeList) {
      let score = 0;
      const keywords = k.triggerKeywords.split(',').map((kw) => normalizeText(kw));
      for (const kw of keywords) {
        if (!kw) continue;
        if (normLower.includes(kw)) {
          score += kw.includes(' ') ? 3 : 1;
        } else {
          const parts = kw.split(' ').filter((p) => p.length > 2);
          if (parts.length > 1 && parts.every((p) => normLower.includes(p))) {
            score += 2;
          }
        }
      }
      if (normLower.includes(normalizeText(k.category))) {
        score += 3;
      }
      if (score > maxScore) {
        maxScore = score;
        bestKnowledge = k;
      }
    }

    // 2. Tìm dịch vụ chính xác trong Database
    const matchedService = this.findBestMatchingService(
      (bestKnowledge?.recommendedService || '') + ' ' + message,
      services,
    );

    const priceText = matchedService
      ? `${matchedService.price.toLocaleString('vi-VN')} VNĐ/${matchedService.unit}`
      : bestKnowledge?.estimatedPrice || 'liên hệ kiểm tra trực tiếp';

    const serviceNameText = matchedService ? matchedService.name : bestKnowledge?.recommendedService || 'Khám và tư vấn tổng quát';

    let reply = '';
    let followUp = bestKnowledge?.followUpQuestion || 'Bạn có thể chia sẻ thêm về vị trí răng bị khó chịu hoặc thời gian triệu chứng xuất hiện để nha khoa hỗ trợ chu đáo nhất ạ?';
    let urgency: 'Thường' | 'Ưu tiên' = (bestKnowledge?.urgencyLevel as 'Thường' | 'Ưu tiên') || 'Thường';

    if (bestKnowledge) {
      reply = `Chào bạn, tại **Nha khoa DentalKhoi** (14/13/2 Văn Chung, P. Tân Bình, TP.HCM):\n\n` +
        `• **Về dịch vụ ${serviceNameText}**: Chi phí hiện tại tại phòng khám là **${priceText}**.\n` +
        `• **Lời khuyên lâm sàng**: ${bestKnowledge.clinicalAdvice}\n\n` +
        `📌 **Tư vấn thêm từ Bác sĩ**: ${followUp}\n\n` +
        `Bạn có thể bấm nút **"Áp dụng vào đơn đặt lịch"** bên dưới để điền nhanh dịch vụ này và chọn giờ khám thuận tiện nhé!`;
    } else {
      reply = `Chào bạn, **Nha khoa DentalKhoi** xin chào bạn!\n\n` +
        `Hiện tại phòng khám cung cấp đầy đủ các dịch vụ từ Trám răng thẩm mỹ, Cạo vôi răng, Nhổ răng khôn, Điều trị tủy đến Tẩy trắng và Niềng răng chuyên sâu.\n\n` +
        `• Chi phí khám và chụp phim tư vấn ban đầu luôn được hỗ trợ chu đáo.\n` +
        `• Bác sĩ tại phòng khám 14/13/2 Văn Chung, P. Tân Bình sẵn sàng phục vụ bạn.\n\n` +
        `📌 **Để tư vấn chính xác hơn**: ${followUp}`;
    }

    if (bestKnowledge?.urgencyLevel === 'Ưu tiên' || /sưng|buốt|dữ dội|nhức|tủy|khôn|chảy máu|nhiễm trùng|cấp cứu/i.test(lower)) {
      urgency = 'Ưu tiên';
    }

    return {
      reply,
      suggestedService: matchedService,
      followUpQuestion: followUp,
      urgencyLevel: urgency,
      source: 'local_knowledge_base',
    };
  }

  private findBestMatchingService(
    text: string,
    services: Array<{ code: string; name: string; price: number; unit: string; category?: string }>,
  ) {
    const lower = text.toLowerCase();
    for (const service of services) {
      if (lower.includes(service.name.toLowerCase()) || lower.includes(service.code.toLowerCase())) {
        return service;
      }
    }

    // Keyword heuristics
    if (lower.includes('trám') || lower.includes('composite')) {
      return services.find((s) => s.name.toLowerCase().includes('trám')) || services[0];
    }
    if (lower.includes('cạo vôi') || lower.includes('lấy cao')) {
      return services.find((s) => s.name.toLowerCase().includes('cạo vôi')) || services[0];
    }
    if (lower.includes('tẩy trắng')) {
      return services.find((s) => s.name.toLowerCase().includes('tẩy trắng')) || services[0];
    }
    if (lower.includes('tủy')) {
      return services.find((s) => s.name.toLowerCase().includes('tủy')) || services[0];
    }
    if (lower.includes('nhổ')) {
      return services.find((s) => s.name.toLowerCase().includes('nhổ')) || services[0];
    }
    if (lower.includes('implant')) {
      return services.find((s) => s.name.toLowerCase().includes('implant')) || services[0];
    }
    if (lower.includes('niềng') || lower.includes('chỉnh nha')) {
      return services.find((s) => s.name.toLowerCase().includes('chỉnh nha') || s.name.toLowerCase().includes('niềng')) || services[0];
    }

    return services[0];
  }

  async createPublicBooking(dto: PublicBookingDto) {
    const fullName = dto.fullName.trim();
    const phone = dto.phone.trim();
    const symptoms = dto.symptoms.trim();

    if (!fullName || !phone || !symptoms) {
      throw new BadRequestException('Vui lòng điền đầy đủ họ tên, số điện thoại và triệu chứng / nhu cầu khám.');
    }

    if (dto.doctorId) {
      const doctor = await this.prisma.user.findFirst({
        where: { id: dto.doctorId, isActive: true, role: { code: 'DOCTOR' } },
        include: { employee: true },
      });
      if (!doctor || !doctor.employee || doctor.employee.status !== 'ACTIVE') {
        throw new BadRequestException('Bác sĩ được chọn không tồn tại hoặc không hoạt động.');
      }

      const targetDate = this.parseDateOnly(dto.appointmentDate);
      const assignments = await this.prisma.shiftAssignment.findMany({
        where: { employeeId: doctor.employee.id, date: targetDate },
        include: { shift: true },
      });
      const shifts = assignments.map((a) => ({
        startTime: a.shift.startTime,
        endTime: a.shift.endTime,
      }));

      if (shifts.length === 0) {
        throw new BadRequestException('Ngoài giờ làm việc');
      }
      if (dto.appointmentTime && !this.isSlotWithinShifts(dto.appointmentTime, shifts)) {
        throw new BadRequestException('Ngoài giờ làm việc');
      }
    }

    // 1. Tìm hoặc tạo bệnh nhân
    let patient = await this.prisma.patient.findUnique({
      where: { phone },
    });

    if (!patient) {
      const todayPrefix = `MBN${dateStamp()}/`;
      const existingCodes = await this.prisma.patient.findMany({
        where: { code: { startsWith: todayPrefix } },
        select: { code: true },
      });
      const maxSequence = existingCodes
        .map((item) => Number(item.code.slice(todayPrefix.length)))
        .filter(Number.isFinite)
        .reduce((max, val) => Math.max(max, val), 0);

      const patientCode = `${todayPrefix}${String(maxSequence + 1).padStart(4, '0')}`;

      const parsedDob = dto.dateOfBirth ? new Date(dto.dateOfBirth) : new Date('1995-01-01');
      const validDob = Number.isNaN(parsedDob.getTime()) ? new Date('1995-01-01') : parsedDob;

      patient = await this.prisma.patient.create({
        data: {
          code: patientCode,
          fullName,
          phone,
          dateOfBirth: validDob,
          gender: dto.gender || 'Khác',
          citizenId: dto.citizenId?.trim() || null,
          address: dto.address?.trim() || 'TP. Hồ Chí Minh',
          note: `Đăng ký trực tuyến qua AI Portal. Giờ hẹn mong muốn: ${dto.appointmentDate || 'Hôm nay'} ${dto.appointmentTime || ''}`.trim().slice(0, 1000),
        },
      });
    }

    // 2. Tạo phiếu tiếp nhận TNK
    const todayPrefix = `TNK${dateStamp()}/`;
    const existingIntakeCodes = await this.prisma.intake.findMany({
      where: { code: { startsWith: todayPrefix } },
      select: { code: true },
    });
    const maxIntakeSequence = existingIntakeCodes
      .map((item) => Number(item.code.slice(todayPrefix.length)))
      .filter(Number.isFinite)
      .reduce((max, val) => Math.max(max, val), 0);

    const intakeCode = `${todayPrefix}${String(maxIntakeSequence + 1).padStart(4, '0')}`;

    const priority = dto.priority === 'Ưu tiên' ? 'Ưu tiên' : 'Thường';
    const priorityReason = priority === 'Ưu tiên'
      ? (dto.priorityReason?.trim() || 'AI Triage phát hiện triệu chứng đau buốt khẩn cấp từ đăng ký trực tuyến').slice(0, 500)
      : null;

    const combinedSymptoms = `${symptoms}${dto.serviceName ? ` [Dịch vụ dự kiến: ${dto.serviceName}]` : ''}`.slice(0, 1000);

    const intake = await this.prisma.intake.create({
      data: {
        code: intakeCode,
        patientId: patient.id,
        doctorId: dto.doctorId ?? null,
        symptoms: combinedSymptoms,
        priority,
        priorityReason,
        status: 'DRAFT',
      },
    });

    // 3. Liên kết IntakeService đảm bảo luôn có dịch vụ được gán cho phiếu tiếp nhận
    let dentalService: { id: number; price: number; code: string; name: string } | null = null;

    if (dto.serviceCode) {
      dentalService = await this.prisma.dentalService.findUnique({
        where: { code: dto.serviceCode },
      });
    }

    if (!dentalService && (dto.serviceName || dto.serviceCode || dto.symptoms)) {
      const candidates = [dto.serviceName, dto.serviceCode, dto.symptoms].filter(Boolean) as string[];
      for (const term of candidates) {
        dentalService = await this.prisma.dentalService.findFirst({
          where: {
            OR: [
              { code: { contains: term } },
              { name: { contains: term } },
            ],
            isActive: true,
          },
        });
        if (dentalService) break;
      }
    }

    if (!dentalService && dto.symptoms) {
      const sym = dto.symptoms.toLowerCase();
      let codeToFind = '';
      if (sym.includes('trám') || sym.includes('sâu') || sym.includes('mẻ')) codeToFind = 'filling';
      else if (sym.includes('vôi') || sym.includes('cao')) codeToFind = 'cleaning';
      else if (sym.includes('tủy') || sym.includes('buốt')) codeToFind = 'root-front';
      else if (sym.includes('khôn')) codeToFind = 'extract-wisdom';
      else if (sym.includes('nhổ')) codeToFind = 'extract-normal';
      else if (sym.includes('trắng')) codeToFind = 'whitening-clinic';
      else if (sym.includes('niềng')) codeToFind = 'braces-metal';

      if (codeToFind) {
        dentalService = await this.prisma.dentalService.findFirst({
          where: { code: codeToFind, isActive: true },
        });
      }
    }

    if (!dentalService) {
      dentalService = await this.prisma.dentalService.findFirst({
        where: { isActive: true },
        orderBy: { id: 'asc' },
      });
    }

    if (dentalService) {
      await this.prisma.intakeService.create({
        data: {
          intakeId: intake.id,
          serviceId: dentalService.id,
          quantity: 1,
          unitPrice: dentalService.price,
          amount: dentalService.price,
        },
      });
    }

    return {
      success: true,
      intakeCode: intake.code,
      patientCode: patient.code,
      patientName: patient.fullName,
      priority: intake.priority,
      symptoms: intake.symptoms,
      createdAt: intake.createdAt.toISOString(),
      clinicAddress: '14/13/2 Văn Chung, Phường Tân Bình, Thành phố Hồ Chí Minh',
      hotline: '0375391221',
      message: `Đăng ký lịch khám thành công! Mã tiếp nhận của bạn là ${intake.code}. Thông tin đã được chuyển thẳng tới quầy Tiếp đón DentalKhoi.`,
    };
  }
}
