export type BookingType = 'test-drive' | 'visit'
export type BookingStatus = 'pending' | 'accepted' | 'declined'

export interface Booking {
  id: string
  type: BookingType
  carId: string
  carLabel: string
  date: string // yyyy-mm-dd
  time: string
  name: string
  email: string
  phone: string
  status: BookingStatus
  createdAt: number
}

export const TIME_SLOTS = ['09:30', '11:00', '12:30', '14:00', '15:30', '17:00']

export function nextDays(count = 14): { iso: string; label: string; weekday: string }[] {
  const days = []
  const d = new Date()
  // start tomorrow — same-day bookings are handled by phone
  d.setDate(d.getDate() + 1)
  while (days.length < count) {
    // closed Sundays
    if (d.getDay() !== 0) {
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate(),
      ).padStart(2, '0')}`
      days.push({
        iso,
        label: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        weekday: d.toLocaleDateString('en-GB', { weekday: 'short' }),
      })
    }
    d.setDate(d.getDate() + 1)
  }
  return days
}

export function fmtBookingDate(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}
