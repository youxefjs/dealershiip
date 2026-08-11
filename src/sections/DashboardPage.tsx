import { useMemo, useState } from 'react'
import { Check, X, Plus, Clock, CalendarCheck, Upload, AlertCircle, LogOut, Lock } from 'lucide-react'
import type { Page } from '@/App'
import type { Session } from '@supabase/supabase-js'
import { Navbar, Footer } from '@/components/Chrome'
import type { Car, Condition } from '@/data/cars'
import { CARS } from '@/data/cars'
import type { Booking } from '@/data/bookings'
import { fmtBookingDate } from '@/data/bookings'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

interface Props {
  go: (p: Page) => void
  saved: Set<string>
  bookings: Booking[]
  setBookingStatus: (id: string, status: Booking['status']) => Promise<{ success: boolean; error?: string }>
  addCar: (car: Car) => Promise<{ success: boolean; error?: string }>
  uploadCarImage: (file: File) => Promise<string | null>
  extraCars: Car[]
  session: Session | null
}

const IMAGE_CHOICES = CARS.map((c) => ({ id: c.id, image: c.image, label: `${c.make} ${c.model}` }))

const fieldCls =
  'w-full rounded-md border border-[#E2E5EA] bg-white px-3 py-2.5 text-sm text-[#0E1420] outline-none transition-colors duration-200 focus:border-[#0E1420]'

export function DashboardPage({
  go,
  saved,
  bookings,
  setBookingStatus,
  addCar,
  uploadCarImage,
  extraCars,
  session,
}: Props) {
  const [adding, setAdding] = useState(false)
  const [justAdded, setJustAdded] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [customImageFile, setCustomImageFile] = useState<File | null>(null)

  // Auth login state
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(false)

  // add-listing form state
  const [f, setF] = useState({
    make: '',
    model: '',
    year: '2024',
    price: '',
    mileage: '',
    seats: '5',
    power: '',
    condition: 'Used' as Condition,
    body: 'Sedan' as Car['body'],
    transmission: 'Automatic' as Car['transmission'],
    fuel: 'Petrol' as Car['fuel'],
    drivetrain: 'AWD' as Car['drivetrain'],
    image: IMAGE_CHOICES[0].image,
    blurb: '',
  })

  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }))

  const formValid =
    f.make.trim() && f.model.trim() && Number(f.price) > 0 && Number(f.year) > 1990

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setCustomImageFile(file)
      // Preview local object URL
      set('image', URL.createObjectURL(file))
    }
  }

  const saveListing = async () => {
    if (!formValid) return
    setErrorMsg(null)
    setUploadingImage(true)

    let finalImageUrl = f.image

    // If custom image file selected, upload to Supabase Storage bucket
    if (customImageFile) {
      const uploadedUrl = await uploadCarImage(customImageFile)
      if (uploadedUrl) {
        finalImageUrl = uploadedUrl
      }
    }

    setUploadingImage(false)

    const car: Car = {
      id: `custom-${Date.now()}`,
      make: f.make.trim(),
      model: f.model.trim(),
      year: Number(f.year),
      price: Number(f.price),
      condition: f.condition,
      body: f.body,
      transmission: f.transmission,
      fuel: f.fuel,
      mileage: Number(f.mileage) || 0,
      seats: Number(f.seats) || 5,
      power: Number(f.power) || 0,
      drivetrain: f.drivetrain,
      image: finalImageUrl,
      blurb: f.blurb.trim() || 'Freshly listed by the showroom. Full dossier follows after inspection.',
    }

    const res = await addCar(car)
    if (!res.success) {
      setErrorMsg(res.error || 'Failed to add listing.')
      return
    }

    setJustAdded(`${car.make} ${car.model}`)
    setAdding(false)
    setCustomImageFile(null)
    setF((p) => ({ ...p, make: '', model: '', price: '', mileage: '', power: '', blurb: '' }))
  }

  const handleActionStatus = async (id: string, status: Booking['status']) => {
    setErrorMsg(null)
    const res = await setBookingStatus(id, status)
    if (!res.success) {
      setErrorMsg(res.error || 'Failed to update booking status.')
    }
  }

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setAuthLoading(true)
    setAuthError(null)

    const { error } = await supabase.auth.signInWithPassword({
      email: authEmail.trim(),
      password: authPassword,
    })

    setAuthLoading(false)
    if (error) {
      setAuthError('Invalid email or password. Please check your credentials and try again.')
    }
  }

  const handleStaffLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
  }

  const pending = bookings.filter((b) => b.status === 'pending')
  const accepted = bookings.filter((b) => b.status === 'accepted')
  const declined = bookings.filter((b) => b.status === 'declined')

  const sorted = useMemo(
    () => [...bookings].sort((a, b) => b.createdAt - a.createdAt),
    [bookings],
  )

  const statusChip = (s: Booking['status']) =>
    s === 'pending'
      ? 'border-[#E4D8B4] bg-[#FCF7E8] text-[#8A6D1A]'
      : s === 'accepted'
        ? 'border-[#B9E4C5] bg-[#EDF9F0] text-[#1D6B3C]'
        : 'border-[#F2C6C2] bg-[#FDF1F0] text-[#B42318]'

  const BookingRow = ({ b }: { b: Booking }) => (
    <div className="card-in flex flex-col gap-4 rounded-xl border border-[#E6E8EC] bg-white p-5 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <p className="text-[15px] font-semibold text-[#0E1420]">{b.name}</p>
          <span className={`micro-label rounded-full border px-2.5 py-1 ${statusChip(b.status)}`}>
            {b.status}
          </span>
        </div>
        <p className="mt-1.5 text-sm text-[#667085]">
          {b.type === 'test-drive' ? 'Test drive' : 'Showroom appointment'} · {b.carLabel}
        </p>
        <p className="tabular mt-1 text-sm font-medium text-[#0E1420]">
          {fmtBookingDate(b.date)} · {b.time}
        </p>
        <p className="mt-1 text-xs text-[#98A2B3]">
          {b.email}
          {b.phone ? ` · ${b.phone}` : ''}
        </p>
      </div>
      {b.status === 'pending' && (
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => handleActionStatus(b.id, 'accepted')}
            className="flex items-center gap-1.5 rounded-md bg-[#0E1420] px-4 py-2.5 text-xs font-medium text-white transition-colors duration-200 hover:bg-[#2B54E5]"
          >
            <Check className="h-3.5 w-3.5" /> Accept
          </button>
          <button
            onClick={() => handleActionStatus(b.id, 'declined')}
            className="flex items-center gap-1.5 rounded-md border border-[#E2E5EA] px-4 py-2.5 text-xs font-medium text-[#667085] transition-colors duration-200 hover:border-[#0E1420] hover:text-[#0E1420]"
          >
            <X className="h-3.5 w-3.5" /> Decline
          </button>
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-[#11151B]">
      <Navbar go={go} variant="shell" savedCount={saved.size} current="dashboard" />

      <main className="px-3 pb-3 md:px-6 md:pb-6">
        <div className="rounded-2xl bg-[#F5F6F8] p-4 md:p-10">
          {/* header */}
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="micro-label text-[#98A2B3]">Showroom</p>
              <h1 className="font-display mt-3 text-4xl font-semibold text-[#0E1420] md:text-5xl">
                Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {session && (
                <button
                  onClick={handleStaffLogout}
                  className="flex items-center gap-2 rounded-md border border-[#E2E5EA] bg-white px-4 py-3 text-xs font-medium text-[#667085] transition-colors duration-200 hover:border-[#0E1420] hover:text-[#0E1420]"
                >
                  <LogOut className="h-3.5 w-3.5" /> Staff Sign Out
                </button>
              )}
              <button
                onClick={() => setAdding((v) => !v)}
                className="flex items-center gap-2 rounded-md bg-[#2B54E5] px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#1F42C4]"
              >
                <Plus className="h-4 w-4" /> Add a listing
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="card-in mt-6 flex items-center justify-between rounded-xl border border-[#F2C6C2] bg-[#FDF1F0] px-5 py-4 text-sm text-[#B42318]">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              <button onClick={() => setErrorMsg(null)} className="text-xs underline">
                Dismiss
              </button>
            </div>
          )}

          {/* Optional Staff Authentication Box if RLS / Auth is enabled and not signed in */}
          {isSupabaseConfigured && !session && (
            <div className="card-in mt-6 rounded-xl border border-[#E2E5EA] bg-white p-6 md:p-8">
              <div className="flex items-center gap-2.5 text-[#0E1420]">
                <Lock className="h-5 w-5 text-[#2B54E5]" />
                <h2 className="font-display text-lg font-semibold">Staff Authentication</h2>
              </div>
              <p className="mt-1 text-sm text-[#667085]">
                Supabase Auth is configured. Sign in to unlock full administrative access for inventory mutations and bookings management.
              </p>

              {authError && (
                <p className="mt-3 text-xs text-[#D92D20]">{authError}</p>
              )}

              <form onSubmit={handleStaffLogin} className="mt-4 flex flex-wrap gap-3">
                <input
                  className={`${fieldCls} max-w-[240px]`}
                  type="email"
                  placeholder="Staff Email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                />
                <input
                  className={`${fieldCls} max-w-[240px]`}
                  type="password"
                  placeholder="Password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  disabled={authLoading}
                  className="rounded-md bg-[#0E1420] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#2B54E5]"
                >
                  {authLoading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            </div>
          )}

          {/* stat chips */}
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { icon: Clock, label: 'Pending requests', value: pending.length },
              { icon: CalendarCheck, label: 'Accepted', value: accepted.length },
              { icon: X, label: 'Declined', value: declined.length },
              { icon: Plus, label: 'Live listings', value: CARS.length + extraCars.length },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-xl border border-[#E6E8EC] bg-white p-5">
                <Icon className="h-4 w-4 text-[#98A2B3]" strokeWidth={1.5} />
                <p className="tabular mt-3 text-2xl font-semibold text-[#0E1420]">{value}</p>
                <p className="micro-label mt-1 text-[#98A2B3]">{label}</p>
              </div>
            ))}
          </div>

          {justAdded && (
            <div className="card-in mt-6 flex items-center justify-between rounded-xl border border-[#B9E4C5] bg-[#EDF9F0] px-5 py-4">
              <p className="text-sm text-[#1D6B3C]">
                <span className="font-semibold">{justAdded}</span> is live in the inventory.
              </p>
              <button
                onClick={() => go({ name: 'inventory' })}
                className="micro-label text-[#1D6B3C] underline underline-offset-4"
              >
                View inventory
              </button>
            </div>
          )}

          {/* add listing form */}
          {adding && (
            <div className="card-in mt-6 rounded-xl border border-[#E6E8EC] bg-white p-6 md:p-8">
              <p className="font-display text-xl font-semibold text-[#0E1420]">New listing</p>
              <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                <input className={fieldCls} placeholder="Make *" value={f.make} onChange={(e) => set('make', e.target.value)} />
                <input className={fieldCls} placeholder="Model *" value={f.model} onChange={(e) => set('model', e.target.value)} />
                <input className={fieldCls} placeholder="Year *" type="number" value={f.year} onChange={(e) => set('year', e.target.value)} />
                <input className={fieldCls} placeholder="Price (USD) *" type="number" value={f.price} onChange={(e) => set('price', e.target.value)} />
                <input className={fieldCls} placeholder="Mileage" type="number" value={f.mileage} onChange={(e) => set('mileage', e.target.value)} />
                <input className={fieldCls} placeholder="Seats" type="number" value={f.seats} onChange={(e) => set('seats', e.target.value)} />
                <input className={fieldCls} placeholder="Power (hp)" type="number" value={f.power} onChange={(e) => set('power', e.target.value)} />
                <select className={fieldCls} value={f.condition} onChange={(e) => set('condition', e.target.value)}>
                  <option>New</option><option>Used</option><option>CPO</option>
                </select>
                <select className={fieldCls} value={f.body} onChange={(e) => set('body', e.target.value)}>
                  {['Sedan', 'Coupe', 'SUV', 'Hatchback', 'Wagon'].map((b) => <option key={b}>{b}</option>)}
                </select>
                <select className={fieldCls} value={f.transmission} onChange={(e) => set('transmission', e.target.value)}>
                  <option>Automatic</option><option>Manual</option>
                </select>
                <select className={fieldCls} value={f.fuel} onChange={(e) => set('fuel', e.target.value)}>
                  <option>Petrol</option><option>Electric</option>
                </select>
                <select className={fieldCls} value={f.drivetrain} onChange={(e) => set('drivetrain', e.target.value)}>
                  <option>FWD</option><option>RWD</option><option>AWD</option>
                </select>
              </div>

              <div className="mt-4">
                <input
                  className={fieldCls}
                  placeholder="Vehicle blurb / description..."
                  value={f.blurb}
                  onChange={(e) => set('blurb', e.target.value)}
                />
              </div>

              {/* Vehicle Image Upload / Preset Selector */}
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <p className="micro-label text-[#98A2B3]">Vehicle Image</p>
                  <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#2B54E5] hover:underline">
                    <Upload className="h-3.5 w-3.5" /> Upload Custom Photo to Supabase Storage
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageFileChange}
                    />
                  </label>
                </div>

                {customImageFile && (
                  <p className="mt-2 text-xs text-[#1D6B3C]">
                    Selected file: <span className="font-medium">{customImageFile.name}</span>
                  </p>
                )}

                <div className="mt-3 grid grid-cols-3 gap-2 md:grid-cols-6">
                  {IMAGE_CHOICES.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setCustomImageFile(null)
                        set('image', c.image)
                      }}
                      title={c.label}
                      className={`overflow-hidden rounded-md border-2 transition-colors duration-200 ${
                        f.image === c.image && !customImageFile
                          ? 'border-[#2B54E5]'
                          : 'border-transparent hover:border-[#C4CAD2]'
                      }`}
                    >
                      <img src={c.image} alt={c.label} className="aspect-[16/10] w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={saveListing}
                  disabled={uploadingImage}
                  className={`rounded-md px-6 py-3 text-sm font-medium transition-colors duration-200 ${
                    formValid && !uploadingImage
                      ? 'bg-[#2B54E5] text-white hover:bg-[#1F42C4]'
                      : 'bg-[#E6E8EC] text-[#98A2B3]'
                  }`}
                >
                  {uploadingImage ? 'Uploading image...' : 'Publish listing'}
                </button>
                <button
                  onClick={() => setAdding(false)}
                  className="rounded-md border border-[#E2E5EA] px-6 py-3 text-sm font-medium text-[#667085] transition-colors duration-200 hover:border-[#0E1420] hover:text-[#0E1420]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* bookings */}
          <div className="mt-10">
            <div className="mb-4 flex items-baseline justify-between">
              <p className="micro-label text-[#98A2B3]">Booking requests</p>
              <p className="text-xs text-[#98A2B3]">
                Accepting a request removes that slot for everyone else.
              </p>
            </div>
            {sorted.length > 0 ? (
              <div className="space-y-3">
                {sorted.map((b) => (
                  <BookingRow key={b.id} b={b} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#D5D8DD] py-20 text-center">
                <p className="font-display text-xl font-semibold text-[#0E1420]">
                  No bookings yet
                </p>
                <p className="mt-2 text-sm text-[#667085]">
                  Requests from the booking form will land here.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer go={go} />
    </div>
  )
}
