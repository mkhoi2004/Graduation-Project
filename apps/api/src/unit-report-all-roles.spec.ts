import { BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { describe, expect, it, vi } from 'vitest';
import { calculateSettlement, calculateTax, isPeriodLocked } from './accounting/accounting-domain.js';
import { AuthService } from './auth/auth.service.js';
import type { PasswordHasher } from './auth/password-hasher.js';
import type { AuthUser, UsersRepository } from './auth/users.repository.js';
import { DoctorQueueService } from './doctor/doctor-queue.service.js';
import { DoctorService } from './doctor/doctor.service.js';
import type { PrismaService } from './infrastructure/database/prisma.service.js';
import {
  calculateAttendanceMetrics,
  calculateHourlyRate,
  calculateOvertimePay,
  calculateSalary,
  calculateServiceIncentive,
  validateForbiddenRoles,
  validateWorkingHoursOrder,
} from './personnel/personnel-domain.js';
import { PersonnelService } from './personnel/personnel.service.js';
import { ReceptionQueueService } from './reception/reception-queue.service.js';
import { allocateStock, calculateReceiptLine } from './warehouse/warehouse-domain.js';
export { UNIT_TEST_CASES_SPEC } from './unit-report-all-roles.meta.js';

function createAuthService(passwordMatches = true) {
  const demoUser: AuthUser = {
    id: 1,
    username: 'doctor',
    fullName: 'Bác sĩ Demo',
    passwordHash: 'stored-hash',
    isActive: true,
    role: { code: 'DOCTOR', name: 'Bác sĩ thực hiện' },
  };
  const usersRepository: UsersRepository = {
    findActiveByUsername: async (username) => (username === demoUser.username ? demoUser : null),
    findById: async (id) => (id === demoUser.id ? demoUser : null),
  };
  const passwordHasher: PasswordHasher = {
    compare: async () => passwordMatches,
    hash: async () => 'unused-hash',
  };
  return new AuthService(usersRepository, passwordHasher, new JwtService({ secret: 'test-secret' }));
}

function createDoctorQueueMock(tickets: any[], currentNumber: number | null) {
  const prisma: any = {
    queueTicket: { findMany: vi.fn().mockResolvedValue(tickets), findFirst: vi.fn().mockResolvedValue(null) },
    roomQueueCounter: { findFirst: vi.fn().mockResolvedValue(currentNumber ? { currentNumber } : null) },
    doctorExamination: { findFirst: vi.fn().mockResolvedValue(null) },
    user: {
      findUnique: vi.fn().mockResolvedValue({
        employee: {
          room: { id: 2, code: 'room-02', name: 'Phòng 02' },
          shiftAssignments: [
            {
              id: 1,
              date: new Date('2026-10-21T00:00:00.000Z'),
              room: { id: 2, code: 'room-02', name: 'Phòng 02' },
              shift: { startTime: '08:00', endTime: '17:00' },
            },
          ],
        },
      }),
    },
    $queryRaw: vi.fn().mockResolvedValue([]),
  };
  return new DoctorQueueService(prisma as PrismaService);
}

describe('DentalKhoi All-Roles Unit Test Suite', () => {
  // 1. ADMIN / AUTH
  it('testAuthLogin_ValidCredentials_ReturnsJwtAndRole', async () => {
    const result = await createAuthService(true).login({ username: 'doctor', password: 'Dental@123' });
    expect(result.accessToken).toEqual(expect.any(String));
    expect(result.user.role).toBe('DOCTOR');
  });

  it('testAuthLogin_InvalidPassword_ThrowsGenericError', async () => {
    await expect(createAuthService(false).login({ username: 'doctor', password: 'wrong-password' })).rejects.toThrow(
      'Tên đăng nhập hoặc mật khẩu không đúng',
    );
  });

  it('testValidateForbiddenRoles_ConflictingPair_ReturnsNotAllowed', () => {
    const res = validateForbiddenRoles(['HR', 'ACCOUNTING_STAFF'], [
      { roleA: 'HR', roleB: 'ACCOUNTING_STAFF', reason: 'Phân tách trách nhiệm lập bảng lương và chi lương' },
    ]);
    expect(res.isAllowed).toBe(false);
    expect(res.violationReason).toContain('HR');
  });

  // 2. HÀNH CHÍNH NHÂN SỰ (HR)
  it('testCalculateOvertimePay_NormalDay_Returns150Percent', () => {
    const hourlyRate = calculateHourlyRate(22_000_000, 26, 8);
    expect(calculateOvertimePay(hourlyRate, 5.12, 'NORMAL')).toBe(812_308);
    expect(calculateOvertimePay(hourlyRate, 0, 'NORMAL')).toBe(0);
  });

  it('testCalculateServiceIncentive_TwoPercent_Returns40000', () => {
    expect(calculateServiceIncentive(2_000_000)).toBe(40_000);
    expect(calculateServiceIncentive(0)).toBe(0);
  });

  it('testCalculateSalary_ValidWithOvertime_ReturnsValidNet', () => {
    const res = calculateSalary({
      baseSalary: 22_000_000,
      standardDays: 26,
      actualDays: 26,
      allowanceAmount: 3_500_000,
      serviceIncentiveAmount: 40_000,
      overtimePay: 812_308,
      insuranceDeduction: 1_760_000,
    });
    expect(res.isValid).toBe(true);
    expect(res.grossSalary).toBe(26_352_308);
    expect(res.netSalary).toBe(24_592_308);

    const invalid = calculateSalary({
      baseSalary: 10_000_000,
      standardDays: 26,
      actualDays: 1,
      advanceDeduction: 5_000_000,
    });
    expect(invalid.isValid).toBe(false);
  });

  // 3. TIẾP NHẬN (RECEPTION)
  it('testReceptionIssueTicket_FirstInRoom_Returns0001', async () => {
    const tx: any = {
      queueTicket: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue({
          id: 11,
          intakeId: 101,
          roomId: 1,
          businessDate: new Date('2026-10-21T00:00:00.000Z'),
          queueNumber: 1,
          status: 'WAITING',
          issuedAt: new Date('2026-10-21T01:00:00.000Z'),
        }),
      },
      roomQueueCounter: {
        create: vi.fn().mockResolvedValue({ id: 7, lastIssuedNumber: 0 }),
        update: vi.fn().mockResolvedValue({ id: 7, lastIssuedNumber: 1 }),
      },
      intakeAuditLog: { create: vi.fn() },
      $queryRaw: vi.fn().mockResolvedValue([]),
    };
    const prisma: any = { $transaction: vi.fn(async (cb: (c: any) => Promise<unknown>) => cb(tx)) };
    const service = new ReceptionQueueService(prisma);
    const result = await service.issueTicket({ intakeId: 101, roomId: 1, businessDate: '2026-10-21' }, 9);
    expect(result).toMatchObject({ queueNumber: 1, displayNumber: '0001', status: 'WAITING' });
  });

  it('testReceptionIssueTicket_ExistingCounter_IncrementsTo0005', async () => {
    const tx: any = {
      queueTicket: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue({
          id: 12,
          intakeId: 102,
          roomId: 1,
          businessDate: new Date('2026-10-21T00:00:00.000Z'),
          queueNumber: 5,
          status: 'WAITING',
          issuedAt: new Date('2026-10-21T01:10:00.000Z'),
        }),
      },
      roomQueueCounter: {
        create: vi.fn(),
        update: vi.fn().mockResolvedValue({ id: 7, lastIssuedNumber: 5 }),
      },
      intakeAuditLog: { create: vi.fn() },
      $queryRaw: vi.fn().mockResolvedValue([{ id: 7, lastIssuedNumber: 4 }]),
    };
    const prisma: any = { $transaction: vi.fn(async (cb: (c: any) => Promise<unknown>) => cb(tx)) };
    const service = new ReceptionQueueService(prisma);
    const result = await service.issueTicket({ intakeId: 102, roomId: 1, businessDate: '2026-10-21' }, 9);
    expect(result).toMatchObject({ queueNumber: 5, displayNumber: '0005', status: 'WAITING' });
  });

  it('testAttendanceMetrics_LateAndOvertime_ComputesExactValues', () => {
    const res = calculateAttendanceMetrics({ checkInTime: '09:20', checkOutTime: '19:30' });
    expect(res.lateMinutes).toBe(20);
    expect(res.overtimeHours).toBe(1.5);
    expect(res.workUnits).toBe(1);
  });

  // 4. BÁC SĨ (DOCTOR)
  const makeTicket = (number: number, priority: 'Thường' | 'Ưu tiên') => ({
    id: number,
    roomId: 2,
    queueNumber: number,
    businessDate: new Date('2026-10-21T00:00:00.000Z'),
    issuedAt: new Date('2026-10-21T01:00:00.000Z'),
    room: { id: 2, code: 'room-02', name: 'Phòng 02' },
    intake: {
      id: number,
      code: `TNK${number}`,
      symptoms: 'Đau răng',
      priority,
      priorityReason: priority === 'Ưu tiên' ? 'Người cao tuổi' : null,
      patient: { code: `MBN${number}`, fullName: `BN ${number}`, dateOfBirth: new Date('1990-01-01'), gender: 'Nam', phone: '0901', note: null },
      services: [],
    },
  });

  it('testDoctorGetQueue_StrictOrder_PreservesSttAndPriorityLabel', async () => {
    const service = createDoctorQueueMock([makeTicket(1, 'Thường'), makeTicket(2, 'Thường'), makeTicket(3, 'Ưu tiên')], 1);
    const result = await service.getQueue(7, new Date('2026-10-21T02:00:00.000Z'));
    expect(result.queue.map((i) => i.queueNumber)).toEqual(['0001', '0002', '0003']);
    expect(result.queue[2]).toMatchObject({ priority: 'Ưu tiên', priorityReason: 'Người cao tuổi' });
  });

  it('testDoctorGetQueue_SummaryCounts_ReturnsAccurateMetrics', async () => {
    const service = createDoctorQueueMock([makeTicket(1, 'Thường'), makeTicket(2, 'Thường'), makeTicket(3, 'Ưu tiên')], 1);
    const result = await service.getQueue(7, new Date('2026-10-21T02:00:00.000Z'));
    expect(result.summary).toMatchObject({ waitingCount: 3, priorityWaitingCount: 1, currentCallingNumber: '0001' });
  });

  it('testDoctorGetQueue_EmptyRoom_ReturnsZeroWaiting', async () => {
    const service = createDoctorQueueMock([], null);
    const result = await service.getQueue(7, new Date('2026-10-21T02:00:00.000Z'));
    expect(result.queue).toEqual([]);
    expect(result.summary.waitingCount).toBe(0);
  });

  // 5. QUẢN LÝ KHO (WAREHOUSE)
  it('testWarehouseReceiptLine_WithVat8_CalculatesExactAmounts', () => {
    expect(
      calculateReceiptLine({ inputQuantity: 2, convertedQuantity: 200, inputUnitPrice: 150_000, vatRate: 8 }),
    ).toEqual({
      conversionFactor: 100,
      convertedQuantity: 200,
      goodsAmount: 300_000,
      vatAmount: 24_000,
      totalAmount: 324_000,
      unitCost: 1500,
    });
  });

  it('testWarehouseAllocateStock_FefoBeforeFifo_AllocatesNearestExpiry', () => {
    const now = new Date('2026-10-18T00:00:00.000Z');
    expect(
      allocateStock(
        [
          { id: 1, quantity: 5, receivedAt: new Date('2026-01-01'), expiryDate: null },
          { id: 2, quantity: 4, receivedAt: new Date('2026-09-01'), expiryDate: new Date('2027-06-01') },
          { id: 3, quantity: 3, receivedAt: new Date('2026-10-01'), expiryDate: new Date('2027-01-01') },
        ],
        6,
        now,
        false,
      ),
    ).toEqual([
      { batchId: 3, quantity: 3 },
      { batchId: 2, quantity: 3 },
    ]);
  });

  it('testWarehouseAllocateStock_ManualBatchValid_AllocatesSelected', () => {
    const now = new Date('2026-10-18T00:00:00.000Z');
    const batches = [
      { id: 10, quantity: 20, receivedAt: new Date('2026-01-01'), expiryDate: new Date('2027-01-01'), batchNo: 'B-10' },
      { id: 20, quantity: 30, receivedAt: new Date('2026-02-01'), expiryDate: new Date('2027-05-01'), batchNo: 'B-20' },
    ];
    expect(allocateStock(batches, 5, now, false, 20)).toEqual([{ batchId: 20, quantity: 5 }]);
  });

  // 6. KẾ TOÁN (ACCOUNTING)
  it('testAccountingCalculateTax_RoundsToNearestVnd_ReturnsExactTotal', () => {
    expect(calculateTax({ preTaxAmount: 333_333, taxRate: 8 })).toEqual({
      preTaxAmount: 333_333,
      taxRate: 8,
      taxAmount: 26_667,
      totalAmount: 360_000,
    });
  });

  it('testAccountingSettlement_PartialAdvance_CreatesReceivable', () => {
    expect(calculateSettlement({ recognizedRevenue: 1_000_000, taxAmount: 80_000, advances: 600_000 })).toEqual({
      grossDue: 1_080_000,
      appliedAdvance: 600_000,
      receivable: 480_000,
      surplusAdvance: 0,
    });
  });

  it('testAccountingSettlement_OverAdvance_RetainsSurplus', () => {
    expect(calculateSettlement({ recognizedRevenue: 300_000, taxAmount: 0, advances: 500_000 })).toEqual({
      grossDue: 300_000,
      appliedAdvance: 300_000,
      receivable: 0,
      surplusAdvance: 200_000,
    });
  });

  // 7. LUỒNG THUẬN - NGƯỢC & NHẢY CÓC BƯỚC (STATE TRANSITIONS)
  it('testStateForward_Payroll_DraftToApprovedToLocked_Succeeds', async () => {
    const prisma: any = {
      payroll: {
        findUnique: vi
          .fn()
          .mockResolvedValueOnce({ id: 1, code: 'BL202611/0001', status: 'DRAFT', createdById: 2 })
          .mockResolvedValueOnce({
            id: 1,
            code: 'BL202611/0001',
            year: 2026,
            month: 11,
            status: 'APPROVED',
            items: [{ id: 10, netSalary: 10_000_000, employee: { id: 5, code: 'NV-0005', fullName: 'NV A', roomId: 1 } }],
          }),
        update: vi
          .fn()
          .mockResolvedValueOnce({ id: 1, status: 'APPROVED' })
          .mockResolvedValueOnce({ id: 1, status: 'LOCKED' }),
      },
      debt: { create: vi.fn().mockResolvedValue({ id: 99 }) },
      payrollItem: { update: vi.fn() },
      auditLog: { create: vi.fn() },
      $transaction: vi.fn(async (cb: (tx: any) => Promise<any>) => cb(prisma)),
    };
    const svc = new PersonnelService(prisma as PrismaService);
    const actor = { sub: 1, username: 'admin', role: 'ADMIN', fullName: 'Admin' } as any;

    const approved = await svc.approvePayroll(1, actor);
    expect(approved.status).toBe('APPROVED');

    const locked = await svc.lockPayroll(1, actor);
    expect(locked.status).toBe('LOCKED');
    expect(prisma.debt.create).toHaveBeenCalledTimes(1);
  });

  it('testStateSkip_Payroll_DraftDirectToLocked_ThrowsBlocked', async () => {
    const prisma: any = {
      payroll: {
        findUnique: vi.fn().mockResolvedValueOnce({ id: 1, code: 'BL202611/0001', status: 'DRAFT', items: [] }),
      },
    };
    const svc = new PersonnelService(prisma as PrismaService);
    const actor = { sub: 1, username: 'admin', role: 'ADMIN', fullName: 'Admin' } as any;

    await expect(svc.lockPayroll(1, actor)).rejects.toThrow('Bảng lương cần được phê duyệt trước khi chốt khóa sổ.');
  });

  it('testStateReverse_Payroll_EditApprovedDemotesToDraftAndLockedBlocks', async () => {
    const prisma: any = {
      payroll: {
        findUnique: vi
          .fn()
          .mockResolvedValueOnce({ id: 1, code: 'BL202611/0001', status: 'APPROVED' })
          .mockResolvedValueOnce({ id: 2, code: 'BL202611/0002', status: 'LOCKED' }),
        update: vi.fn().mockResolvedValue({ id: 1, status: 'DRAFT' }),
      },
      payrollItem: {
        findUnique: vi.fn().mockResolvedValue({
          id: 10,
          payrollId: 1,
          baseSalary: 10_000_000,
          standardDays: 26,
          actualDays: 26,
          allowanceAmount: 0,
          serviceIncentiveAmount: 0,
          otherBonus: 0,
          overtimePay: 0,
          insuranceDeduction: 0,
          advanceDeduction: 0,
          otherDeduction: 0,
        }),
        update: vi.fn(),
        findMany: vi.fn().mockResolvedValue([{ grossSalary: 10_500_000, totalDeductions: 0, netSalary: 10_500_000 }]),
      },
      auditLog: { create: vi.fn() },
      $transaction: vi.fn(async (cb: (tx: any) => Promise<any>) => cb(prisma)),
    };
    const svc = new PersonnelService(prisma as PrismaService);
    const actor = { sub: 2, username: 'hr', role: 'HR', fullName: 'HR' } as any;

    await svc.updatePayrollItem(1, 10, { allowanceAmount: 500_000 }, actor);
    expect(prisma.payroll.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'DRAFT' }) }),
    );

    await expect(svc.updatePayrollItem(2, 10, { allowanceAmount: 500_000 }, actor)).rejects.toThrow(
      'Bảng lương đã chốt/đã chi, không được phép sửa đổi trực tiếp.',
    );
  });

  it('testStateSkip_Doctor_CompleteWithoutStep3Result_ThrowsBlocked', async () => {
    const prisma: any = {
      doctorExamination: {
        findUnique: vi.fn().mockResolvedValue({
          id: 10,
          status: 'IN_PROGRESS',
          result: null,
          intake: { services: [], queueTicket: null },
          supplies: [],
        }),
      },
    };
    const svc = new DoctorService(prisma as PrismaService);
    await expect(svc.completeExamination(10)).rejects.toThrow('Vui lòng nhập đầy đủ');
  });

  it('testStateReverse_Doctor_CompleteAlreadyCompletedExam_ThrowsBlocked', async () => {
    const prisma: any = {
      doctorExamination: {
        findUnique: vi.fn().mockResolvedValue({
          id: 11,
          status: 'COMPLETED',
          result: { summary: 'Xong', treatmentMethod: 'Trám', treatmentOrientation: 'Theo dõi' },
          intake: { services: [], queueTicket: null },
          supplies: [],
        }),
      },
    };
    const svc = new DoctorService(prisma as PrismaService);
    await expect(svc.completeExamination(11)).rejects.toThrow('Ca khám không ở trạng thái Đang khám, không thể hoàn thành.');
  });

  it('testStatePeriodLock_Accounting_BlocksClosedPeriodAllowsOpenPeriod', () => {
    const locks = [{ year: 2026, month: 10 }];
    expect(isPeriodLocked(new Date('2026-10-15T00:00:00.000Z'), locks)).toBe(true);
    expect(isPeriodLocked(new Date('2026-11-05T00:00:00.000Z'), locks)).toBe(false);
  });

  // 8. CÁC TRƯỜNG HỢP LỖI / NGOẠI LỆ (ERROR & NEGATIVE CASES)
  it('testError_AuthLogin_UnknownUser_ThrowsUnauthorized', async () => {
    await expect(createAuthService(true).login({ username: 'unknown_user', password: 'any' })).rejects.toThrow(
      'Tên đăng nhập hoặc mật khẩu không đúng',
    );
  });

  it('testError_PersonnelSalary_NegativeNet_ReturnsInvalid', () => {
    const res = calculateSalary({
      baseSalary: 10_000_000,
      standardDays: 26,
      actualDays: 1,
      advanceDeduction: 5_000_000,
    });
    expect(res.isValid).toBe(false);
    expect(res.errorMessage).toContain('Thực nhận không được âm');
  });

  it('testError_ReceptionIssueTicket_Exceeds9999_ThrowsBadRequest', async () => {
    const tx: any = {
      queueTicket: { findUnique: vi.fn().mockResolvedValue(null), create: vi.fn() },
      roomQueueCounter: { update: vi.fn() },
      $queryRaw: vi.fn().mockResolvedValue([{ id: 7, lastIssuedNumber: 9999 }]),
    };
    const prisma: any = { $transaction: vi.fn(async (cb: (c: any) => Promise<unknown>) => cb(tx)) };
    const service = new ReceptionQueueService(prisma);
    await expect(service.issueTicket({ intakeId: 103, roomId: 1, businessDate: '2026-10-21' })).rejects.toThrow(
      BadRequestException,
    );
    expect(tx.roomQueueCounter.update).not.toHaveBeenCalled();
  });

  it('testError_DoctorCompleteExam_NotFound_ThrowsNotFound', async () => {
    const prisma: any = { doctorExamination: { findUnique: vi.fn().mockResolvedValue(null) } };
    const svc = new DoctorService(prisma as PrismaService);
    await expect(svc.completeExamination(9999)).rejects.toThrow('Không tìm thấy ca khám #9999.');
  });

  it('testError_WarehouseAllocateStock_ExpiredBatch_ThrowsInsufficient', () => {
    expect(() =>
      allocateStock(
        [{ id: 1, quantity: 10, receivedAt: new Date('2026-01-01'), expiryDate: new Date('2026-10-18') }],
        1,
        new Date('2026-10-18T12:00:00.000Z'),
        false,
      ),
    ).toThrow('Không đủ tồn kho khả dụng');
  });

  it('testError_AccountingCalculateTax_InvalidInput_ThrowsError', () => {
    expect(() => calculateTax({ preTaxAmount: -1, taxRate: 0 })).toThrow('Số tiền chưa thuế không hợp lệ');
    expect(() => calculateTax({ preTaxAmount: 100, taxRate: 101 })).toThrow('Thuế suất phải từ 0 đến 100');
  });

  // 9. LỖ HỔNG PHÁT HIỆN TRONG DỰ ÁN (BUG LIST)
  it('testBug_PersonnelSalary_NegativeAllowance_ShouldBeInvalid', () => {
    const res = calculateSalary({
      baseSalary: 22_000_000,
      standardDays: 26,
      actualDays: 26,
      allowanceAmount: -500_000,
    });
    expect(res.isValid).toBe(false);
  });

  it('testBug_WorkingHours_InvalidClock2599_ShouldBeInvalid', () => {
    const res = validateWorkingHoursOrder('08:00', '12:00', '25:99');
    expect(res.isValid).toBe(false);
  });

  it('testBug_WarehouseReceiptLine_NegativeQuantity_ShouldThrow', () => {
    expect(() =>
      calculateReceiptLine({
        inputQuantity: -2,
        convertedQuantity: 200,
        inputUnitPrice: 150_000,
        vatRate: 8,
      }),
    ).toThrow();
  });

  it('testBug_AccountingCalculateTax_ZeroPreTaxWithPositiveTax_ShouldThrow', () => {
    expect(() => calculateTax({ preTaxAmount: 0, taxAmount: 50_000 })).toThrow();
  });
});
