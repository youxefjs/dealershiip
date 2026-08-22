import { useState, useEffect } from 'react'
import { Toaster, toast } from 'sonner'
import { HomePage } from '@/sections/HomePage'
import { InventoryPage } from '@/sections/InventoryPage'
import { DetailPage } from '@/sections/DetailPage'
import { DashboardPage } from '@/sections/DashboardPage'
import { ErrorPage } from '@/pages/ErrorPage'
import { PrivacyPolicyPage } from '@/pages/PrivacyPolicyPage'
import { TermsOfUsePage } from '@/pages/TermsOfUsePage'
import { BookingModal } from '@/components/BookingModal'
import { MobileCTA } from '@/components/MobileCTA'
import { ErrorBoundary } from '@/components/ErrorBoundary'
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
  | { name: 'error'; code?: number }
  | { name: 'privacy' }
  | { name: 'terms' }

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
    toggleSave,
    addBooking,
    setBookingStatus,
    addCar,
    updateCar,
    deleteCar,
    uploadCarImage,
    session,
    staffList,
    fetchStaffList,
    updateStaffPermissions,
    updateCarOrders,
    isRecovery,
    setIsRecovery,
    loading,
  } = useSupabaseData()

  const go = (p: Page) => {
    if (p.name === 'inventory') {
      window.location.href = 'https://www.youtube.com/watch?v=BBJa32lCaaY'
      return
    }
    setPage(p)
    if (!('anchor' in p && p.anchor)) window.scrollTo({ top: 0 })
  }

  const visibleCars = cars.filter(c => c.status !== 'reserved')

  // Update dynamic page titles for SEO
  useEffect(() => {
    switch (page.name) {
      case 'home':
        document.title = 'AUTONUMS — The right car, nothing else.'
        break
      case 'inventory':
        document.title = 'Inventory · Autonums'
        break
      case 'detail': {
        const car = cars.find(c => c.id === page.id)
        document.title = car ? `${car.make} ${car.model} · Autonums` : 'Car Details · Autonums'
        break
      }
      case 'dashboard':
        document.title = 'Dashboard · Autonums'
        break
      case 'privacy':
        document.title = 'Privacy Policy · Autonums'
        break
      case 'terms':
        document.title = 'Terms of Use · Autonums'
        break
      case 'error':
        document.title = 'Page Not Found · Autonums'
        break
      default:
        document.title = 'Autonums'
    }
  }, [page, cars])

  return (
    <ErrorBoundary>
      {page.name === 'inventory' && (
        <InventoryPage
          key={JSON.stringify(page)}
          go={go}
          cars={visibleCars}
          saved={saved}
          toggleSave={toggleSave}
          initial={page}
          loading={loading && visibleCars.length === 0}
        />
      )}
      {page.name === 'detail' && (
        cars.some((c) => c.id === page.id) ? (
          <DetailPage
            key={page.id}
            go={go}
            id={page.id}
            cars={cars}
            saved={saved}
            toggleSave={toggleSave}
            onBook={(carId) => setBooking({ type: 'test-drive', carId })}
          />
        ) : (
          <ErrorPage code={404} go={go} savedCount={saved.size} />
        )
      )}
      {page.name === 'dashboard' && (
        <DashboardPage
          go={go}
          saved={saved}
          bookings={bookings}
          setBookingStatus={setBookingStatus}
          addCar={addCar}
          updateCar={updateCar}
          deleteCar={deleteCar}
          uploadCarImage={uploadCarImage}
          cars={cars}
          session={session}
          staffList={staffList}
          fetchStaffList={fetchStaffList}
          updateStaffPermissions={updateStaffPermissions}
          updateCarOrders={updateCarOrders}
          isRecovery={isRecovery}
          setIsRecovery={setIsRecovery}
          loading={loading}
        />
      )}
      {page.name === 'error' && (
        <ErrorPage code={page.code} go={go} savedCount={saved.size} />
      )}
      {page.name === 'privacy' && (
        <PrivacyPolicyPage go={go} savedCount={saved.size} />
      )}
      {page.name === 'terms' && (
        <TermsOfUsePage go={go} savedCount={saved.size} />
      )}
      {page.name === 'home' && (
        <HomePage
          go={go}
          cars={cars}
          saved={saved}
          toggleSave={toggleSave}
          anchor={page.anchor}
          onBook={(req) => setBooking(req)}
          loading={loading && cars.length === 0}
        />
      )}

      <BookingModal
        open={booking !== null}
        cars={visibleCars}
        bookings={bookings}
        initialType={booking?.type}
        initialCarId={booking?.carId}
        onClose={() => setBooking(null)}
        onSubmit={async (req) => {
          const result = await addBooking(req)
          if (result?.success) {
            toast.success('Booking requested', {
              description: 'We will confirm your slot by email shortly.',
            })
          }
          return result
        }}
      />

      <Toaster position="bottom-right" richColors closeButton />

      {page.name !== 'dashboard' && page.name !== 'error' && booking === null && (
        <MobileCTA onBook={() => setBooking({})} />
      )}
    </ErrorBoundary>
  )
}
