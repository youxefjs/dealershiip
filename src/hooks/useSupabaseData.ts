/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState, useCallback } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Car } from '@/data/cars'
import { CARS } from '@/data/cars'
import type { Booking } from '@/data/bookings'
import {
  supabase,
  isSupabaseConfigured,
  dbToCar,
  carToDb,
  dbToBooking,
  bookingToDb,
  type DatabaseCarRow,
  type DatabaseBookingRow,
} from '@/lib/supabase'
import { uploadToCloudinary } from '@/lib/cloudinary'

export interface UserRole {
  id: string
  email: string
  role: 'admin' | 'staff'
  can_add_listings: boolean
  can_manage_bookings: boolean
}

const SAVED_KEY = 'autonums-saved'
const BOOKINGS_KEY = 'autonums-bookings'
const CARS_KEY = 'autonums-extra-cars'

function loadLocal<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '') as T
  } catch {
    return fallback
  }
}

export function useSupabaseData() {
  const [extraCars, setExtraCars] = useState<Car[]>(() => {
    const loaded = loadLocal<Car[]>(CARS_KEY, [])
    return loaded.filter(c => !c.id.startsWith('custom-'))
  })
  const [dbCars, setDbCars] = useState<Car[]>([])
  const [bookings, setBookings] = useState<Booking[]>(() => loadLocal(BOOKINGS_KEY, []))
  const [saved, setSaved] = useState<Set<string>>(() => new Set(loadLocal<string[]>(SAVED_KEY, [])))
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [userRole, setUserRole] = useState<UserRole | null>(null)
  const [staffList, setStaffList] = useState<UserRole[]>([])
  const [isRecovery, setIsRecovery] = useState(false)

  const fetchUserRole = useCallback(async (userId: string) => {
    if (!supabase) return
    const { data, error } = await supabase.from('user_roles').select('*').eq('id', userId).single()
    if (data && !error) setUserRole(data as UserRole)
  }, [])

  // Local storage persistence fallbacks
  useEffect(() => {
    localStorage.setItem(SAVED_KEY, JSON.stringify([...saved]))
  }, [saved])
  useEffect(() => {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings))
  }, [bookings])
  useEffect(() => {
    localStorage.setItem(CARS_KEY, JSON.stringify(extraCars))
  }, [extraCars])

  // Fetch initial data from Supabase if configured with a 2.5s timeout guard
  const refreshCars = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) return
    try {
      const fetchPromise = supabase.from('cars').select('*').order('created_at', { ascending: false })
      const timeoutPromise = new Promise<{ data: null; error: Error }>((resolve) =>
        setTimeout(() => resolve({ data: null, error: new Error('Timeout') }), 2500),
      )
      const { data, error } = await Promise.race([fetchPromise, timeoutPromise])
      if (!error && data) {
        setDbCars(data.map((row) => dbToCar(row as DatabaseCarRow)))
      }
    } catch (err) {
      console.warn('Failed to load cars from Supabase:', err)
    }
  }, [])

  const refreshBookings = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) return
    try {
      const fetchPromise = supabase.from('bookings').select('*').order('created_at', { ascending: false })
      const timeoutPromise = new Promise<{ data: null; error: Error }>((resolve) =>
        setTimeout(() => resolve({ data: null, error: new Error('Timeout') }), 2500),
      )
      const { data, error } = await Promise.race([fetchPromise, timeoutPromise])
      if (!error && data) {
        setBookings(data.map((row) => dbToBooking(row as DatabaseBookingRow)))
      }
    } catch (err) {
      console.warn('Failed to load bookings from Supabase:', err)
    }
  }, [])

  // Auth Listener & Initial Load
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false)
      return
    }

    // Get Auth Session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session?.user) fetchUserRole(session.user.id)
      else setUserRole(null)
    })
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecovery(true)
      }
      if (session?.user) fetchUserRole(session.user.id)
      else setUserRole(null)
    })

    // Fetch initial cars & bookings
    Promise.all([refreshCars(), refreshBookings()]).finally(() => {
      setLoading(false)
    })

    // Realtime Subscriptions for Bookings & Cars
    const bookingSub = supabase!
      .channel('public:bookings')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bookings' }, (payload) => {
        setBookings((prev) => {
          if (prev.some(b => b.id === payload.new.id)) return prev
          return [dbToBooking(payload.new as DatabaseBookingRow), ...prev]
        })
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'bookings' }, (payload) => {
        setBookings((prev) => prev.map(b => b.id === payload.new.id ? dbToBooking(payload.new as DatabaseBookingRow) : b))
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'bookings' }, (payload) => {
        setBookings((prev) => prev.filter(b => b.id !== payload.old.id))
      })
      .subscribe()

    const carSub = supabase!
      .channel('public:cars')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'cars' }, (payload) => {
        setDbCars((prev) => {
          if (prev.some(c => c.id === payload.new.id)) return prev
          return [dbToCar(payload.new as DatabaseCarRow), ...prev]
        })
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'cars' }, (payload) => {
        setDbCars((prev) => prev.map(c => c.id === payload.new.id ? dbToCar(payload.new as DatabaseCarRow) : c))
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'cars' }, (payload) => {
        setDbCars((prev) => prev.filter(c => c.id !== payload.old.id))
      })
      .subscribe()

    return () => {
      authListener?.subscription.unsubscribe()
      supabase?.removeChannel(bookingSub)
      supabase?.removeChannel(carSub)
    }
  }, [refreshCars, refreshBookings])

  const rawCars = isSupabaseConfigured
    ? [
        ...dbCars,
        ...extraCars.filter((c) => CARS.some((hc) => hc.id === c.id)),
        ...CARS.filter((c) => !extraCars.some((ec) => ec.id === c.id)),
      ]
    : [
        ...extraCars,
        ...CARS.filter((c) => !extraCars.some((ec) => ec.id === c.id)),
      ]

  const cars = rawCars.map(c => {
    const override = extraCars.find((ec) => ec.id === c.id)
    return {
      ...c,
      sort_order: override?.sort_order ?? c.sort_order ?? 0,
      status: override?.status ?? c.status,
      featured: override?.featured ?? c.featured,
    }
  }).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))

  // Mutations
  const toggleSave = (id: string) => {
    setSaved((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const addBooking = async (
    b: Omit<Booking, 'id' | 'status' | 'createdAt'>,
  ): Promise<{ success: boolean; error?: string }> => {
    const tempId = `bk-${Date.now()}`
    const tempBooking: Booking = {
      ...b,
      id: tempId,
      status: 'pending',
      createdAt: Date.now(),
    }

    // Optimistic local update
    setBookings((prev) => [tempBooking, ...prev])

    if (!isSupabaseConfigured || !supabase) {
      return { success: true }
    }

    try {
      const dbRow = bookingToDb(b)
      const { data, error } = await supabase.from('bookings').insert([dbRow]).select().single()

      if (error) {
        // Remove optimistic booking if error
        setBookings((prev) => prev.filter((item) => item.id !== tempId))
        if (error.code === '23505') {
          return { success: false, error: 'That slot was just taken — pick another time.' }
        }
        return { success: false, error: error.message }
      }

      if (data) {
        const created = dbToBooking(data as DatabaseBookingRow)
        setBookings((prev) => prev.map((item) => (item.id === tempId ? created : item)))
      }
      return { success: true }
    } catch (err: unknown) {
      setBookings((prev) => prev.filter((item) => item.id !== tempId))
      const message = err instanceof Error ? err.message : 'Failed to submit booking.'
      return { success: false, error: message }
    }
  }

  const setBookingStatus = async (
    id: string,
    status: Booking['status'],
  ): Promise<{ success: boolean; error?: string }> => {
    // Save current status for rollback
    let prevStatus: Booking['status'] = 'pending'
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          prevStatus = b.status
          return { ...b, status }
        }
        return b
      }),
    )

    if (!isSupabaseConfigured || !supabase) {
      return { success: true }
    }

    try {
      const { error } = await supabase.from('bookings').update({ status }).eq('id', id)
      if (error) {
        // Rollback
        setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: prevStatus } : b)))
        if (error.code === '23505') {
          return { success: false, error: 'Slot conflict: This slot is already accepted by another booking.' }
        }
        return { success: false, error: error.message }
      }
      return { success: true }
    } catch (err: unknown) {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: prevStatus } : b)))
      const message = err instanceof Error ? err.message : 'Failed to update booking status.'
      return { success: false, error: message }
    }
  }

  const addCar = async (car: Car): Promise<{ success: boolean; error?: string }> => {
    setExtraCars((prev) => [car, ...prev])
    if (isSupabaseConfigured) {
      setDbCars((prev) => [car, ...prev])
    }

    if (!isSupabaseConfigured || !supabase) {
      return { success: true }
    }

    try {
      const dbRow = carToDb(car)
      const { error } = await supabase.from('cars').insert([dbRow])
      if (error) {
        console.error('Failed to insert car into Supabase:', error)
        setExtraCars((prev) => prev.filter(c => c.id !== car.id))
        setDbCars((prev) => prev.filter(c => c.id !== car.id))
        return { success: false, error: error.message }
      }
      return { success: true }
    } catch (err: unknown) {
      setExtraCars((prev) => prev.filter(c => c.id !== car.id))
      setDbCars((prev) => prev.filter(c => c.id !== car.id))
      const message = err instanceof Error ? err.message : 'Failed to insert listing.'
      return { success: false, error: message }
    }
  }

  const updateCar = async (id: string, updates: Partial<Car>): Promise<{ success: boolean; error?: string }> => {
    const isHardcoded = CARS.some((c) => c.id === id)

    setExtraCars((prev) => {
      const existing = prev.find((c) => c.id === id)
      if (existing) return prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
      const baseCar = CARS.find((c) => c.id === id) || dbCars.find((c) => c.id === id)
      if (baseCar) return [{ ...baseCar, ...updates }, ...prev]
      return prev
    })

    if (isHardcoded) {
      return { success: true }
    }

    setDbCars((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)))

    if (!isSupabaseConfigured || !supabase) return { success: true }

    try {
      const dbUpdates: Partial<DatabaseCarRow> = {}
      if (updates.make !== undefined) dbUpdates.make = updates.make
      if (updates.model !== undefined) dbUpdates.model = updates.model
      if (updates.year !== undefined) dbUpdates.year = updates.year
      if (updates.price !== undefined) dbUpdates.price = updates.price
      if (updates.condition !== undefined) dbUpdates.condition = updates.condition
      if (updates.body !== undefined) dbUpdates.body = updates.body
      if (updates.transmission !== undefined) dbUpdates.transmission = updates.transmission
      if (updates.fuel !== undefined) dbUpdates.fuel = updates.fuel
      if (updates.mileage !== undefined) dbUpdates.mileage = updates.mileage
      if (updates.seats !== undefined) dbUpdates.seats = updates.seats
      if (updates.power !== undefined) dbUpdates.power = updates.power
      if (updates.drivetrain !== undefined) dbUpdates.drivetrain = updates.drivetrain
      if (updates.image !== undefined) dbUpdates.image = updates.image
      if (updates.blurb !== undefined) dbUpdates.blurb = updates.blurb
      if (updates.status !== undefined) dbUpdates.status = updates.status
      if (updates.featured !== undefined) dbUpdates.featured = updates.featured

      const { error } = await supabase.from('cars').update(dbUpdates).eq('id', id)
      if (error) throw error
      return { success: true }
    } catch (err: unknown) {
      refreshCars()
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update car' }
    }
  }

  const deleteCar = async (id: string): Promise<{ success: boolean; error?: string }> => {
    const isHardcoded = CARS.some((c) => c.id === id)

    // Remove from local states
    setDbCars((prev) => prev.filter((c) => c.id !== id))
    setExtraCars((prev) => prev.filter((c) => c.id !== id))

    if (isHardcoded) {
      return { success: true }
    }

    if (!isSupabaseConfigured || !supabase) return { success: true }

    try {
      const { error } = await supabase.from('cars').delete().eq('id', id)
      if (error) throw error
      return { success: true }
    } catch (err: unknown) {
      refreshCars()
      return { success: false, error: err instanceof Error ? err.message : 'Failed to delete car' }
    }
  }

  const uploadCarImage = async (file: File): Promise<string | null> => {
    // Upload to Cloudinary and return the CDN URL to store in Supabase
    return uploadToCloudinary(file)
  }

  const fetchStaffList = async () => {
    if (!supabase || userRole?.role !== 'admin') return
    const { data, error } = await supabase.from('user_roles').select('*').order('created_at', { ascending: false })
    if (data && !error) setStaffList(data as UserRole[])
  }

  const updateStaffPermissions = async (id: string, updates: Partial<UserRole>) => {
    if (!supabase || userRole?.role !== 'admin') return { success: false, error: 'Unauthorized' }
    try {
      const { error } = await supabase.from('user_roles').update(updates).eq('id', id)
      if (error) return { success: false, error: error.message }
      await fetchStaffList() // refresh list
      // If updating our own role, refresh our role
      if (session?.user?.id === id) await fetchUserRole(id)
      return { success: true }
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' }
    }
  }

  const updateCarOrders = async (orders: { id: string; sort_order: number }[]) => {
    // Save to local overrides (extraCars) so it works regardless of Supabase schema
    setExtraCars((prev) => {
      let next = [...prev]
      orders.forEach(({ id, sort_order }) => {
        const idx = next.findIndex((c) => c.id === id)
        if (idx >= 0) {
          next[idx] = { ...next[idx], sort_order }
        } else {
          const baseCar = CARS.find((c) => c.id === id) || dbCars.find((c) => c.id === id)
          if (baseCar) next.unshift({ ...baseCar, sort_order })
        }
      })
      return next
    })

    if (isSupabaseConfigured && supabase) {
      for (const { id, sort_order } of orders) {
        if (CARS.some((c) => c.id === id)) continue
        try {
          await supabase.from('cars').update({ sort_order } as any).eq('id', id)
        } catch {
          // ignore
        }
      }
    }
  }

  return {
    cars,
    bookings,
    saved,
    extraCars,
    loading,
    session,
    userRole,
    toggleSave,
    addBooking,
    setBookingStatus,
    addCar,
    updateCar,
    deleteCar,
    uploadCarImage,
    refreshBookings,
    refreshCars,
    staffList,
    fetchStaffList,
    updateStaffPermissions,
    updateCarOrders,
    isRecovery,
    setIsRecovery,
  }
}
