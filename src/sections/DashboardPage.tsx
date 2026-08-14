import { useMemo, useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Reorder } from 'framer-motion'
import { Star, X, Plus, Clock, CalendarCheck, Upload, AlertCircle, LogOut, Lock, Mail, Eye, EyeOff, Pen, Trash2 } from 'lucide-react'
import type { Page } from '@/App'
import type { Session } from '@supabase/supabase-js'
import type { UserRole } from '@/hooks/useSupabaseData'
import { Navbar, Footer } from '@/components/Chrome'
import type { Car, Condition } from '@/data/cars'
import { CARS } from '@/data/cars'
import type { Booking } from '@/data/bookings'
import { fmtBookingDate, nextDays } from '@/data/bookings'
import { supabase } from '@/lib/supabase'
import { sanitizeInput, logSecurityEvent, isSafeImageUrl } from '@/lib/security'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

interface Props {
  go: (p: Page) => void
  saved: Set<string>
  bookings: Booking[]
  setBookingStatus: (id: string, status: Booking['status']) => Promise<{ success: boolean; error?: string }>
  addCar: (car: Car) => Promise<{ success: boolean; error?: string }>
  updateCar: (id: string, updates: Partial<Car>) => Promise<{ success: boolean; error?: string }>
  deleteCar: (id: string) => Promise<{ success: boolean; error?: string }>
  uploadCarImage: (file: File) => Promise<string | null>
  cars: Car[]
  session: Session | null
  staffList: UserRole[]
  fetchStaffList: () => Promise<void>
  updateStaffPermissions: (id: string, updates: Partial<UserRole>) => Promise<{ success: boolean; error?: string }>
  updateCarOrders: (orders: { id: string; sort_order: number }[]) => Promise<void>
  isRecovery: boolean
  setIsRecovery: (v: boolean) => void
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
  updateCar,
  deleteCar,
  uploadCarImage,
  cars,
  session,
  staffList,
  fetchStaffList,
  updateStaffPermissions,
  updateCarOrders,
  isRecovery,
  setIsRecovery,
}: Props) {
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'calendar' | 'inventory'>('overview')
  const [adding, setAdding] = useState(false)
  const [editingCarId, setEditingCarId] = useState<string | null>(null)
  const [justAdded, setJustAdded] = useState<string>('')
  const [isReordering, setIsReordering] = useState(false)
  const [reorderedCars, setReorderedCars] = useState<Car[]>([])
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [customImageFile, setCustomImageFile] = useState<File | null>(null)
  const [imageUrl, setImageUrl] = useState('')
  const [presetDialogOpen, setPresetDialogOpen] = useState(false)

  // Auth login state
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)

  const [newPassword, setNewPassword] = useState('')
  const [updateLoading, setUpdateLoading] = useState(false)

  const [emailPopupBookingId, setEmailPopupBookingId] = useState<string | null>(null)
  const [dontShowEmailPopup, setDontShowEmailPopup] = useState(false)
  const [tempDontShow, setTempDontShow] = useState(false)

  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null)
  const calendarDays = useMemo(() => nextDays(30), [])

  // Rate limiting state
  const [failedAttempts, setFailedAttempts] = useState(0)
  const [cooldownRemaining, setCooldownRemaining] = useState(0)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dontShowEmailPopup')
      if (saved === 'true') {
        setDontShowEmailPopup(true)
        setTempDontShow(true)
      }

      // Initialize rate limiting from localStorage
      const attempts = parseInt(localStorage.getItem('admin_failed_attempts') || '0', 10)
      const lockUntil = parseInt(localStorage.getItem('admin_lock_until') || '0', 10)
      
      setFailedAttempts(attempts)
      
      if (lockUntil > Date.now()) {
        setCooldownRemaining(Math.ceil((lockUntil - Date.now()) / 1000))
      }
    }
  }, [])

  // Cooldown timer tick
  useEffect(() => {
    if (cooldownRemaining > 0) {
      const timer = setTimeout(() => setCooldownRemaining((prev) => prev - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [cooldownRemaining])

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
    f.make.trim() && f.model.trim() && Number(f.price) > 0 && Number(f.year) > 1990 && Number(f.power) > 0 && Number(f.seats) > 0

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setCustomImageFile(file)
      setImageUrl('')
      set('image', URL.createObjectURL(file))
    }
  }

  const handleImageUrlChange = (url: string) => {
    setCustomImageFile(null)
    if (!isSafeImageUrl(url)) {
      logSecurityEvent('unsafe_image_url_blocked', { url: sanitizeInput(url) })
      setImageUrl(url)
      set('image', IMAGE_CHOICES[0].image)
      return
    }
    setImageUrl(url)
    if (url.trim()) {
      set('image', url.trim())
    } else {
      set('image', IMAGE_CHOICES[0].image)
    }
  }

  const clearCustomImage = () => {
    setCustomImageFile(null)
    setImageUrl('')
    set('image', IMAGE_CHOICES[0].image)
  }

  const selectPreset = (image: string) => {
    setCustomImageFile(null)
    setImageUrl('')
    set('image', image)
    setPresetDialogOpen(false)
  }

  const saveListing = async () => {
    if (!formValid) return


    setErrorMsg(null)
    setUploadingImage(true)

    let finalImageUrl = f.image

    // If custom image file selected, upload to Cloudinary first
    if (customImageFile) {
      const uploadedUrl = await uploadCarImage(customImageFile)
      setUploadingImage(false)
      if (!uploadedUrl) {
        setErrorMsg('Image upload failed. Please try again or paste an image URL instead.')
        return
      }
      finalImageUrl = uploadedUrl
    } else if (imageUrl.trim()) {
      // External URL is stored directly in Supabase
      if (!isSafeImageUrl(imageUrl)) {
        setUploadingImage(false)
        setErrorMsg('The provided image URL is not allowed.')
        return
      }
      finalImageUrl = imageUrl.trim()
      setUploadingImage(false)
    } else {
      setUploadingImage(false)
    }

    const car: Car = {
      id: editingCarId || crypto.randomUUID(),
      make: sanitizeInput(f.make),
      model: sanitizeInput(f.model),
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
      blurb: sanitizeInput(f.blurb) || 'Freshly listed by the showroom. Full dossier follows after inspection.',
      status: editingCarId ? allCars.find(c => c.id === editingCarId)?.status || 'available' : 'available',
      featured: editingCarId ? allCars.find(c => c.id === editingCarId)?.featured || false : false,
    }

    const res = editingCarId ? await updateCar(editingCarId, car) : await addCar(car)
    if (!res.success) {
      setErrorMsg(res.error || 'Failed to save listing.')
      return
    }

    setJustAdded(editingCarId ? '' : `${car.make} ${car.model}`)
    setAdding(false)
    setEditingCarId(null)
    setCustomImageFile(null)
    setImageUrl('')
    setF((p) => ({ ...p, make: '', model: '', price: '', mileage: '', power: '', blurb: '', image: IMAGE_CHOICES[0].image }))
  }

  const handleActionStatus = async (id: string, status: Booking['status']) => {
    setErrorMsg(null)
    const res = await setBookingStatus(id, status)
    if (!res.success) {
      setErrorMsg(res.error || 'Failed to update booking status.')
    }
  }

  const handleAcceptClick = (id: string) => {
    if (dontShowEmailPopup) {
      handleActionStatus(id, 'accepted')
    } else {
      setEmailPopupBookingId(id)
      setTempDontShow(dontShowEmailPopup)
    }
  }

  const confirmAccept = (sendEmail: boolean) => {
    if (emailPopupBookingId) {
      handleActionStatus(emailPopupBookingId, 'accepted')
      if (sendEmail) {
        toast.success('Email sent to customer.')
      }
    }
    if (tempDontShow) {
      localStorage.setItem('dontShowEmailPopup', 'true')
      setDontShowEmailPopup(true)
    } else {
      localStorage.setItem('dontShowEmailPopup', 'false')
      setDontShowEmailPopup(false)
    }
    setEmailPopupBookingId(null)
  }

  const handleGoogleLogin = async () => {
    if (!supabase) {
      setAuthError('Supabase is not configured.')
      return
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/dashboard',
      },
    })
    if (error) {
      setAuthError(error.message)
    }
  }

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!supabase) {
      setAuthError('Supabase is not configured.')
      return
    }

    if (failedAttempts >= 10) {
      setAuthError('Device permanently banned due to excessive failed attempts.')
      return
    }

    if (cooldownRemaining > 0) {
      setAuthError(`Too many attempts. Please wait ${cooldownRemaining} seconds.`)
      return
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password: authPassword,
    })

    if (!error) {
      setAuthError(null)
      setFailedAttempts(0)
      localStorage.removeItem('admin_failed_attempts')
      localStorage.removeItem('admin_lock_until')
    } else {
      const newAttempts = failedAttempts + 1
      setFailedAttempts(newAttempts)
      localStorage.setItem('admin_failed_attempts', newAttempts.toString())
      
      let lockMs = 0
      if (newAttempts >= 10) {
        lockMs = 9999999999999 // Permanent ban
        setAuthError('Device permanently banned due to excessive failed attempts.')
      } else if (newAttempts >= 4) {
        lockMs = 60 * 1000 // 1 minute
      } else if (newAttempts >= 3) {
        lockMs = 30 * 1000 // 30 seconds
      } else if (newAttempts >= 2) {
        lockMs = 10 * 1000 // 10 seconds
      }

      if (lockMs > 0) {
        const lockUntil = Date.now() + lockMs
        localStorage.setItem('admin_lock_until', lockUntil.toString())
        setCooldownRemaining(Math.ceil(lockMs / 1000))
        if (newAttempts < 10) {
          setAuthError(`Access denied. Too many attempts. Please wait ${Math.ceil(lockMs / 1000)} seconds.`)
        }
      } else {
        setAuthError(error.message || 'Access denied: Unauthorized email or password.')
      }
    }
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setUpdateLoading(true)
    setErrorMsg(null)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    setUpdateLoading(false)
    if (error) {
      setErrorMsg(error.message)
      return
    }
    toast.success('Password updated successfully', { description: 'You can now use your new password.' })
    setIsRecovery(false)
    setNewPassword('')
  }

  const handleStaffLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
  }

  const pending = bookings.filter((b) => b.status === 'pending')
  const accepted = bookings.filter((b) => b.status === 'accepted')
  const declined = bookings.filter((b) => b.status === 'declined')

  const [dashboardSort, setDashboardSort] = useState<'public' | 'price-asc' | 'price-desc' | 'make' | 'custom'>('public')

  const allCars = cars
  const visibleCars = allCars.filter((c) => c.status !== 'reserved' && c.status !== 'sold')
  
  // Apply local dashboard sort
  const dashboardSortedCars = useMemo(() => {
    let sorted = [...visibleCars]
    if (dashboardSort === 'price-asc') sorted.sort((a, b) => a.price - b.price)
    else if (dashboardSort === 'price-desc') sorted.sort((a, b) => b.price - a.price)
    else if (dashboardSort === 'make') sorted.sort((a, b) => a.make.localeCompare(b.make))
    else if (dashboardSort === 'custom' && reorderedCars.length > 0) {
      // ReorderedCars holds the custom drag-and-drop state
      sorted = [...reorderedCars].filter(c => c.status !== 'reserved' && c.status !== 'sold')
    }
    return sorted
  }, [visibleCars, dashboardSort, reorderedCars])

  const hiddenCars = allCars.filter((c) => c.status === 'reserved')
  const availableCars = allCars.filter((c) => c.status !== 'sold')
  const totalValue = availableCars.reduce((sum, c) => sum + c.price, 0)
  const expectedRevenue = allCars
    .filter(c => c.status !== 'sold' && accepted.some(b => b.carId === c.id))
    .reduce((sum, c) => sum + c.price, 0)
  const soldRevenue = allCars.filter(c => c.status === 'sold').reduce((sum, c) => sum + c.price, 0)

  const sorted = useMemo(
    () => [...bookings].sort((a, b) => {
      const wA = a.status === 'pending' ? 3 : a.status === 'accepted' ? 2 : 1;
      const wB = b.status === 'pending' ? 3 : b.status === 'accepted' ? 2 : 1;
      if (wA !== wB) return wB - wA;
      return b.createdAt - a.createdAt;
    }),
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
      <div className="flex shrink-0 items-center gap-3">
        {b.status === 'pending' ? (
          <>
            <button
              onClick={() => handleAcceptClick(b.id)}
              className="text-xs font-medium bg-[#1D6B3C] text-white px-4 py-2 rounded-md hover:bg-[#144f2b] transition-colors"
            >
              Accept
            </button>
            <button
              onClick={() => handleActionStatus(b.id, 'declined')}
              className="text-xs font-medium bg-[#FDF1F0] text-[#B42318] border border-[#F2C6C2] px-4 py-2 rounded-md hover:bg-[#FCE1DE] transition-colors"
            >
              Decline
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => handleActionStatus(b.id, 'pending')}
              className="text-[10px] uppercase font-bold tracking-wider text-[#98A2B3] hover:text-[#0E1420] transition-colors"
            >
              Undo
            </button>

        {b.status === 'accepted' && (
          <a
            href={`mailto:${b.email}?subject=${encodeURIComponent(`Autonums Booking Confirmed - ${b.carLabel}`)}&body=${encodeURIComponent(`Hi ${b.name},\n\nYour booking for ${fmtBookingDate(b.date)} at ${b.time} has been accepted.\n\nWe look forward to seeing you at the showroom!\n\nBest regards,\nThe Autonums Team`)}`}
            className="flex items-center gap-1.5 rounded-md border border-[#E2E5EA] px-3 py-1.5 text-xs font-medium text-[#667085] transition-colors duration-200 hover:border-[#0E1420] hover:text-[#0E1420]"
          >
            <Mail className="h-3.5 w-3.5" /> Send Email
          </a>
        )}
        </>
        )}
      </div>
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
            </div>
          </div>

          {!session ? (
            <div className="mt-12 max-w-md mx-auto">
              <div className="card-in rounded-xl border border-[#E2E5EA] bg-white p-6 md:p-8">
                <div className="flex items-center gap-2.5 text-[#0E1420]">
                  <Lock className="h-5 w-5 text-[#2B54E5]" />
                  <h2 className="font-display text-lg font-semibold">Staff Authentication</h2>
                </div>
                <p className="mt-1 text-sm text-[#667085]">
                  Sign in to access the showroom dashboard.
                </p>

                {authError && (
                  <p className="mt-3 text-xs text-[#D92D20]">{authError}</p>
                )}

                <form 
                  onSubmit={handleAdminLogin} 
                  className="mt-4 flex flex-col gap-3"
                >
                  <input
                    className={fieldCls}
                    type="email"
                    placeholder="Staff Email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    required
                    disabled={cooldownRemaining > 0 || failedAttempts >= 10}
                  />
                  <input
                    className={fieldCls}
                    type="password"
                    placeholder="Password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    required
                    disabled={cooldownRemaining > 0 || failedAttempts >= 10}
                  />
                  <button
                    type="submit"
                    disabled={cooldownRemaining > 0 || failedAttempts >= 10}
                    className="rounded-md bg-[#0E1420] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#2B54E5] disabled:bg-[#0E1420]/50 disabled:cursor-not-allowed"
                  >
                    {cooldownRemaining > 0 ? `Wait ${cooldownRemaining}s` : failedAttempts >= 10 ? 'Banned' : 'Sign In'}
                  </button>
                </form>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#E2E5EA]"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-white px-2 text-[#98A2B3]">Or continue with</span>
                  </div>
                </div>

                <button
                  onClick={handleGoogleLogin}
                  className="flex w-full items-center justify-center gap-3 rounded-md border border-[#E2E5EA] bg-white px-5 py-2.5 text-sm font-medium text-[#0E1420] transition-colors duration-200 hover:bg-[#F9FAFB]"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Sign in with Google
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Tab Navigation */}
              <div className="mt-8 flex gap-6 border-b border-[#E6E8EC] overflow-x-auto thin-scroll">
            {['overview', 'bookings', 'calendar', 'inventory'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`pb-3 text-sm font-medium transition-colors duration-200 capitalize whitespace-nowrap ${
                  activeTab === tab
                    ? 'border-b-2 border-[#0E1420] text-[#0E1420]'
                    : 'text-[#667085] hover:text-[#0E1420]'
                }`}
              >
                {tab === 'bookings' ? 'Bookings & Requests' : tab}
              </button>
            ))}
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

          {isRecovery && (
            <div className="card-in mt-6 rounded-xl border border-[#E2E5EA] bg-white p-6 md:p-8">
              <h2 className="font-display text-lg font-semibold text-[#0E1420]">Set New Password</h2>
              <p className="mt-1 text-sm text-[#667085]">Please enter your new password below.</p>
              <form onSubmit={handleUpdatePassword} className="mt-4 flex flex-wrap items-end gap-3">
                <input
                  className={`${fieldCls} max-w-[240px]`}
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  disabled={updateLoading}
                  className="rounded-md bg-[#2B54E5] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#1F42C4]"
                >
                  {updateLoading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'overview' && (
            <>
          {/* Staff Management (Admin only) */}
          <div className="mt-8 rounded-xl border border-[#E6E8EC] bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#0E1420]">Staff Permissions & Roles</h2>
                <p className="text-sm text-[#667085]">Manage access for the dashboard (youcefkamel229 is the Super Admin).</p>
              </div>
              <button onClick={fetchStaffList} className="text-xs text-[#2B54E5] underline">Refresh List</button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm text-[#667085]">
                <thead className="bg-[#F9FAFB] text-xs font-medium uppercase text-[#667085]">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-md">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Can Add Listings</th>
                    <th className="px-4 py-3 rounded-tr-md">Can Manage Bookings</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[#E6E8EC]">
                    <td className="px-4 py-3 text-[#0E1420] font-medium">youcefkamel229@gmail.com</td>
                    <td className="px-4 py-3">
                      <span className="micro-label rounded-full border border-[#B9E4C5] bg-[#EDF9F0] text-[#1D6B3C] px-2 py-0.5">
                        Super Admin
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <input type="checkbox" checked disabled className="cursor-not-allowed opacity-50" />
                    </td>
                    <td className="px-4 py-3">
                      <input type="checkbox" checked disabled className="cursor-not-allowed opacity-50" />
                    </td>
                  </tr>
                  {staffList.filter(s => s.email !== 'youcefkamel229@gmail.com').map((staff) => (
                    <tr key={staff.id} className="border-b border-[#E6E8EC] last:border-0">
                      <td className="px-4 py-3 text-[#0E1420] font-medium">{staff.email}</td>
                      <td className="px-4 py-3">
                        <span className={`micro-label rounded-full border px-2 py-0.5 ${staff.role === 'admin' ? 'border-[#B9E4C5] bg-[#EDF9F0] text-[#1D6B3C]' : 'border-[#E2E5EA] bg-[#F5F6F8] text-[#667085]'}`}>
                          {staff.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={staff.can_add_listings}
                          onChange={(e) => updateStaffPermissions(staff.id, { can_add_listings: e.target.checked })}
                          disabled={staff.role === 'admin'}
                          className="cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={staff.can_manage_bookings}
                          onChange={(e) => updateStaffPermissions(staff.id, { can_manage_bookings: e.target.checked })}
                          disabled={staff.role === 'admin'}
                          className="cursor-pointer"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* stat chips */}
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { icon: Clock, label: 'Pending requests', value: pending.length },
              { icon: CalendarCheck, label: 'Accepted', value: accepted.length },
              { icon: Plus, label: 'Live listings', value: allCars.length },
              { icon: X, label: 'Declined', value: declined.length },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-xl border border-[#E6E8EC] bg-white p-5">
                <Icon className="h-4 w-4 text-[#98A2B3]" strokeWidth={1.5} />
                <p className="tabular mt-3 text-2xl font-semibold text-[#0E1420]">{value}</p>
                <p className="micro-label mt-1 text-[#98A2B3]">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { label: 'Total Inventory Value', value: totalValue },
              { label: 'Expected Revenue (Accepted Bookings)', value: expectedRevenue },
              { label: 'Sold Revenue', value: soldRevenue },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-xl border border-[#E2E5EA] bg-[#F9FAFB] p-4">
                <p className="text-xl font-semibold text-[#0E1420]">${value.toLocaleString()}</p>
                <p className="text-[10px] uppercase tracking-wider font-bold text-[#667085] mt-1">{label}</p>
              </div>
            ))}
          </div>
        </>
      )}

          {activeTab === 'inventory' && (
            <div className="mt-8">
                <div className="mb-6">
                  <button
                    onClick={() => setAdding((v) => !v)}
                    className="flex items-center gap-2 rounded-md bg-[#2B54E5] px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#1F42C4]"
                  >
                    {adding ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    {adding ? 'Cancel listing' : 'Add a listing'}
                  </button>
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

          {/* add listing form Modal */}
          <Dialog open={adding} onOpenChange={(open) => {
            if (!open) {
              setAdding(false)
              setEditingCarId(null)
              setCustomImageFile(null)
              setImageUrl('')
              setF({ make: '', model: '', year: '2024', price: '', mileage: '', seats: '5', power: '', condition: 'Used', body: 'Sedan', transmission: 'Automatic', fuel: 'Petrol', drivetrain: 'AWD', image: IMAGE_CHOICES[0].image, blurb: '' })
            }
          }}>
            <DialogContent className="max-w-[800px] max-h-[90vh] overflow-y-auto bg-white border-[#E6E8EC]">
              <DialogHeader>
                <DialogTitle className="font-display text-xl font-semibold text-[#0E1420]">
                  {editingCarId ? 'Edit listing' : 'New listing'}
                </DialogTitle>
              </DialogHeader>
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
                </div>

                {/* Selected preview */}
                <div className="mt-3 relative overflow-hidden rounded-xl border border-[#E2E5EA] bg-[#F9FAFB]">
                  <img
                    src={f.image}
                    alt="Selected vehicle"
                    className="aspect-[16/9] w-full object-contain"
                    onError={(e) => { e.currentTarget.src = IMAGE_CHOICES[0].image }}
                  />
                  {(customImageFile || imageUrl.trim()) && (
                    <button
                      onClick={clearCustomImage}
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#0E1420]/80 text-white backdrop-blur-sm transition-colors hover:bg-[#D92D20]"
                      aria-label="Remove custom image"
                      title="Remove custom image"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Controls */}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <label className="flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E2E5EA] bg-white px-4 py-2.5 text-xs font-medium text-[#0E1420] transition-colors duration-200 hover:border-[#0E1420]">
                    <Upload className="h-3.5 w-3.5" /> Upload photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageFileChange}
                    />
                  </label>

                  <Dialog open={presetDialogOpen} onOpenChange={setPresetDialogOpen}>
                    <DialogTrigger asChild>
                      <button className="flex items-center gap-1.5 rounded-md border border-[#E2E5EA] bg-white px-4 py-2.5 text-xs font-medium text-[#0E1420] transition-colors duration-200 hover:border-[#0E1420]">
                        <div className="flex -space-x-1.5">
                          {IMAGE_CHOICES.slice(0, 3).map((c) => (
                            <img
                              key={c.id}
                              src={c.image}
                              alt=""
                              className="h-4 w-4 rounded-full border border-white object-cover"
                            />
                          ))}
                        </div>
                        {IMAGE_CHOICES.length}+
                      </button>
                    </DialogTrigger>
                    <DialogContent className="max-w-[720px]">
                      <DialogHeader>
                        <DialogTitle className="font-display text-lg font-semibold text-[#0E1420]">
                          Choose a preset image
                        </DialogTitle>
                      </DialogHeader>
                      <div className="mt-4 grid max-h-[60vh] grid-cols-3 gap-3 overflow-y-auto p-1 md:grid-cols-4">
                        {IMAGE_CHOICES.map((c) => (
                          <button
                            key={c.id}
                            onClick={() => selectPreset(c.image)}
                            title={c.label}
                            className={`overflow-hidden rounded-lg border-2 transition-colors duration-200 ${
                              f.image === c.image && !customImageFile && !imageUrl.trim()
                                ? 'border-[#2B54E5]'
                                : 'border-transparent hover:border-[#C4CAD2]'
                            }`}
                          >
                            <img src={c.image} alt={c.label} className="aspect-[16/10] w-full object-cover" />
                            <p className="truncate px-2 py-1.5 text-[10px] font-medium text-[#667085]">{c.label}</p>
                          </button>
                        ))}
                      </div>
                    </DialogContent>
                  </Dialog>

                  <div className="flex flex-1 items-center gap-2 min-w-[220px]">
                    <span className="text-xs text-[#98A2B3]">or</span>
                    <input
                      className={`${fieldCls} flex-1`}
                      placeholder="Paste image URL"
                      value={imageUrl}
                      onChange={(e) => handleImageUrlChange(e.target.value)}
                    />
                  </div>
                </div>

                {customImageFile && (
                  <p className="mt-2 text-xs text-[#1D6B3C]">
                    Selected file: <span className="font-medium">{customImageFile.name}</span>
                  </p>
                )}
                {imageUrl.trim() && (
                  <p className="mt-2 text-xs text-[#667085]">
                    Image URL will be stored directly.
                  </p>
                )}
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
                  onClick={() => {
                    setAdding(false)
                    setEditingCarId(null)
                    setCustomImageFile(null)
                    setImageUrl('')
                    setF({
                      make: '',
                      model: '',
                      year: '2024',
                      price: '',
                      mileage: '',
                      seats: '5',
                      power: '',
                      condition: 'Used',
                      body: 'Sedan',
                      transmission: 'Automatic',
                      fuel: 'Petrol',
                      drivetrain: 'AWD',
                      image: IMAGE_CHOICES[0].image,
                      blurb: '',
                    })
                  }}
                  className="rounded-md border border-[#E2E5EA] px-6 py-3 text-sm font-medium text-[#667085] transition-colors duration-200 hover:border-[#0E1420] hover:text-[#0E1420]"
                >
                  Cancel
                </button>
              </div>
            </DialogContent>
          </Dialog>

          <div className="mt-8">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-xl font-semibold text-[#0E1420]">Live Inventory</h2>
                <div className="flex items-center gap-2 ml-auto">
                  <select 
                    value={dashboardSort} 
                    onChange={(e) => {
                      setDashboardSort(e.target.value as any)
                      setIsReordering(false)
                    }}
                    className="text-xs border border-[#E2E5EA] rounded-md px-2 py-1.5 text-[#667085] bg-white outline-none"
                  >
                    <option value="public">Default (Public Order)</option>
                    <option value="price-asc">Price (Low to High)</option>
                    <option value="price-desc">Price (High to Low)</option>
                    <option value="make">Make (A-Z)</option>
                    {dashboardSort === 'custom' && <option value="custom">Custom (Drag & Drop)</option>}
                  </select>

                  {!isReordering ? (
                    <button onClick={() => { setReorderedCars(dashboardSortedCars); setDashboardSort('custom'); setIsReordering(true) }} className="p-1.5 text-[#667085] hover:bg-[#F2F4F7] rounded-full transition-colors" title="Manual Drag & Drop">
                      <Pen className="h-4 w-4" />
                    </button>
                  ) : (
                    <button onClick={() => setIsReordering(false)} className="text-xs border border-[#E2E5EA] text-[#667085] px-3 py-1.5 rounded-md font-medium hover:bg-[#F2F4F7]">Done</button>
                  )}
                </div>
              </div>

              {dashboardSort !== 'public' && (
                <div className="mt-4 flex items-center justify-between rounded-lg border border-[#B9E4C5] bg-[#EDF9F0] p-4 text-sm text-[#1D6B3C]">
                  <div>
                    <p className="font-semibold">Local Sort Active</p>
                    <p className="text-xs opacity-90 mt-0.5">This order is only visible to you. Apply it to the public inventory, or reset to view the live public order.</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button 
                      onClick={async () => {
                        const orders = dashboardSortedCars.map((c, i) => ({ id: c.id, sort_order: i }))
                        await updateCarOrders(orders)
                        toast.success('Public inventory updated to match this order')
                      }} 
                      className="text-xs bg-[#1D6B3C] text-white px-3 py-2 rounded-md font-medium hover:bg-[#15542e]"
                    >
                      Apply to Public
                    </button>
                    <button 
                      onClick={() => setDashboardSort('public')} 
                      className="text-xs bg-white text-[#1D6B3C] border border-[#B9E4C5] px-3 py-2 rounded-md font-medium hover:bg-[#E2F5E8]"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-4 flex flex-col gap-2">
                {isReordering ? (
                  <Reorder.Group axis="y" values={reorderedCars} onReorder={setReorderedCars} className="flex flex-col gap-2">
                    {reorderedCars.map((c) => (
                      <Reorder.Item key={c.id} value={c} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-[#2B54E5] bg-[#F5F8FF] p-4 shadow-sm cursor-grab active:cursor-grabbing">
                        <div className="flex flex-col min-w-0 flex-1">
                          <p className="font-semibold text-sm text-[#0E1420] truncate">
                            {c.make} {c.model} <span className="text-xs text-[#98A2B3] font-normal ml-1">({c.year})</span>
                          </p>
                          <p className="text-xs text-[#667085] mt-0.5">${c.price.toLocaleString()}</p>
                        </div>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                ) : (
                  <>
                    {dashboardSortedCars.map((c) => (
                      <div key={c.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-[#E6E8EC] bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex flex-col min-w-0 flex-1">
                          <p className="font-semibold text-sm text-[#0E1420] truncate">
                            {c.make} {c.model} <span className="text-xs text-[#98A2B3] font-normal ml-1">({c.year})</span>
                          </p>
                          <p className="text-xs text-[#667085] mt-0.5">${c.price.toLocaleString()}</p>
                        </div>
                        
                        <div className="flex items-center gap-4 sm:shrink-0">
                          <button
                            onClick={() => updateCar(c.id, { status: c.status === 'sold' ? 'available' : 'sold' })}
                            className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded transition-colors ${c.status === 'sold' ? 'bg-[#FEE4E2] text-[#D92D20] hover:bg-[#FECDCA]' : 'bg-[#D1FADF] text-[#039855] hover:bg-[#A6F4C5]'}`}
                          >
                            {c.status === 'sold' ? 'Sold' : 'Avail'}
                          </button>
                          <button
                            onClick={() => updateCar(c.id, { status: c.status === 'reserved' ? 'available' : 'reserved' })}
                            className={`p-1.5 rounded-full transition-colors ${c.status === 'reserved' ? 'text-[#98A2B3] hover:bg-[#F2F4F7]' : 'text-[#0E1420] bg-[#DFE2E7] hover:bg-[#D0D5DD]'}`}
                            title={c.status === 'reserved' ? "Currently hidden (click to show)" : "Currently visible (click to hide)"}
                          >
                            {c.status === 'reserved' ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() => updateCar(c.id, { featured: !c.featured })}
                            className={`p-1.5 rounded-full transition-colors ${c.featured ? 'text-[#FDB022] bg-[#FEF0C7]' : 'text-[#98A2B3] hover:bg-[#F2F4F7]'}`}
                            title="Toggle weekly arrival"
                          >
                            <Star className="h-4 w-4" fill={c.featured ? 'currentColor' : 'none'} />
                          </button>
                          <button
                            onClick={async () => {
                              if (confirm('Are you sure you want to permanently delete this listing?')) {
                                const res = await deleteCar(c.id)
                                if (res.success) toast.success('Listing deleted')
                                else toast.error(res.error || 'Failed to delete listing')
                              }
                            }}
                            className="p-1.5 rounded-full text-[#98A2B3] hover:text-[#D92D20] hover:bg-[#FEE4E2] transition-colors"
                            title="Delete listing"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                          
                          <button
                            onClick={() => {
                              setF({
                                make: c.make,
                                model: c.model,
                                year: c.year.toString(),
                                price: c.price.toString(),
                                mileage: c.mileage?.toString() || '',
                                seats: c.seats?.toString() || '5',
                                power: c.power?.toString() || '',
                                condition: c.condition,
                                body: c.body,
                                transmission: c.transmission,
                                fuel: c.fuel,
                                drivetrain: c.drivetrain,
                                image: c.image || '',
                                blurb: c.blurb || '',
                              })
                              setEditingCarId(c.id)
                              setAdding(true)
                            }}
                            className="text-xs font-medium text-[#2B54E5] hover:bg-[#F5F8FF] px-4 py-1.5 rounded-md border border-[#2B54E5] transition-colors"
                          >
                            Modify
                          </button>
                        </div>
                      </div>
                    ))}

                    {hiddenCars.length > 0 && (
                      <div className="mt-8">
                        <h3 className="font-display text-lg font-semibold text-[#0E1420] mb-4">Hidden Listings</h3>
                        <div className="flex flex-col gap-2">
                          {hiddenCars.map((c) => (
                            <div key={c.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-[#E6E8EC] bg-[#F9FAFB] p-4 shadow-sm hover:shadow-md transition-shadow opacity-75 hover:opacity-100">
                              <div className="flex flex-col min-w-0 flex-1">
                                <p className="font-semibold text-sm text-[#667085] truncate">
                                  {c.make} {c.model} <span className="text-xs text-[#98A2B3] font-normal ml-1">({c.year})</span>
                                </p>
                                <p className="text-xs text-[#98A2B3] mt-0.5">${c.price.toLocaleString()}</p>
                              </div>
                              
                              <div className="flex items-center gap-4 sm:shrink-0">
                                <button
                                  onClick={() => updateCar(c.id, { status: c.status === 'reserved' ? 'available' : 'reserved' })}
                                  className={`p-1.5 rounded-full transition-colors ${c.status === 'reserved' ? 'text-[#98A2B3] hover:bg-[#F2F4F7]' : 'text-[#0E1420] bg-[#DFE2E7] hover:bg-[#D0D5DD]'}`}
                                  title={c.status === 'reserved' ? "Currently hidden (click to show)" : "Currently visible (click to hide)"}
                                >
                                  {c.status === 'reserved' ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                                <button
                                  onClick={async () => {
                                    if (confirm('Are you sure you want to permanently delete this listing?')) {
                                      const res = await deleteCar(c.id)
                                      if (res.success) toast.success('Listing deleted')
                                      else toast.error(res.error || 'Failed to delete listing')
                                    }
                                  }}
                                  className="p-1.5 rounded-full text-[#98A2B3] hover:text-[#D92D20] hover:bg-[#FEE4E2] transition-colors"
                                  title="Delete listing"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    setF({
                                      make: c.make,
                                      model: c.model,
                                      year: c.year.toString(),
                                      price: c.price.toString(),
                                      mileage: c.mileage?.toString() || '',
                                      seats: c.seats?.toString() || '5',
                                      power: c.power?.toString() || '',
                                      condition: c.condition,
                                      body: c.body,
                                      transmission: c.transmission,
                                      fuel: c.fuel,
                                      drivetrain: c.drivetrain,
                                      image: c.image || '',
                                      blurb: c.blurb || '',
                                    })
                                    setEditingCarId(c.id)
                                    setAdding(true)
                                  }}
                                  className="text-xs font-medium text-[#667085] hover:bg-[#F2F4F7] px-4 py-1.5 rounded-md border border-[#E2E5EA] transition-colors"
                                >
                                  Modify
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
          </div>
        </div>
      )}

      {/* bookings */}
      {activeTab === 'bookings' && (
        <div className="mt-8">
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
        )}

      {/* calendar */}
      {activeTab === 'calendar' && (
        <div className="mt-8">
          <div className="mb-6 flex items-baseline justify-between">
            <p className="micro-label text-[#98A2B3]">Schedule Overview</p>
          </div>
          
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Calendar Grid */}
            <div className="w-full md:w-2/3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {calendarDays.map((d) => {
                const dayBookings = bookings.filter(b => b.date === d.iso && b.status !== 'declined')
                const hasPending = dayBookings.some(b => b.status === 'pending')
                const hasAccepted = dayBookings.some(b => b.status === 'accepted')
                
                return (
                  <button
                    key={d.iso}
                    onClick={() => setSelectedCalendarDate(d.iso)}
                    className={`flex flex-col items-start p-4 rounded-xl border text-left transition-colors duration-200 min-h-[100px] ${
                      selectedCalendarDate === d.iso 
                        ? 'border-[#0E1420] bg-[#0E1420] text-white shadow-md' 
                        : 'border-[#E6E8EC] bg-white hover:border-[#0E1420] text-[#0E1420]'
                    }`}
                  >
                    <span className={`micro-label opacity-60 ${selectedCalendarDate === d.iso ? 'text-white' : 'text-[#98A2B3]'}`}>
                      {d.weekday}
                    </span>
                    <span className="mt-1 font-semibold">
                      {d.label}
                    </span>
                    
                    {dayBookings.length > 0 && (
                      <div className="mt-auto pt-4 flex gap-1.5 flex-wrap w-full">
                        {hasPending && (
                          <div className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                            selectedCalendarDate === d.iso ? 'bg-white/20 text-white' : 'bg-[#FCF7E8] text-[#8A6D1A]'
                          }`}>
                            {dayBookings.filter(b => b.status === 'pending').length} Req
                          </div>
                        )}
                        {hasAccepted && (
                          <div className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                            selectedCalendarDate === d.iso ? 'bg-[#2B54E5] text-white' : 'bg-[#EDF9F0] text-[#1D6B3C]'
                          }`}>
                            {dayBookings.filter(b => b.status === 'accepted').length} Conf
                          </div>
                        )}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Daily Detail Side Panel */}
            <div className="w-full md:w-1/3 shrink-0">
              <div className="sticky top-24 rounded-2xl bg-white border border-[#E6E8EC] p-6 min-h-[400px]">
                {selectedCalendarDate ? (
                  <>
                    <h3 className="font-display text-xl font-semibold text-[#0E1420] mb-6 border-b border-[#E6E8EC] pb-4">
                      {calendarDays.find(d => d.iso === selectedCalendarDate)?.weekday},{' '}
                      {calendarDays.find(d => d.iso === selectedCalendarDate)?.label}
                    </h3>
                    
                    <div className="flex flex-col gap-4">
                      {bookings
                        .filter(b => b.date === selectedCalendarDate)
                        .sort((a, b) => {
                          const wA = a.status === 'pending' ? 3 : a.status === 'accepted' ? 2 : 1;
                          const wB = b.status === 'pending' ? 3 : b.status === 'accepted' ? 2 : 1;
                          if (wA !== wB) return wB - wA;
                          return a.time.localeCompare(b.time);
                        })
                        .map((b) => (
                          <div key={b.id} className="p-4 rounded-xl border border-[#E6E8EC] bg-[#F9FAFB]">
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-sm font-bold text-[#0E1420]">{b.time}</span>
                              <span className={`micro-label rounded-full border px-2 py-0.5 text-[10px] ${statusChip(b.status)}`}>
                                {b.status}
                              </span>
                            </div>
                            <p className="text-[14px] font-medium text-[#0E1420]">{b.name}</p>
                            <p className="text-xs text-[#667085] mt-1">{b.type === 'test-drive' ? 'Test drive' : 'Showroom'}: {b.carLabel}</p>
                            
                            {b.status === 'pending' && (
                              <div className="flex gap-2 mt-3 pt-3 border-t border-[#E6E8EC]">
                                <button onClick={() => handleAcceptClick(b.id)} className="flex-1 text-[11px] font-medium bg-[#1D6B3C] text-white py-1.5 rounded hover:bg-[#144f2b]">Accept</button>
                                <button onClick={() => handleActionStatus(b.id, 'declined')} className="flex-1 text-[11px] font-medium bg-white text-[#B42318] border border-[#F2C6C2] py-1.5 rounded hover:bg-[#FDF1F0]">Decline</button>
                              </div>
                            )}
                          </div>
                      ))}
                      
                      {bookings.filter(b => b.date === selectedCalendarDate).length === 0 && (
                        <p className="text-sm text-[#98A2B3] text-center mt-8">No appointments scheduled for this day.</p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center opacity-60">
                    <CalendarCheck className="h-10 w-10 text-[#98A2B3] mb-3" />
                    <p className="text-sm font-medium text-[#0E1420]">Select a day</p>
                    <p className="text-xs text-[#667085] mt-1">Click on a date in the calendar<br/>to view its bookings.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      </>
      )}
      </div>
    </main>

      <Dialog open={!!emailPopupBookingId} onOpenChange={(open) => !open && setEmailPopupBookingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-semibold text-[#0E1420]">Accept Booking</DialogTitle>
          </DialogHeader>
          <div className="mt-2 text-sm text-[#667085]">
            Would you like to send an automated confirmation email to the customer?
          </div>
          <div className="mt-4 flex items-center gap-2">
            <input
              type="checkbox"
              id="dontShow"
              checked={tempDontShow}
              onChange={(e) => setTempDontShow(e.target.checked)}
              className="rounded border-[#E2E5EA]"
            />
            <label htmlFor="dontShow" className="text-sm text-[#0E1420] cursor-pointer">Don't show this again</label>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => confirmAccept(false)} className="rounded-md border border-[#E2E5EA] px-4 py-2 text-sm font-medium text-[#667085] hover:text-[#0E1420]">
              No, just accept
            </button>
            <button onClick={() => confirmAccept(true)} className="rounded-md bg-[#2B54E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#1F42C4]">
              Yes, send email
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Footer go={go} />
    </div>
  )
}
