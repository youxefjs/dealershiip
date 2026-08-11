import { useState } from 'react'
import { HomePage } from '@/sections/HomePage'
import { InventoryPage } from '@/sections/InventoryPage'
import { DetailPage } from '@/sections/DetailPage'
import { DashboardPage } from '@/sections/DashboardPage'
import { BookingModal } from '@/components/BookingModal'
import { MobileCTA } from '@/components/MobileCTA'
import { useSupabaseData } from '@/hooks/useSupabaseData'
import type { Condition } from '@/data/cars'
import type { BookingType } from '@/data/bookings'

export type Page =
  | { name: 'home'; anchor?: string }
  | {
      name: 'inventory'
      condition?: Condition
      make?: string
      body?: string
      maxPrice?: number
      onlySaved?: boolean
    }
  | { name: 'detail'; id: string }
  | { name: 'dashboard' }

export interface BookingRequest {
  type?: BookingType
  carId?: string
}

export default function App() {
  const [page, setPage] = useState<Page>({ name: 'home' })
  const [booking, setBooking] = useState<BookingRequest | null>(null)

  const {
    cars,
    bookings,
    saved,
    extraCars,
    toggleSave,
    addBooking,
    setBookingStatus,
    addCar,
    uploadCarImage,
    session,
  } = useSupabaseData()

  const go = (p: Page) => {
    setPage(p)
    if (!('anchor' in p && p.anchor)) window.scrollTo({ top: 0 })
  }

  return (
    <>
      {page.name === 'inventory' && (
        <InventoryPage
          key={JSON.stringify(page)}
          go={go}
          cars={cars}
          saved={saved}
          toggleSave={toggleSave}
          initial={page}
        />
      )}
      {page.name === 'detail' && (
        <DetailPage
          key={page.id}
          go={go}
          id={page.id}
          cars={cars}
          saved={saved}
          toggleSave={toggleSave}
          onBook={(carId) => setBooking({ type: 'test-drive', carId })}
        />
      )}
      {page.name === 'dashboard' && (
        <DashboardPage
          go={go}
          saved={saved}
          bookings={bookings}
          setBookingStatus={setBookingStatus}
          addCar={addCar}
          uploadCarImage={uploadCarImage}
          extraCars={extraCars}
          session={session}
        />
      )}
      {page.name === 'home' && (
        <HomePage
          go={go}
          cars={cars}
          saved={saved}
          toggleSave={toggleSave}
          anchor={page.anchor}
          onBook={(req) => setBooking(req)}
        />
      )}

      <BookingModal
        open={booking !== null}
        cars={cars}
        bookings={bookings}
        initialType={booking?.type}
        initialCarId={booking?.carId}
        onClose={() => setBooking(null)}
        onSubmit={addBooking}
      />

      {page.name !== 'dashboard' && booking === null && (
        <MobileCTA onBook={() => setBooking({})} />
      )}
    </>
  )
}
