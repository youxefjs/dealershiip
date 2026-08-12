import { createClient } from '@supabase/supabase-js'
import type { Car } from '@/data/cars'
import type { Booking } from '@/data/bookings'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  supabaseUrl !== 'https://your-project-id.supabase.co' &&
  !supabaseUrl.includes('your-project-id')

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export interface DatabaseCarRow {
  id: string
  make: string
  model: string
  year: number
  price: number
  condition: 'New' | 'Used' | 'CPO'
  body: 'Sedan' | 'Coupe' | 'SUV' | 'Hatchback' | 'Wagon'
  transmission: 'Automatic' | 'Manual'
  fuel: 'Petrol' | 'Electric' | 'Hybrid'
  mileage: number
  seats: number
  power: number
  drivetrain: 'FWD' | 'RWD' | 'AWD'
  image: string
  blurb: string
  status?: 'available' | 'sold'
  featured?: boolean
  created_at?: string
}

export interface DatabaseBookingRow {
  id: string
  type: 'test-drive' | 'visit'
  car_id: string | null
  car_label: string
  date: string
  time: string
  name: string
  email: string
  phone: string
  status: 'pending' | 'accepted' | 'declined'
  created_at: string
}

// Convert DB row to Frontend Car
export function dbToCar(row: DatabaseCarRow): Car {
  return {
    id: row.id,
    make: row.make,
    model: row.model,
    year: row.year,
    price: row.price,
    condition: row.condition,
    body: row.body,
    transmission: row.transmission,
    fuel: row.fuel === 'Hybrid' ? 'Petrol' : row.fuel, // fallback for UI fuel type if needed
    mileage: row.mileage,
    seats: row.seats,
    power: row.power,
    drivetrain: row.drivetrain,
    image: row.image,
    blurb: row.blurb,
    status: row.status || 'available',
    featured: row.featured || false,
  }
}

// Convert Frontend Car to DB row
export function carToDb(car: Car): DatabaseCarRow {
  return {
    id: car.id,
    make: car.make,
    model: car.model,
    year: car.year,
    price: car.price,
    condition: car.condition,
    body: car.body,
    transmission: car.transmission,
    fuel: car.fuel,
    mileage: car.mileage,
    seats: car.seats,
    power: car.power,
    drivetrain: car.drivetrain,
    image: car.image,
    blurb: car.blurb,
    status: car.status || 'available',
    featured: car.featured || false,
  }
}

// Convert DB row to Frontend Booking
export function dbToBooking(row: DatabaseBookingRow): Booking {
  return {
    id: row.id,
    type: row.type,
    carId: row.car_id || 'any',
    carLabel: row.car_label,
    date: row.date,
    time: row.time,
    name: row.name,
    email: row.email,
    phone: row.phone,
    status: row.status,
    createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
  }
}

// Convert Frontend Booking to DB row insert object
export function bookingToDb(b: Omit<Booking, 'id' | 'status' | 'createdAt'>) {
  return {
    type: b.type,
    car_id: b.carId === 'any' ? null : b.carId,
    car_label: b.carLabel,
    date: b.date,
    time: b.time,
    name: b.name,
    email: b.email,
    phone: b.phone,
    status: 'pending' as const,
  }
}
