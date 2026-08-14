import { useMemo, useState, useEffect } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import type { Page } from '@/App'
import { Navbar, Footer } from '@/components/Chrome'
import { CarCard } from '@/components/CarCard'
import { CarCardSkeleton } from '@/components/CarCardSkeleton'
import {
  PRICE_MIN,
  PRICE_MAX,
  fmtPrice,
  type Car,
  type Condition,
} from '@/data/cars'

interface Props {
  go: (p: Page) => void
  cars: Car[]
  saved: Set<string>
  toggleSave: (id: string) => void
  loading?: boolean
  initial?: {
    condition?: Condition
    make?: string
    body?: string
    maxPrice?: number
    onlySaved?: boolean
  }
}

import { useLanguage } from '@/lib/i18n'

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'year'

const BUCKET = 10000
const BUCKETS = Math.ceil(PRICE_MAX / BUCKET)

export function InventoryPage({ go, cars, saved, toggleSave, initial, loading }: Props) {
  const { t } = useLanguage()
  const priceMin = cars.length > 0 ? Math.min(...cars.map(c => c.price)) : PRICE_MIN
  const priceMax = cars.length > 0 ? Math.max(...cars.map(c => c.price)) : PRICE_MAX

  const [condition, setCondition] = useState<'All' | Condition>(initial?.condition ?? 'All')
  const [lo, setLo] = useState(priceMin)
  const [hi, setHi] = useState(initial?.maxPrice ?? priceMax)
  const [makes, setMakes] = useState<Set<string>>(
    new Set(initial?.make ? [initial.make] : []),
  )
  const [bodies, setBodies] = useState<Set<string>>(
    new Set(initial?.body ? [initial.body] : []),
  )
  const [trans, setTrans] = useState<'Any' | 'Automatic' | 'Manual'>('Any')
  const [fuels, setFuels] = useState<Set<string>>(new Set())
  const [onlySaved, setOnlySaved] = useState(initial?.onlySaved ?? false)
  const [sort, setSort] = useState<Sort>('featured')
  const [drawer, setDrawer] = useState(false)

  // Update bounds if cars array changes and expands the bounds
  useEffect(() => {
    setLo(prev => Math.min(prev, priceMin))
    setHi(prev => Math.max(prev, priceMax))
  }, [priceMin, priceMax])

  const toggle = (set: Set<string>, v: string, apply: (s: Set<string>) => void) => {
    const next = new Set(set)
    if (next.has(v)) {
      next.delete(v)
    } else {
      next.add(v)
    }
    apply(next)
  }

  const reset = () => {
    setCondition('All')
    setLo(priceMin)
    setHi(priceMax)
    setMakes(new Set())
    setBodies(new Set())
    setTrans('Any')
    setFuels(new Set())
    setOnlySaved(false)
  }

  const MAKES = useMemo(() => [...new Set(cars.map((c) => c.make))], [cars])
  const BODIES = useMemo(() => [...new Set(cars.map((c) => c.body))], [cars])

  const histogram = useMemo(() => {
    const counts = new Array(BUCKETS).fill(0)
    cars.forEach((c) => {
      counts[Math.min(BUCKETS - 1, Math.floor(c.price / BUCKET))]++
    })
    return counts
  }, [cars])
  const histMax = Math.max(...histogram)

  const filtered = useMemo(() => {
    let list = cars.filter(
      (c) =>
        c.status !== 'reserved' &&
        (condition === 'All' || c.condition === condition) &&
        c.price >= lo &&
        c.price <= hi &&
        (makes.size === 0 || makes.has(c.make)) &&
        (bodies.size === 0 || bodies.has(c.body)) &&
        (trans === 'Any' || c.transmission === trans) &&
        (fuels.size === 0 || fuels.has(c.fuel)) &&
        (!onlySaved || saved.has(c.id)),
    )
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'year') list = [...list].sort((a, b) => b.year - a.year)
    return list
  }, [cars, condition, lo, hi, makes, bodies, trans, fuels, onlySaved, sort, saved])

  /* ---------- filter sidebar content ---------- */
  const filterBody = (
    <div className="space-y-8">
      {/* price histogram + dual slider */}
      <div>
        <p className="micro-label mb-4 text-[#98A2B3]">{t('inventory.filter.priceRange')}</p>
        <div className="flex h-12 items-end gap-[3px]">
          {histogram.map((n, i) => {
            const inRange =
              i * BUCKET >= lo - BUCKET && i * BUCKET < hi
            return (
              <div
                key={i}
                className="flex-1 rounded-sm transition-colors duration-200"
                style={{
                  height: `${Math.max(8, (n / histMax) * 100)}%`,
                  background: inRange ? '#0E1420' : '#DFE2E7',
                }}
              />
            )
          })}
        </div>
        <div className="price-range mt-1">
          <div className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-[#DFE2E7]" />
          <div
            className="absolute top-1/2 h-[2px] -translate-y-1/2 rounded bg-[#0E1420]"
            style={{
              left: `${((lo - priceMin) / (priceMax - priceMin)) * 100}%`,
              right: `${100 - ((hi - priceMin) / (priceMax - priceMin)) * 100}%`,
            }}
          />
          <input
            type="range"
            min={priceMin}
            max={priceMax}
            step={BUCKET}
            value={lo}
            onChange={(e) => setLo(Math.min(Number(e.target.value), hi - 5000))}
            aria-label="Minimum price"
          />
          <input
            type="range"
            min={priceMin}
            max={priceMax}
            step={BUCKET}
            value={hi}
            onChange={(e) => setHi(Math.max(Number(e.target.value), lo + 5000))}
            aria-label="Maximum price"
          />
        </div>
        <div className="mt-2 flex justify-between text-xs font-medium text-[#0E1420] tabular">
          <span>{fmtPrice(lo)}</span>
          <span>{fmtPrice(hi)}</span>
        </div>
      </div>

      {/* marque */}
      <div>
        <p className="micro-label mb-4 text-[#98A2B3]">{t('inventory.filter.marque')}</p>
        <div className="grid grid-cols-2 gap-2.5">
          {MAKES.map((m) => (
            <label
              key={m}
              className="flex cursor-pointer items-center gap-2 text-[13px] text-[#0E1420]"
            >
              <input
                type="checkbox"
                checked={makes.has(m)}
                onChange={() => toggle(makes, m, setMakes)}
                className="h-3.5 w-3.5 accent-[#0E1420]"
              />
              {m}
            </label>
          ))}
        </div>
      </div>

      {/* body type */}
      <div>
        <p className="micro-label mb-4 text-[#98A2B3]">{t('inventory.filter.bodyType')}</p>
        <div className="grid grid-cols-2 gap-2.5">
          {BODIES.map((b) => (
            <label
              key={b}
              className="flex cursor-pointer items-center gap-2 text-[13px] text-[#0E1420]"
            >
              <input
                type="checkbox"
                checked={bodies.has(b)}
                onChange={() => toggle(bodies, b, setBodies)}
                className="h-3.5 w-3.5 accent-[#0E1420]"
              />
              {t(`spec.${b}`)}
            </label>
          ))}
        </div>
      </div>

      {/* transmission */}
      <div>
        <p className="micro-label mb-4 text-[#98A2B3]">{t('inventory.filter.transmission')}</p>
        <div className="flex gap-2">
          {(['Any', 'Automatic', 'Manual'] as const).map((transOption) => (
            <button
              key={transOption}
              onClick={() => setTrans(transOption)}
              className={`rounded-md border px-3 py-1.5 text-xs transition-colors duration-200 ${
                trans === transOption
                  ? 'border-[#0E1420] bg-[#0E1420] text-white'
                  : 'border-[#DFE2E7] text-[#667085] hover:border-[#0E1420]'
              }`}
            >
              {transOption === 'Any' ? t('spec.Any') : t(`spec.${transOption}`)}
            </button>
          ))}
        </div>
      </div>

      {/* fuel */}
      <div>
        <p className="micro-label mb-4 text-[#98A2B3]">{t('inventory.filter.fuel')}</p>
        <div className="flex gap-4">
          {['Petrol', 'Electric'].map((f) => (
            <label
              key={f}
              className="flex cursor-pointer items-center gap-2 text-[13px] text-[#0E1420]"
            >
              <input
                type="checkbox"
                checked={fuels.has(f)}
                onChange={() => toggle(fuels, f, setFuels)}
                className="h-3.5 w-3.5 accent-[#0E1420]"
              />
              {t(`spec.${f}`)}
            </label>
          ))}
        </div>
      </div>

      <button
        onClick={reset}
        className="micro-label text-[#667085] underline underline-offset-4 transition-colors duration-200 hover:text-[#0E1420]"
      >
        {t('inventory.filter.reset')}
      </button>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#11151B]">
      <Navbar go={go} variant="shell" savedCount={saved.size} current="inventory" />

      <main className="px-3 pb-3 md:px-6 md:pb-6">
        <div className="rounded-2xl bg-[#F5F6F8]">
          <div className="flex">
            {/* sidebar — desktop */}
            <aside className="hidden w-[260px] shrink-0 border-r border-[#E6E8EC] p-6 lg:block">
              {filterBody}
            </aside>

            {/* content */}
            <div className="min-w-0 flex-1 p-4 md:p-8">
              {/* header row */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-6">
                  {(['All', 'New', 'Used', 'CPO'] as const).map((condOption) => (
                    <button
                      key={condOption}
                      onClick={() => setCondition(condOption)}
                      className={`relative pb-2 text-sm transition-colors duration-200 ${
                        condition === condOption
                          ? 'font-semibold text-[#0E1420]'
                          : 'text-[#667085] hover:text-[#0E1420]'
                      }`}
                    >
                      {condOption === 'CPO'
                        ? t('nav.cpo')
                        : condOption === 'All'
                        ? t('inventory.filter.all')
                        : condOption === 'New'
                        ? t('inventory.filter.new')
                        : t('inventory.filter.used')}
                      {condition === condOption && (
                        <span className="absolute bottom-0 left-0 h-[2px] w-full bg-[#0E1420]" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-4">
                  <span className="tabular text-sm text-[#667085]">
                    {filtered.length} {t('inventory.cars')}
                  </span>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as Sort)}
                    className="appearance-none rounded-md border border-[#E2E5EA] bg-white px-3 py-2 text-xs text-[#0E1420] outline-none"
                  >
                    <option value="featured">{t('inventory.sort.featured')}</option>
                    <option value="price-asc">{t('inventory.sort.priceLow')}</option>
                    <option value="price-desc">{t('inventory.sort.priceHigh')}</option>
                    <option value="year">{t('inventory.sort.newest')}</option>
                  </select>
                  <button
                    onClick={() => setOnlySaved((v) => !v)}
                    className={`micro-label transition-colors duration-200 ${
                      onlySaved ? 'text-[#2B54E5]' : 'text-[#667085] hover:text-[#0E1420]'
                    }`}
                  >
                    {t('nav.saved')} ({saved.size})
                  </button>
                  <button
                    onClick={() => setDrawer(true)}
                    className="flex items-center gap-2 rounded-md border border-[#E2E5EA] bg-white px-3 py-2 text-xs text-[#0E1420] lg:hidden"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" /> {t('inventory.filter.title')}
                  </button>
                </div>
              </div>

              {/* grid */}
              {loading ? (
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {[...Array(6)].map((_, i) => (
                    <CarCardSkeleton key={i} />
                  ))}
                </div>
              ) : filtered.length > 0 ? (
                <div
                  key={filtered.map((c) => c.id).join(',')}
                  className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {filtered.map((car, i) => (
                    <CarCard
                      key={car.id}
                      car={car}
                      index={i}
                      saved={saved.has(car.id)}
                      onToggleSave={toggleSave}
                      onOpen={(id) => go({ name: 'detail', id })}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center py-32 text-center">
                  <p className="font-display text-2xl font-semibold text-[#0E1420]">
                    {t('inventory.noShowroom')}
                  </p>
                  <p className="mt-3 text-sm text-[#667085]">
                    {t('inventory.noShowroomSub')}
                  </p>
                  <button
                    onClick={reset}
                    className="mt-6 rounded-md bg-[#2B54E5] px-6 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#1F42C4]"
                  >
                    {t('inventory.resetFilters')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* mobile filter drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#0E1420]/50"
            onClick={() => setDrawer(false)}
          />
          <div className="thin-scroll absolute bottom-0 left-0 top-0 w-[300px] overflow-y-auto bg-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <p className="font-display text-lg font-semibold text-[#0E1420]">{t('inventory.filter.title')}</p>
              <button onClick={() => setDrawer(false)} aria-label="Close filters">
                <X className="h-5 w-5 text-[#0E1420]" />
              </button>
            </div>
            {filterBody}
          </div>
        </div>
      )}

      <Footer go={go} />
    </div>
  )
}
