import { describe, expect, it } from 'vitest'
import {
  categoryLabel,
  debtTypeLabel,
  formatCurrency,
  formatDate,
} from './features/accounting/accounting-format'
import {
  calculateIntakeTotal,
  createDailyCode,
  dentalServices,
  validateCitizenId,
} from './features/reception/reception-data'
import { getRoleRoute } from './lib/role-routes'

describe('DentalKhoi Frontend Unit Test Suite', () => {
  it('testFrontend_GetRoleRoute_MapsAllRolesAndFallback', () => {
    expect(getRoleRoute('ADMIN')).toBe('/admin')
    expect(getRoleRoute('RECEPTION_STAFF')).toBe('/reception')
    expect(getRoleRoute('DOCTOR')).toBe('/doctor')
    expect(getRoleRoute('WAREHOUSE_MANAGEMENT')).toBe('/warehouse')
    expect(getRoleRoute('ACCOUNTING_STAFF')).toBe('/accounting')
    expect(getRoleRoute('HR')).toBe('/hr')
    expect(getRoleRoute('UNKNOWN')).toBe('/login')
  })

  it('testFrontend_CreateDailyCode_IncrementsSequence', () => {
    const date = new Date(2026, 10, 28)
    const first = createDailyCode('MBN', [], date)
    const second = createDailyCode('MBN', [first], date)
    expect(first).toBe('MBN20262811/0001')
    expect(second).toBe('MBN20262811/0002')
  })

  it('testFrontend_ValidateCitizenId_InvalidLength_ThrowsError', () => {
    expect(() => validateCitizenId('079123')).toThrow()
  })

  it('testFrontend_AccountingFormat_CurrencyAndDate_ReturnsFormatted', () => {
    expect(formatCurrency(1_250_000)).toBe('1.250.000 VNĐ')
    expect(formatDate('2026-11-28T00:00:00')).toBe('28/11/2026')
  })

  it('testFrontend_AccountingLabels_MapsVietnameseLabels', () => {
    expect(debtTypeLabel('PATIENT_RECEIVABLE')).toBe('Bệnh nhân phải thu')
    expect(categoryLabel('SALARY')).toBe('Chi lương nhân viên')
  })

  it('testFrontend_CalculateIntakeTotal_SumsSelectedServices', () => {
    const firstService = dentalServices[0]
    const total = calculateIntakeTotal([{ serviceId: firstService.id, quantity: 2 }])
    expect(total).toBe(firstService.price * 2)
  })
})
