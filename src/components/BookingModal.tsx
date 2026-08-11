import { useEffect, useMemo, useRef, useState } from 'react'
import { X, Check, CalendarDays, AlertCircle } from 'lucide-react'
import type { Car } from '@/data/cars'
import {
  TIME_SLOTS,
  nextDays,
  fmtBookingDate,
  type Booking,
  type BookingType,
} from '@/data/bookings'

interface Props {
  open: boolean
  cars: Car[]
  bookings: Booking[]
  initialType?: BookingType
  initialCarId?: string
  onClose: () => void
  onSubmit: (
    b: Omit<Booking, 'id' | 'status' | 'createdAt'>,
  ) => Promise<{ success: boolean; error?: string }> | void
}

const inputCls =
  'w-full rounded-md border border-[#E2E5EA] bg-white px-3.5 py-3 text-sm text-[#0E1420] outline-none transition-colors duration-200 placeholder:text-[#98A2B3] focus:border-[#0E1420]'

export function BookingModal({
  open,
  cars,
  bookings,
  initialType = 'test-drive',
  initialCarId,
  onClose,
  onSubmit,
}: Props) {
  const [type, setType] = useState<BookingType>(initialType)
  const [carId, setCarId] = useState(initialCarId ?? cars[0]?.id ?? '')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [tried, setTried] = useState(false)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [slotError, setSlotError] = useState<string | null>(null)
  const days = useMemo(() => nextDays(14), [])
  const nameRef = useRef<HTMLInputElement>(null)

  // reset whenever the modal is (re)opened
  useEffect(() => {
    if (open) {
      setType(initialType)
      setCarId(initialCarId ?? cars[0]?.id ?? '')
      setDate('')
      setTime('')
      setTried(false)
      setDone(false)
      setSubmitting(false)
      setSlotError(null)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open, initialType, initialCarId, cars])

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    if (open) window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open, onClose])

  // slots taken by ACCEPTED bookings don't show up for the next visitor
  const taken = useMemo(
    () =>
      new Set(
        bookings
          .filter((b) => b.status === 'accepted')
          .map((b) => `${b.date}|${b.time}`),
      ),
    [bookings],
  )
  const freeSlots = date ? TIME_SLOTS.filter((t) => !taken.has(`${date}|${t}`)) : TIME_SLOTS

  useEffect(() => {
    if (time && date && taken.has(`${date}|${time}`)) {
      setTime('')
    }
  }, [date, time, taken])

  const nameOk = name.trim().length >= 2
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  const phoneClean = phone.replace(/\D/g, '')
  const phoneOk = !phone.trim() || phoneClean.length >= 7
  const valid = nameOk && emailOk && phoneOk && carId && date && time

  const submit = async () => {
    setTried(true)
    setSlotError(null)
    if (!valid || submitting) return

    setSubmitting(true)
    const car = cars.find((c) => c.id === carId)
    const result = await onSubmit({
      type,
      carId,
      carLabel: car ? `${car.make} ${car.model}` : 'Any vehicle',
      date,
      time,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
    })

    setSubmitting(false)

    if (result && !result.success) {
      setSlotError(result.error || 'That slot was just taken — pick another time.')
      return
    }

    setDone(true)
  }

  if (!open) return null

  const errCls = (bad: boolean) =>
    tried && bad ? 'border-[#D92D20] bg-[#FDF1F0] focus:border-[#D92D20]' : ''

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-[#0E1420]/60 backdrop-blur-[2px]" onClick={onClose} />

      <div className="card-in relative max-h-[92svh] w-full max-w-[560px] overflow-y-auto rounded-t-2xl bg-white sm:rounded-2xl">
        <div className="flex items-start justify-between p-6 pb-0 md:p-8 md:pb-0">
          <div>
            <p className="micro-label text-[#98A2B3]">Autonums — Bookings</p>
            <h2 className="font-display mt-2 text-2xl font-semibold text-[#0E1420]">
              {done ? 'You\u2019re booked in' : 'Book your visit'}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E5EA] transition-colors duration-200 hover:border-[#0E1420]"
          >
            <X className="h-4 w-4 text-[#0E1420]" />
          </button>
        </div>

        {done ? (
          <div className="p-6 md:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2B54E5]">
              <Check className="h-5 w-5 text-white" strokeWidth={2.5} />
            </div>
            <div className="mt-6 space-y-2.5">
              {(
                [
                  ['What', type === 'test-drive' ? 'Test drive' : 'Showroom appointment'],
                  ['Car', cars.find((c) => c.id === carId) ? `${cars.find((c) => c.id === carId)!.make} ${cars.find((c) => c.id === carId)!.model}` : '—'],
                  ['When', `${fmtBookingDate(date)} · ${time}`],
                  ['For', name.trim()],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-[#EEF0F3] pb-2.5 text-sm">
                  <span className="text-[#667085]">{k}</span>
                  <span className="font-medium text-[#0E1420]">{v}</span>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm leading-relaxed text-[#667085]">
              We&apos;ll confirm by email shortly. Your slot is held as pending until the
              showroom accepts it.
            </p>
            <button
              onClick={onClose}
              className="mt-6 w-full rounded-md bg-[#0E1420] py-3.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#2B54E5]"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="p-6 md:p-8">
            {slotError && (
              <div className="mb-6 flex items-start gap-3 rounded-lg border border-[#F2C6C2] bg-[#FDF1F0] p-4 text-sm text-[#B42318]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Slot unavailable</p>
                  <p className="mt-0.5 text-xs text-[#B42318]">{slotError}</p>
                </div>
              </div>
            )}

            {/* 1 — what */}
            <p className="micro-label mb-3 text-[#98A2B3]">1 · What brings you in</p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['test-drive', 'Test drive'],
                  ['visit', 'Showroom appointment'],
                ] as [BookingType, string][]
              ).map(([v, label]) => (
                <button
                  key={v}
                  onClick={() => setType(v)}
                  className={`rounded-md border py-3 text-sm font-medium transition-colors duration-200 ${
                    type === v
                      ? 'border-[#0E1420] bg-[#0E1420] text-white'
                      : 'border-[#E2E5EA] text-[#667085] hover:border-[#0E1420] hover:text-[#0E1420]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* 2 — which car */}
            <p className="micro-label mb-3 mt-7 text-[#98A2B3]">2 · The car</p>
            <select className={inputCls} value={carId} onChange={(e) => setCarId(e.target.value)}>
              {cars.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.make} {c.model} · {c.year}
                </option>
              ))}
            </select>

            {/* 3 — when */}
            <p className="micro-label mb-3 mt-7 text-[#98A2B3]">3 · Pick a day</p>
            <div className="thin-scroll flex gap-2 overflow-x-auto pb-1">
              {days.map((d) => (
                <button
                  key={d.iso}
                  onClick={() => {
                    setDate(d.iso)
                    setSlotError(null)
                  }}
                  className={`shrink-0 rounded-md border px-3.5 py-2.5 text-center transition-colors duration-200 ${
                    date === d.iso
                      ? 'border-[#0E1420] bg-[#0E1420] text-white'
                      : 'border-[#E2E5EA] text-[#0E1420] hover:border-[#0E1420]'
                  }`}
                >
                  <span className="micro-label block opacity-60">{d.weekday}</span>
                  <span className="mt-0.5 block text-sm font-medium">{d.label}</span>
                </button>
              ))}
            </div>
            {tried && !date && (
              <p className="mt-2 text-xs text-[#D92D20]">Please choose a day to view available appointment slots.</p>
            )}

            {date && (
              <div className="card-in">
                <p className="micro-label mb-3 mt-6 text-[#98A2B3]">4 · Pick a time</p>
                {freeSlots.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2">
                    {freeSlots.map((t) => (
                      <button
                        key={t}
                        onClick={() => {
                          setTime(t)
                          setSlotError(null)
                        }}
                        className={`tabular rounded-md border py-2.5 text-sm transition-colors duration-200 ${
                          time === t
                            ? 'border-[#0E1420] bg-[#0E1420] text-white'
                            : 'border-[#E2E5EA] text-[#0E1420] hover:border-[#0E1420]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="flex items-center gap-2 text-sm text-[#667085]">
                    <CalendarDays className="h-4 w-4" /> Fully booked — try another day.
                  </p>
                )}
                {tried && !time && freeSlots.length > 0 && (
                  <p className="mt-2 text-xs text-[#D92D20]">Please select a time slot for your visit.</p>
                )}
              </div>
            )}

            {/* 5 — who */}
            <p className="micro-label mb-3 mt-7 text-[#98A2B3]">
              {date ? '5' : '4'} · Your details
            </p>
            <div className="space-y-3">
              <div>
                <input
                  ref={nameRef}
                  className={`${inputCls} ${errCls(!nameOk)}`}
                  placeholder="Full name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
                {tried && !nameOk && (
                  <p className="mt-1.5 text-xs text-[#D92D20]">Please enter your full name (at least 2 characters).</p>
                )}
              </div>

              <div>
                <input
                  className={`${inputCls} ${errCls(!emailOk)}`}
                  placeholder="Email *"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
                {tried && !emailOk && (
                  <p className="mt-1.5 text-xs text-[#D92D20]">Please enter a valid email address (e.g. name@domain.com).</p>
                )}
              </div>

              <div>
                <input
                  className={`${inputCls} ${errCls(!phoneOk)}`}
                  placeholder="Phone (optional)"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                />
                {tried && !phoneOk && (
                  <p className="mt-1.5 text-xs text-[#D92D20]">Phone number must be at least 7 digits if provided.</p>
                )}
              </div>
            </div>

            <button
              onClick={submit}
              disabled={submitting}
              className={`mt-7 w-full rounded-md py-3.5 text-sm font-medium transition-colors duration-200 ${
                valid && !submitting
                  ? 'bg-[#2B54E5] text-white hover:bg-[#1F42C4]'
                  : 'cursor-pointer bg-[#E6E8EC] text-[#667085]'
              }`}
            >
              {submitting
                ? 'Submitting...'
                : `Request ${type === 'test-drive' ? 'test drive' : 'appointment'}`}
            </button>
            <p className="micro-label mt-4 text-center text-[#98A2B3]">
              No payment · Free cancellation up to 24h before
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
