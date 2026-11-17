import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { CustomerBookingPage } from './customer-booking-page';
import * as portalApi from './customer-portal-api';

describe('CustomerBookingPage (Cổng bệnh nhân & AI Assistant)', () => {
  beforeEach(() => {
    vi.spyOn(portalApi, 'fetchPublicServices').mockResolvedValue([
      { id: 1, code: 'DV01', name: 'Trám răng Composite', category: 'Điều trị', price: 300000, unit: 'Răng' },
      { id: 2, code: 'DV02', name: 'Điều trị tủy', category: 'Điều trị', price: 1200000, unit: 'Răng' },
    ]);

    vi.spyOn(portalApi, 'sendAiChatApi').mockResolvedValue({
      role: 'assistant',
      content: 'Trám răng Composite tại DentalKhoi có giá là 300.000 VNĐ/răng.',
      suggestedService: {
        code: 'DV01',
        name: 'Trám răng Composite',
        price: 300000,
        unit: 'Răng',
      },
      followUpQuestion: 'Bạn có cảm giác đau buốt khi ăn uống không?',
      urgencyLevel: 'Thường',
      source: 'local_knowledge_base',
    });

    vi.spyOn(portalApi, 'submitPublicBookingApi').mockResolvedValue({
      success: true,
      intakeCode: 'TNK20261311/0001',
      patientCode: 'MBN20261311/0001',
      patientName: 'Lê Hoàng Nam',
      priority: 'Thường',
      symptoms: 'Răng sâu mặt nhai',
      clinicAddress: '14/13/2 Văn Chung, Phường Tân Bình, Thành phố Hồ Chí Minh',
      hotline: '0375391221',
      message: 'Đăng ký lịch khám thành công!',
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('hiển thị đầy đủ thông tin phòng khám và giao diện đặt hẹn 2 cột', async () => {
    render(
      <MemoryRouter>
        <CustomerBookingPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Đặt Lịch Khám & Tư Vấn Nha Khoa Trực Tuyến/i)).toBeInTheDocument();
    expect(screen.getByText(/14\/13\/2 Văn Chung, P. Tân Bình, TP.HCM/i)).toBeInTheDocument();
    expect(screen.getAllByText(/0375391221/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Trợ Lý AI DentalKhoi/i)).toBeInTheDocument();
  });

  it('cho phép chat với Trợ lý AI và áp dụng dịch vụ gợi ý vào form đặt lịch', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CustomerBookingPage />
      </MemoryRouter>,
    );

    // Bấm câu hỏi nhanh
    const quickPrompt = screen.getByRole('button', { name: /Trám răng Composite giá bao nhiêu\?/i });
    await user.click(quickPrompt);

    expect(await screen.findByText(/Trám răng Composite tại DentalKhoi có giá là 300.000 VNĐ\/răng/i)).toBeInTheDocument();

    // Bấm nút áp dụng dịch vụ vào form
    const applyBtn = screen.getByRole('button', { name: /👉 Áp dụng vào đơn đặt lịch/i });
    await user.click(applyBtn);

    // Kiểm tra triệu chứng trong form đã được điền
    const symptomsInput = screen.getByPlaceholderText(/Ví dụ: Răng hàm dưới bên trái bị đau buốt/i) as HTMLTextAreaElement;
    expect(symptomsInput.value).toContain('Trám răng Composite');
  });

  it('gửi form đặt lịch thành công và hiển thị mã tiếp nhận TNK', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CustomerBookingPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByPlaceholderText(/Ví dụ: Nguyễn Văn A/i), 'Lê Hoàng Nam');
    await user.type(screen.getByPlaceholderText(/0375xxxxxx/i), '0988776655');
    await user.type(screen.getByPlaceholderText(/Ví dụ: Răng hàm dưới bên trái bị đau buốt/i), 'Răng sâu mặt nhai');

    const submitBtn = screen.getByRole('button', { name: /Xác nhận Đặt Lịch Khám Trực Tuyến/i });
    await user.click(submitBtn);

    expect(await screen.findByText(/Đặt Lịch Khám Thành Công!/i)).toBeInTheDocument();
    expect(screen.getByText('TNK20261311/0001')).toBeInTheDocument();
  });
});
