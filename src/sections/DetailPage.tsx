import { useState } from 'react'
import { ArrowLeft, Heart, Gauge, Users, Fuel, Cog } from 'lucide-react'
import type { Page } from '@/App'
import { Navbar, Footer } from '@/components/Chrome'
import { CarCard } from '@/components/CarCard'
import { CARS, fmtPrice, fmtMiles, type Car } from '@/data/cars'
import { useLanguage } from '@/lib/i18n'

interface Props {
  go: (p: Page) => void
  id: string
  cars: Car[]
  saved: Set<string>
  toggleSave: (id: string) => void
  onBook: (carId: string) => void
}

type Tab = 'overview' | 'specs' | 'history'

export function DetailPage({ go, id, cars, saved, toggleSave, onBook }: Props) {
  const { t } = useLanguage()
  const car = cars.find((c) => c.id === id) ?? cars[0] ?? CARS[0]
  const [tab, setTab] = useState<Tab>('overview')
  const isSaved = saved.has(car.id)

  const visibleCars = cars.filter((c) => c.status !== 'reserved')
  const related = visibleCars
    .filter((c) => c.id !== car.id && c.body === car.body)
    .concat(visibleCars.filter((c) => c.id !== car.id && c.body !== car.body))
    .slice(0, 3)

  const specGrid: [string, string][] = [
    [t('car.year'), String(car.year)],
    [t('car.mileage'), fmtMiles(car.mileage)],
    [t('car.power'), `${car.power} hp`],
    [t('car.drivetrain'), t(`spec.${car.drivetrain}`)],
    [t('car.transmission'), t(`spec.${car.transmission}`)],
    [t('car.fuel'), t(`spec.${car.fuel}`)],
    [t('car.seats'), String(car.seats)],
    [t('car.body'), t(`spec.${car.body}`)],
  ]

  return (
    <div className="min-h-screen bg-[#11151B]">
      <Navbar go={go} variant="shell" savedCount={saved.size} current="inventory" />

      <main className="px-3 pb-3 md:px-6 md:pb-6">
        <div className="rounded-2xl bg-[#F5F6F8] p-4 md:p-10">
          <button
            onClick={() => go({ name: 'inventory' })}
            className="micro-label flex items-center gap-2 text-[#667085] transition-colors duration-200 hover:text-[#0E1420]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {t('footer.allVehicles')}
          </button>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* left — media + tabs */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-xl bg-white shadow-sm">
                <img
                  src={car.image}
                  onError={(e) => {
                    e.currentTarget.src =
                      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop'
                  }}
                  alt={`${car.make} ${car.model}`}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>

              <div className="mt-8">
                <div className="flex gap-6 border-b border-[#E2E5EA]">
                  {(
                    [
                      ['overview', t('detail.overview')],
                      ['specs', t('detail.specs')],
                      ['history', t('detail.history')],
                    ] as [Tab, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setTab(key)}
                      className={`relative pb-3 text-sm transition-colors duration-200 ${
                        tab === key
                          ? 'font-semibold text-[#0E1420]'
                          : 'text-[#667085] hover:text-[#0E1420]'
                      }`}
                    >
                      {label}
                      {tab === key && (
                        <span className="absolute bottom-0 left-0 h-[2px] w-full bg-[#0E1420]" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="card-in mt-6" key={tab}>
                  {tab === 'overview' && (
                    <div className="max-w-[52ch] space-y-4">
                      <p className="text-[15px] leading-relaxed text-[#3A4556]">{car.blurb}</p>
                      <p className="text-[15px] leading-relaxed text-[#3A4556]">
                        Every Autonums car passes a 212-point inspection, is detailed to
                        concours standard, and ships with a full digital dossier — service
                        records, paint readings, and provenance.
                      </p>
                    </div>
                  )}
                  {tab === 'specs' && (
                    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#E2E5EA] bg-[#E2E5EA] md:grid-cols-4">
                      {specGrid.map(([k, v]) => (
                        <div key={k} className="bg-white p-4">
                          <p className="micro-label text-[#98A2B3]">{k}</p>
                          <p className="tabular mt-2 text-sm font-semibold text-[#0E1420]">{v}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {tab === 'history' && (
                    <div className="space-y-3">
                      {[
                        ['212-point inspection', 'Passed — no advisories'],
                        ['Ownership', car.condition === 'New' ? 'Unregistered' : 'Single previous owner'],
                        ['Service record', 'Full main-dealer history, digitised'],
                        ['Paint & panels', 'Original throughout, readings on file'],
                      ].map(([k, v]) => (
                        <div
                          key={k}
                          className="flex items-center justify-between border-b border-[#EEF0F3] pb-3"
                        >
                          <span className="text-sm text-[#667085]">{k}</span>
                          <span className="text-sm font-medium text-[#0E1420]">{v}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* right — purchase column */}
            <div className="lg:col-span-5">
              <p className="micro-label text-[#98A2B3]">
                {car.condition === 'CPO' ? t('nav.cpo') : car.condition === 'New' ? t('inventory.filter.new') : t('inventory.filter.used')} · {car.year}
              </p>
              <h1 className="font-display mt-3 text-4xl font-semibold leading-[1.0] text-[#0E1420] md:text-5xl">
                {car.make}
                <br />
                {car.model}
              </h1>
              <p className="tabular mt-6 text-3xl font-bold text-[#0E1420]">
                {fmtPrice(car.price)}
              </p>

              <div className="mt-6 flex items-center gap-5 text-sm text-[#667085]">
                <span className="flex items-center gap-1.5">
                  <Gauge className="h-4 w-4" strokeWidth={1.5} />
                  {fmtMiles(car.mileage)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Cog className="h-4 w-4" strokeWidth={1.5} />
                  {t(`spec.${car.transmission}`)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4" strokeWidth={1.5} />
                  {car.seats}
                </span>
                <span className="flex items-center gap-1.5">
                  <Fuel className="h-4 w-4" strokeWidth={1.5} />
                  {t(`spec.${car.fuel}`)}
                </span>
              </div>

              <div className="mt-8 space-y-3">
                <button
                  onClick={() => car.status !== 'sold' && onBook(car.id)}
                  disabled={car.status === 'sold'}
                  className={`w-full rounded-md py-3.5 text-sm font-medium text-white transition-colors duration-200 ${
                    car.status === 'sold'
                      ? 'bg-[#98A2B3] cursor-not-allowed'
                      : 'bg-[#2B54E5] hover:bg-[#1F42C4]'
                  }`}
                >
                  {car.status === 'sold' ? t('dashboard.inv.btn.sold') : t('car.bookTestDrive')}
                </button>
                <button
                  onClick={() => toggleSave(car.id)}
                  className="flex w-full items-center justify-center gap-2 rounded-md border border-[#DFE2E7] py-3.5 text-sm font-medium text-[#0E1420] transition-colors duration-200 hover:border-[#0E1420]"
                >
                  <Heart
                    className={`h-4 w-4 ${isSaved ? 'fill-[#2B54E5] text-[#2B54E5]' : ''}`}
                    strokeWidth={1.5}
                  />
                  {isSaved ? t('garage.saved') : t('garage.save')}
                </button>
              </div>

              <p className="micro-label mt-6 text-center text-[#98A2B3]">
                {t('garage.refundable')}
              </p>
            </div>
          </div>

          {/* related */}
          <div className="mt-20">
            <p className="micro-label text-[#98A2B3]">{t('garage.related')}</p>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {related.map((c, i) => (
                <CarCard
                  key={c.id}
                  car={c}
                  index={i}
                  saved={saved.has(c.id)}
                  onToggleSave={toggleSave}
                  onOpen={(cid) => go({ name: 'detail', id: cid })}
                />
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer go={go} />
    </div>
  )
}
