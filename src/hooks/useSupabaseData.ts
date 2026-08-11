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
  const [extraCars, setExtraCars] = useState<Car[]>(() => loadLocal(CARS_KEY, []))
  const [dbCars, setDbCars] = useState<Car[]>([])
  const [bookings, setBookings] = useState<Booking[]>(() => loadLocal(BOOKINGS_KEY, []))
  const [saved, setSaved] = useState<Set<string>>(() => new Set(loadLocal<string[]>(SAVED_KEY, [])))
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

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
      const timeoutPromise = new Promise<{ data: null; error: any }>((resolve) =>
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
      const timeoutPromise = new Promise<{ data: null; error: any }>((resolve) =>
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
    })
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    // Fetch initial cars & bookings
    Promise.all([refreshCars(), refreshBookings()]).finally(() => {
      setLoading(false)
    })

    // Realtime Subscriptions for Bookings & Cars
    const bookingSub = supabase
      .channel('public:bookings')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings' },
        () => {
          refreshBookings()
        },
      )
      .subscribe()

    const carSub = supabase
      .channel('public:cars')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cars' },
        () => {
          refreshCars()
        },
      )
      .subscribe()

    return () => {
      authListener?.subscription.unsubscribe()
      supabase?.removeChannel(bookingSub)
      supabase?.removeChannel(carSub)
    }
  }, [refreshCars, refreshBookings])

  // Combined car list
  const cars = isSupabaseConfigured && dbCars.length > 0 ? dbCars : [...extraCars, ...CARS]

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
    } catch (err: any) {
      setBookings((prev) => prev.filter((item) => item.id !== tempId))
      return { success: false, error: err?.message || 'Failed to submit booking.' }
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
    } catch (err: any) {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: prevStatus } : b)))
      return { success: false, error: err?.message || 'Failed to update booking status.' }
    }
  }

  const addCar = async (car: Car): Promise<{ success: boolean; error?: string }> => {
    setExtraCars((prev) => [car, ...prev])
    if (isSupabaseConfigured && dbCars.length > 0) {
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
        return { success: false, error: error.message }
      }
      refreshCars()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to insert listing.' }
    }
  }

  const uploadCarImage = async (file: File): Promise<string | null> => {
    if (!isSupabaseConfigured || !supabase) return null
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `cars/${fileName}`

      const { error: uploadError } = await supabase.storage.from('car-images').upload(filePath, file)
      if (uploadError) {
        console.error('Image upload failed:', uploadError)
        return null
      }

      const { data } = supabase.storage.from('car-images').getPublicUrl(filePath)
      return data.publicUrl
    } catch (err) {
      console.error('Image upload exception:', err)
      return null
    }
  }

  return {
    cars,
    bookings,
    saved,
    extraCars,
    loading,
    session,
    toggleSave,
    addBooking,
    setBookingStatus,
    addCar,
    uploadCarImage,
    refreshBookings,
    refreshCars,
  }
}
