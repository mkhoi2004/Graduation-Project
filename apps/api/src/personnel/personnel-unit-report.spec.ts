import { describe, expect, it } from 'vitest';
import {
  calculateAttendanceMetrics,
  calculateHourlyRate,
  calculateOvertimePay,
  calculateSalary,
  calculateServiceIncentive,
  formatEmployeeCode,
  formatPayrollCode,
  maskSensitiveString,
  minutesToTime,
  validateForbiddenRoles,
  validateWorkingHoursOrder,
} from './personnel-domain';
export { UNIT_TEST_CASES_SPEC, type UnitTestCaseSpec } from './personnel-unit-report.meta';

describe('PersonnelDomain Unit Test Suite', () => {
  it('testFormatEmployeeCode_SingleDigit_ReturnsPaddedCode', () => {
    expect(formatEmployeeCode(2)).toBe('NV-0002');
  });

  it('testFormatPayrollCode_MonthEleven_ReturnsFormattedCode', () => {
    expect(formatPayrollCode(2026, 11, 1)).toBe('BL202611/0001');
  });

  it('testCalculateHourlyRate_StandardMonth_ReturnsExpectedRate', () => {
    expect(Math.round(calculateHourlyRate(22_000_000, 26, 8))).toBe(105_769);
  });

  it('testCalculateOvertimePay_NormalDay_Returns150Percent', () => {
    const hourlyRate = calculateHourlyRate(22_000_000, 26, 8);
    expect(calculateOvertimePay(hourlyRate, 5.12, 'NORMAL')).toBe(812_308);
  });

  it('testCalculateOvertimePay_ZeroHours_ReturnsZero', () => {
    expect(calculateOvertimePay(105_769, 0, 'WEEKEND')).toBe(0);
  });

  it('testCalculateServiceIncentive_DefaultRateTwoPercent_Returns40000', () => {
    expect(calculateServiceIncentive(2_000_000)).toBe(40_000);
  });

  it('testCalculateSalary_ValidFullMonthWithOvertime_ReturnsValidNet', () => {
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
  });

  it('testCalculateSalary_NegativeNetSalary_ReturnsInvalidResult', () => {
    const res = calculateSalary({
      baseSalary: 10_000_000,
      standardDays: 26,
      actualDays: 1,
      advanceDeduction: 5_000_000,
    });
    expect(res.isValid).toBe(false);
    expect(res.errorMessage).toContain('Thực nhận không được âm');
  });

  it('testMaskSensitiveString_LongAccountNumber_MasksPrefix', () => {
    expect(maskSensitiveString('19034567891234', 4)).toBe('******1234');
  });

  it('testValidateForbiddenRoles_ConflictingPair_ReturnsNotAllowed', () => {
    const res = validateForbiddenRoles(['HR', 'ACCOUNTING_STAFF'], [
      {
        roleA: 'HR',
        roleB: 'ACCOUNTING_STAFF',
        reason: 'Phân tách trách nhiệm lập bảng lương và chi lương',
      },
    ]);
    expect(res.isAllowed).toBe(false);
    expect(res.violationReason).toContain('HR');
  });

  it('testValidateWorkingHoursOrder_StartAfterSplit_ReturnsInvalid', () => {
    const res = validateWorkingHoursOrder('13:00', '12:00', '18:00');
    expect(res.isValid).toBe(false);
    expect(res.error).toContain('Giờ vào làm phải trước mốc phân buổi');
  });

  it('testCalculateAttendanceMetrics_LateAndOvertime_ComputesExactValues', () => {
    const res = calculateAttendanceMetrics({
      checkInTime: '09:20',
      checkOutTime: '19:30',
    });
    expect(res.lateMinutes).toBe(20);
    expect(res.overtimeHours).toBe(1.5);
    expect(res.workUnits).toBe(1);
  });

  it('testCalculateAttendanceMetrics_PaidLeave_ReturnsPaidLeaveStatus', () => {
    const res = calculateAttendanceMetrics({
      checkInTime: null,
      isOnLeave: true,
      leaveType: 'PAID_LEAVE',
    });
    expect(res.status).toBe('NGHI_CO_LUONG');
    expect(res.workUnits).toBe(0);
  });

  it('testCalculateAttendanceMetrics_PastDayNoCheckIn_ReturnsAbsent', () => {
    const res = calculateAttendanceMetrics({
      checkInTime: null,
      isPastDay: true,
      isOnLeave: false,
    });
    expect(res.status).toBe('VANG');
    expect(res.workUnits).toBe(0);
  });

  it('testCalculateAttendanceMetrics_MorningOnly_ReturnsHalfUnit', () => {
    const res = calculateAttendanceMetrics({
      checkInTime: '09:00',
      checkOutTime: '12:00',
    });
    expect(res.status).toBe('CHI_SANG');
    expect(res.workUnits).toBe(0.5);
    expect(res.morningPresent).toBe(true);
  });

  it('testMinutesToTime_ValidMinutes_ReturnsFormattedTime', () => {
    expect(minutesToTime(545)).toBe('09:05');
  });

  it('testValidateWorkingHoursOrder_ValidOrder_ReturnsValid', () => {
    expect(validateWorkingHoursOrder('08:00', '12:00', '17:30').isValid).toBe(true);
  });

  it('testValidateWorkingHoursOrder_SplitAfterEnd_ReturnsInvalid', () => {
    const res = validateWorkingHoursOrder('08:00', '18:00', '17:30');
    expect(res.isValid).toBe(false);
    expect(res.error).toContain('Mốc phân buổi phải trước giờ tan làm');
  });

  it('testCalculateAttendanceMetrics_AfternoonOnly_ReturnsHalfUnit', () => {
    const res = calculateAttendanceMetrics({
      checkInTime: '13:00',
      checkOutTime: '18:00',
    });
    expect(res.status).toBe('CHI_CHIEU');
    expect(res.workUnits).toBe(0.5);
    expect(res.afternoonPresent).toBe(true);
  });

  it('testCalculateAttendanceMetrics_MissingCheckoutPastDay_ReturnsMissingCheckout', () => {
    const res = calculateAttendanceMetrics({
      checkInTime: '09:00',
      checkOutTime: null,
      isPastDay: true,
    });
    expect(res.status).toBe('THIEU_CHECK_OUT');
    expect(res.workUnits).toBe(0.5);
  });
});
