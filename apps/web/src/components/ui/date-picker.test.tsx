import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { DatePicker, isoToDisplayDate, displayDateToIso } from './date-picker'

describe('DatePicker Component & Helpers', () => {
  afterEach(() => {
    cleanup()
  })

  it('converts ISO YYYY-MM-DD to DD/MM/YYYY correctly', () => {
    expect(isoToDisplayDate('2026-11-21')).toBe('21/11/2026')
    expect(isoToDisplayDate('1995-05-09')).toBe('09/05/1995')
    expect(isoToDisplayDate('')).toBe('')
    expect(isoToDisplayDate(null)).toBe('')
  })

  it('converts DD/MM/YYYY to ISO YYYY-MM-DD correctly', () => {
    expect(displayDateToIso('21/11/2026')).toBe('2026-11-21')
    expect(displayDateToIso('09/05/1995')).toBe('1995-05-09')
    expect(displayDateToIso('21-11-2026')).toBe('2026-11-21')
    expect(displayDateToIso('invalid')).toBeNull()
    expect(displayDateToIso('')).toBeNull()
  })

  it('renders input with formatted dd/MM/yyyy text', () => {
    render(<DatePicker value="2026-11-21" />)
    const input = screen.getByRole('textbox') as HTMLInputElement
    expect(input.value).toBe('21/11/2026')
  })

  it('notifies onChange when valid dd/MM/yyyy date is typed', () => {
    const handleChange = vi.fn()
    render(<DatePicker value="" onChange={handleChange} />)
    const input = screen.getByRole('textbox')

    fireEvent.change(input, { target: { value: '25/12/2026' } })
    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({
        target: expect.objectContaining({ value: '2026-12-25' }),
      }),
    )
  })

  it('opens calendar popover when calendar button is clicked', () => {
    const handleChange = vi.fn()
    render(<DatePicker value="2026-11-21" onChange={handleChange} />)

    const calendarBtn = screen.getByTitle(/Chọn ngày trên lịch/i)
    fireEvent.click(calendarBtn)

    // Should see calendar popover with Month and Year selects
    expect(screen.getByText('Tháng 11')).toBeInTheDocument()
    expect(screen.getByText('2026')).toBeInTheDocument()
    expect(screen.getByText(/Hôm nay/i)).toBeInTheDocument()
  })

  it('selects a day from the calendar and triggers onChange with ISO date', () => {
    const handleChange = vi.fn()
    render(<DatePicker value="2026-11-21" onChange={handleChange} />)

    const calendarBtn = screen.getByTitle(/Chọn ngày trên lịch/i)
    fireEvent.click(calendarBtn)

    // Click day 15
    const day15Btn = screen.getByRole('button', { name: '15' })
    fireEvent.click(day15Btn)

    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({
        target: expect.objectContaining({ value: '2026-11-15' }),
      }),
    )

    const input = screen.getByRole('textbox') as HTMLInputElement
    expect(input.value).toBe('15/11/2026')
  })
})
