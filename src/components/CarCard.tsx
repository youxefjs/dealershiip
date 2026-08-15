import { Heart, Gauge, Users, Fuel } from 'lucide-react'
import type { Car } from '@/data/cars'
import { fmtPrice, fmtMiles } from '@/data/cars'
import { useLanguage } from '@/lib/i18n'

interface Props {
  car: Car
  index?: number
  saved: boolean
  onToggleSave: (id: string) => void
  onOpen: (id: string) => void
}

export function CarCard({ car, index = 0, saved, onToggleSave, onOpen }: Props) {
  const { t } = useLanguage()
  return (
    <article
      className="card-in group cursor-pointer overflow-hidden rounded-xl border border-[#E6E8EC] bg-white transition-shadow duration-300 hover:shadow-[0_12px_32px_-16px_rgba(14,20,32,0.25)]"
      style={{ animationDelay: `${Math.min(index, 11) * 24}ms` }}
      onClick={() => onOpen(car.id)}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#EDEFF2]">
        <img
          src={car.image}
          onError={(e) => {
            e.currentTarget.src =
              'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop'
          }}
          alt={`${car.make} ${car.model}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <button
          aria-label="Save car"
          onClick={(e) => {
            e.stopPropagation()
            onToggleSave(car.id)
          }}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform duration-200 hover:scale-110"
        >
          <Heart
            className={`h-4 w-4 transition-colors duration-200 ${
              saved ? 'fill-[#2B54E5] text-[#2B54E5]' : 'text-[#0E1420]'
            }`}
            strokeWidth={1.5}
          />
        </button>
        {car.status === 'sold' && (
          <div className="absolute left-3 top-3 rounded px-2 py-1 bg-[#D92D20] text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
            {t('dashboard.inv.btn.sold')}
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[13px] sm:text-[15px] font-semibold leading-tight text-[#0E1420]">
              {car.make} {car.model}
            </h3>
            <p className="micro-label mt-1.5 text-[#98A2B3] text-[9px] sm:text-[11px]">
              {car.year} · {car.condition === 'CPO' ? t('nav.cpo') : car.condition === 'New' ? t('inventory.filter.new') : t('inventory.filter.used')}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 sm:gap-4 text-[#667085]">
          <span className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs">
            <Gauge className="h-3 sm:h-3.5 w-3 sm:w-3.5" strokeWidth={1.5} />
            {fmtMiles(car.mileage)}
          </span>
          <span className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs">
            <Users className="h-3 sm:h-3.5 w-3 sm:w-3.5" strokeWidth={1.5} />
            {car.seats}
          </span>
          <span className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs">
            <Fuel className="h-3 sm:h-3.5 w-3 sm:w-3.5" strokeWidth={1.5} />
            {t(`spec.${car.fuel}`)}
          </span>
        </div>

        <div className="mt-3 flex items-baseline justify-between border-t border-[#EEF0F3] pt-3">
          <span className="micro-label text-[9px] sm:text-[11px] text-[#98A2B3]">{t(`spec.${car.body}`)}</span>
          <span className="tabular text-[13px] sm:text-[15px] font-bold text-[#0E1420]">
            {fmtPrice(car.price)}
          </span>
        </div>
      </div>
    </article>
  )
}
