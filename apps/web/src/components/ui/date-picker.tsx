import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'

export interface DatePickerProps {
  value?: string // ISO format: 'YYYY-MM-DD' or ''
  defaultValue?: string // ISO format: 'YYYY-MM-DD'
  onChange?: (e: { target: { value: string; name?: string } }) => void
  onValueChange?: (val: string) => void
  min?: string // 'YYYY-MM-DD'
  max?: string // 'YYYY-MM-DD'
  placeholder?: string
  disabled?: boolean
  required?: boolean
  name?: string
  id?: string
  className?: string
  'aria-label'?: string
}

export function isoToDisplayDate(isoStr?: string | null): string {
  if (!isoStr) return ''
  const trimmed = isoStr.slice(0, 10).trim()
  const parts = trimmed.split('-')
  if (parts.length === 3 && parts[0].length === 4) {
    const [y, m, d] = parts
    return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`
  }
  return isoStr
}

export function displayDateToIso(displayStr?: string | null): string | null {
  if (!displayStr) return null
  const cleaned = displayStr.trim().replace(/-/g, '/')
  const parts = cleaned.split('/')
  if (parts.length === 3) {
    const d = parseInt(parts[0], 10)
    const m = parseInt(parts[1], 10)
    const y = parseInt(parts[2], 10)
    if (d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= 2100) {
      const testDate = new Date(y, m - 1, d)
      if (testDate.getFullYear() === y && testDate.getMonth() === m - 1 && testDate.getDate() === d) {
        return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      }
    }
  }
  // If already in YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(displayStr.trim())) {
    return displayStr.trim()
  }
  return null
}

const MONTH_NAMES = [
  'Tháng 1',
  'Tháng 2',
  'Tháng 3',
  'Tháng 4',
  'Tháng 5',
  'Tháng 6',
  'Tháng 7',
  'Tháng 8',
  'Tháng 9',
  'Tháng 10',
  'Tháng 11',
  'Tháng 12',
]

const DAY_NAMES = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

export function DatePicker({
  value,
  defaultValue,
  onChange,
  onValueChange,
  min,
  max,
  placeholder = 'dd/mm/yyyy',
  disabled = false,
  required = false,
  name,
  id,
  className = '',
  'aria-label': ariaLabel,
}: DatePickerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [popoverStyle, setPopoverStyle] = useState<React.CSSProperties>({})

  // Uncontrolled state fallback
  const [internalIso, setInternalIso] = useState<string>(() => value ?? defaultValue ?? '')
  const currentIso = value !== undefined ? value : internalIso

  const [displayText, setDisplayText] = useState(() => isoToDisplayDate(currentIso))

  // Determine current viewing month & year for the calendar popover
  const initialDate = currentIso ? new Date(currentIso) : new Date()
  const validInitial = isNaN(initialDate.getTime()) ? new Date() : initialDate
  const [viewYear, setViewYear] = useState(validInitial.getFullYear())
  const [viewMonth, setViewMonth] = useState(validInitial.getMonth()) // 0 - 11

  // Sync external value changes to display text
  useEffect(() => {
    if (value !== undefined) {
      setDisplayText(isoToDisplayDate(value))
      if (value) {
        const d = new Date(value)
        if (!isNaN(d.getTime())) {
          setViewYear(d.getFullYear())
          setViewMonth(d.getMonth())
        }
      }
    }
  }, [value])

  const updatePopoverPosition = useCallback(() => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const popoverWidth = 288
    const estimatedHeight = 350
    const spaceBelow = window.innerHeight - rect.bottom
    const openUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight
    const left = Math.min(Math.max(8, rect.left), Math.max(8, window.innerWidth - popoverWidth - 8))

    if (openUp) {
      setPopoverStyle({
        position: 'fixed',
        left,
        bottom: window.innerHeight - rect.top + 6,
        zIndex: 9999,
      })
    } else {
      setPopoverStyle({
        position: 'fixed',
        left,
        top: rect.bottom + 6,
        zIndex: 9999,
      })
    }
  }, [])

  // Close popup on click outside & reposition on scroll/resize
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      updatePopoverPosition()
      document.addEventListener('mousedown', handleClickOutside)
      window.addEventListener('scroll', updatePopoverPosition, true)
      window.addEventListener('resize', updatePopoverPosition)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('scroll', updatePopoverPosition, true)
      window.removeEventListener('resize', updatePopoverPosition)
    }
  }, [isOpen, updatePopoverPosition])

  const notifyChange = (isoValue: string) => {
    setInternalIso(isoValue)
    if (onChange) {
      onChange({ target: { value: isoValue, name } })
    }
    if (onValueChange) {
      onValueChange(isoValue)
    }
  }

  const handleSelectDate = (year: number, month: number, day: number) => {
    const iso = `${String(year).padStart(4, '0')}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    setDisplayText(isoToDisplayDate(iso))
    notifyChange(iso)
    setIsOpen(false)
  }

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    setDisplayText(raw)

    const parsedIso = displayDateToIso(raw)
    if (parsedIso) {
      notifyChange(parsedIso)
      const d = new Date(parsedIso)
      if (!isNaN(d.getTime())) {
        setViewYear(d.getFullYear())
        setViewMonth(d.getMonth())
      }
    } else if (raw.trim() === '') {
      notifyChange('')
    }
  }

  const handleBlur = () => {
    if (!displayText.trim()) {
      if (value) notifyChange('')
      return
    }
    const parsedIso = displayDateToIso(displayText)
    if (parsedIso) {
      setDisplayText(isoToDisplayDate(parsedIso))
      notifyChange(parsedIso)
    } else {
      // Revert to current prop value if invalid
      setDisplayText(isoToDisplayDate(value))
    }
  }

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((prev) => prev - 1)
    } else {
      setViewMonth((prev) => prev - 1)
    }
  }

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((prev) => prev + 1)
    } else {
      setViewMonth((prev) => prev + 1)
    }
  }

  const handleTodayClick = () => {
    const today = new Date()
    const iso = today.toISOString().slice(0, 10)
    setDisplayText(isoToDisplayDate(iso))
    setViewYear(today.getFullYear())
    setViewMonth(today.getMonth())
    notifyChange(iso)
    setIsOpen(false)
  }

  const handleClear = () => {
    setDisplayText('')
    notifyChange('')
    setIsOpen(false)
  }

  // Generate calendar days
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1)
  const startDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7 // Monday = 0, Sunday = 6
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate()

  const minIso = min ? min.slice(0, 10) : null
  const maxIso = max ? max.slice(0, 10) : null

  const isDateDisabled = (y: number, m: number, d: number) => {
    const iso = `${String(y).padStart(4, '0')}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    if (minIso && iso < minIso) return true
    if (maxIso && iso > maxIso) return true
    return false
  }

  const isDateSelected = (y: number, m: number, d: number) => {
    if (!value) return false
    const iso = `${String(y).padStart(4, '0')}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    return value.slice(0, 10) === iso
  }

  const isToday = (y: number, m: number, d: number) => {
    const now = new Date()
    return now.getFullYear() === y && now.getMonth() === m && now.getDate() === d
  }

  // Year options for dropdown (e.g. 1920 to 2040)
  const yearOptions = []
  const currentYear = new Date().getFullYear()
  const minYear = min ? parseInt(min.slice(0, 4), 10) : 1920
  const maxYear = max ? parseInt(max.slice(0, 4), 10) : currentYear + 20
  for (let y = Math.min(minYear, 1920); y <= Math.max(maxYear, currentYear + 20); y++) {
    yearOptions.push(y)
  }

  return (
    <div ref={containerRef} className="relative inline-block w-full">
      <div className="relative flex items-center">
        {name && <input type="hidden" name={name} value={currentIso} />}
        <input
          id={id}
          type="text"
          value={displayText}
          onChange={handleTextChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          aria-label={ariaLabel}
          className={`${className} pr-9`}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => setIsOpen((prev) => !prev)}
          title="Chọn ngày trên lịch (dd/MM/yyyy)"
          className="absolute right-2.5 p-1 text-slate-400 hover:text-[#5546e8] transition disabled:opacity-40"
        >
          <CalendarIcon className="size-4" />
        </button>
      </div>

      {/* CALENDAR POPOVER (rendered via portal so it never clips inside scroll/modal containers) */}
      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            style={popoverStyle}
            className="w-72 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl shadow-slate-300/60 ring-1 ring-black/5 animate-in fade-in zoom-in-95 duration-100"
          >
          {/* Calendar Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 transition"
              title="Tháng trước"
            >
              <ChevronLeft className="size-4" />
            </button>

            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#5546e8]"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={idx} value={idx}>
                    {name}
                  </option>
                ))}
              </select>

              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#5546e8]"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 transition"
              title="Tháng sau"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-400">
            {DAY_NAMES.map((dn, idx) => (
              <div key={idx} className="py-1">
                {dn}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
            {/* Trailing days from previous month */}
            {Array.from({ length: startDayOfWeek }).map((_, idx) => {
              const day = daysInPrevMonth - startDayOfWeek + idx + 1
              return (
                <div
                  key={`prev-${idx}`}
                  className="py-1.5 text-slate-300 select-none text-[11px]"
                >
                  {day}
                </div>
              )
            })}

            {/* Current month days */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1
              const disabled = isDateDisabled(viewYear, viewMonth, day)
              const selected = isDateSelected(viewYear, viewMonth, day)
              const today = isToday(viewYear, viewMonth, day)

              return (
                <button
                  key={`current-${day}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleSelectDate(viewYear, viewMonth, day)}
                  className={`size-8 rounded-lg text-xs font-semibold transition ${
                    selected
                      ? 'bg-[#5546e8] font-bold text-white shadow-sm shadow-[#5546e8]/40'
                      : today
                      ? 'border border-[#5546e8] text-[#5546e8] hover:bg-indigo-50'
                      : disabled
                      ? 'cursor-not-allowed opacity-25 text-slate-400'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {day}
                </button>
              )
            })}
          </div>

          {/* Footer Controls */}
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
            <button
              type="button"
              onClick={handleTodayClick}
              className="font-bold text-[#5546e8] hover:underline"
            >
              Hôm nay ({isoToDisplayDate(new Date().toISOString().slice(0, 10))})
            </button>
            <div className="flex gap-2">
              {!required && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-slate-400 hover:text-rose-600 transition"
                >
                  Xóa
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="font-semibold text-slate-500 hover:text-slate-800"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>,
          document.body,
        )}
    </div>
  )
}
