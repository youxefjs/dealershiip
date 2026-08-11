import { Phone, CalendarCheck } from 'lucide-react'

interface Props {
  onBook: () => void
}

/** Sticky bottom action bar — mobile only, thumb-reach distance. */
export function MobileCTA({ onBook }: Props) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#E6E8EC] bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md md:hidden">
      <div className="grid grid-cols-2 gap-3">
        <a
          href="tel:+12125550184"
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#C4CAD2] text-[13px] font-medium text-[#0E1420] transition-colors duration-200 active:bg-[#F4F5F7]"
        >
          <Phone className="h-4 w-4" strokeWidth={1.8} />
          Call sales
        </a>
        <button
          onClick={onBook}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#2B54E5] text-[13px] font-medium text-white transition-colors duration-200 active:bg-[#1F42C4]"
        >
          <CalendarCheck className="h-4 w-4" strokeWidth={1.8} />
          Book a visit
        </button>
      </div>
    </div>
  )
}
