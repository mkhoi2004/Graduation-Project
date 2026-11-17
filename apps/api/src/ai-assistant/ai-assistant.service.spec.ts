import { describe, expect, it, vi } from 'vitest';
import { AiAssistantService } from './ai-assistant.service.js';

describe('AiAssistantService', () => {
  const mockPrisma = {
    aiConsultationKnowledge: {
      count: vi.fn().mockResolvedValue(1),
      findMany: vi.fn().mockResolvedValue([
        {
          id: 1,
          category: 'Trám răng',
          triggerKeywords: 'tram rang, sau rang, me rang, composite',
          patientQuery: 'Tôi muốn trám răng / Răng tôi bị sâu',
          followUpQuestion: 'Răng của bạn bị sâu ở răng hàm hay răng cửa?',
          recommendedService: 'Trám răng Composite',
          estimatedPrice: '300.000 VNĐ - 500.000 VNĐ / răng',
          clinicalAdvice: 'Trám răng bằng Composite thẩm mỹ trùng màu răng thật.',
          urgencyLevel: 'Thường',
          isActive: true,
        },
        {
          id: 2,
          category: 'Điều trị tủy',
          triggerKeywords: 'dau rang, buot rang, dau giat, uong nuoc da, viem tuy, dau ve dem, nhoi oc',
          patientQuery: 'Răng tôi bị đau buốt nhói buốt óc về đêm',
          followUpQuestion: 'Cơn đau có lan lên thái dương không?',
          recommendedService: 'Điều trị tủy',
          estimatedPrice: '1.000.000 VNĐ - 1.500.000 VNĐ / răng',
          clinicalAdvice: 'Hiện tượng đau buốt giật là dấu hiệu điển hình của viêm tủy cấp.',
          urgencyLevel: 'Ưu tiên',
          isActive: true,
        },
      ]),
      create: vi.fn(),
    },
    dentalService: {
      findMany: vi.fn().mockResolvedValue([
        {
          id: 1,
          code: 'DV01',
          name: 'Trám răng Composite',
          category: 'Điều trị',
          price: 300000,
          unit: 'Răng',
          isActive: true,
        },
        {
          id: 2,
          code: 'DV02',
          name: 'Điều trị tủy',
          category: 'Điều trị',
          price: 1200000,
          unit: 'Răng',
          isActive: true,
        },
      ]),
      findUnique: vi.fn().mockResolvedValue({
        id: 1,
        code: 'DV01',
        name: 'Trám răng Composite',
        price: 300000,
      }),
      findFirst: vi.fn().mockResolvedValue({
        id: 1,
        code: 'DV01',
        name: 'Trám răng Composite',
        price: 300000,
      }),
    },
    patient: {
      findUnique: vi.fn().mockResolvedValue(null),
      findMany: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockImplementation(({ data }) => Promise.resolve({ id: 10, ...data })),
    },
    intake: {
      findMany: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockImplementation(({ data }) => Promise.resolve({ id: 20, createdAt: new Date(), ...data })),
    },
    intakeService: {
      create: vi.fn().mockResolvedValue({ id: 30 }),
    },
  };

  const service = new AiAssistantService(mockPrisma as any);

  it('tư vấn và báo giá chính xác khi người dùng hỏi về trám răng', async () => {
    const result = await service.chatConsultation({
      message: 'Tôi cần trám răng thì giá bao nhiêu tiền?',
    });

    expect(result.reply).toContain('300.000');
    expect(result.suggestedService?.name).toBe('Trám răng Composite');
    expect(result.suggestedService?.price).toBe(300000);
    expect(result.followUpQuestion).toContain('răng hàm hay răng cửa');
    expect(result.urgencyLevel).toBe('Thường');
  });

  it('tự động cảnh báo mức độ Ưu tiên khi phát hiện đau buốt dữ dội hoặc buốt óc', async () => {
    const result = await service.chatConsultation({
      message: 'Răng hàm tôi bị buốt nhói buốt óc, đau dữ dội về đêm không ngủ được',
    });

    expect(result.urgencyLevel).toBe('Ưu tiên');
    expect(result.reply).toContain('viêm tủy');
    expect(result.followUpQuestion).toBeTruthy();
  });

  it('đặt lịch khám trực tuyến thành công, tạo phiếu tiếp nhận TNK đẩy sang quầy lễ tân', async () => {
    const booking = await service.createPublicBooking({
      fullName: 'Trần Văn An',
      phone: '0901234567',
      dateOfBirth: '1992-05-10',
      gender: 'Nam',
      symptoms: 'Răng sâu mặt nhai ê buốt',
      serviceCode: 'DV01',
      serviceName: 'Trám răng Composite',
      priority: 'Thường',
    });

    expect(booking.success).toBe(true);
    expect(booking.intakeCode).toMatch(/^TNK/);
    expect(booking.patientName).toBe('Trần Văn An');
    expect(mockPrisma.intake.create).toHaveBeenCalled();
    expect(mockPrisma.intakeService.create).toHaveBeenCalled();
  });

  it('đồng bộ tri thức huấn luyện và trả về thống kê số lượng', async () => {
    const sync = await service.syncTraining();
    expect(sync.success).toBe(true);
    expect(sync.servicesCount).toBe(2);
    expect(sync.knowledgeCount).toBe(2);
  });
});
