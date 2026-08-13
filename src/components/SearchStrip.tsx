import { useState } from 'react'
import type { Page } from '@/App'
import type { Car, Condition } from '@/data/cars'

interface Props {
  go: (p: Page) => void
  cars: Car[]
}

const selectCls =
  'w-full appearance-none rounded-lg border border-[#E2E5EA] bg-white px-4 py-3 text-sm text-[#0E1420] outline-none transition-[border-color,box-shadow] duration-200 hover:border-[#C4CAD2] focus:border-[#2B54E5] focus:ring-2 focus:ring-[#2B54E5]/15'

export function SearchStrip({ go, cars }: Props) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [tab, setTab] = useState<'All' | Condition>('All')
  const [make, setMake] = useState('Any marque')
  const [body, setBody] = useState('Any body')
  const [budget, setBudget] = useState('Any budget')

  const makes = [...new Set(cars.map((c) => c.make))]

  const search = () => {
    go({
      name: 'inventory',
      condition: tab === 'All' ? undefined : tab,
      make: make === 'Any marque' ? undefined : make,
      body: body === 'Any body' ? undefined : body,
      maxPrice:
        budget === 'Any budget' ? undefined : Number(budget.replace(/[^0-9]/g, '')) * 1000,
    })
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/50 bg-white/95 shadow-[0_32px_80px_-32px_rgba(14,20,32,0.55)] backdrop-blur-md">
      {/* live stock counter — trust cue, keeps the bar honest */}
      <div className="flex items-center justify-between gap-4 px-5 pt-4 md:px-6">
        <div className="flex gap-5 md:gap-7" role="tablist" aria-label="Stock condition">
          {(['All', 'New', 'Used', 'CPO'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`relative min-h-[44px] pb-1 text-sm transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B54E5]/40 ${
                tab === t ? 'font-semibold text-[#0E1420]' : 'text-[#667085] hover:text-[#0E1420]'
              }`}
            >
              {t === 'CPO' ? 'Certified' : t}
              {tab === t && (
                <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-[#0E1420]" />
              )}
            </button>
          ))}
        </div>
        <p className="micro-label hidden text-[#98A2B3] sm:block">
          <span className="tabular font-semibold text-[#0E1420]">{cars.length}</span>
          &nbsp;vehicles in stock
        </p>
      </div>

      <div className="md:hidden px-5 pb-5 pt-3">
        {!isExpanded ? (
          <button
            onClick={() => setIsExpanded(true)}
            className="w-full min-h-[48px] rounded-lg bg-[#2B54E5] px-10 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#1F42C4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B54E5]/40 focus-visible:ring-offset-2 flex items-center justify-center gap-2"
          >
            <span>Search Inventory</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        ) : null}
      </div>

      <form
        className={`grid grid-cols-1 gap-3 px-5 pb-5 pt-3 md:grid-cols-[1fr_1fr_1fr_auto] md:px-6 md:pb-6 ${!isExpanded ? 'hidden md:grid' : 'grid'}`}
        onSubmit={(e) => {
          e.preventDefault()
          search()
        }}
      >
        <label className="sr-only" htmlFor="ss-make">Marque</label>
        <select id="ss-make" className={selectCls} value={make} onChange={(e) => setMake(e.target.value)}>
          <option>Any marque</option>
          {makes.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <label className="sr-only" htmlFor="ss-body">Body type</label>
        <select id="ss-body" className={selectCls} value={body} onChange={(e) => setBody(e.target.value)}>
          <option>Any body</option>
          {['Sedan', 'Coupe', 'SUV', 'Hatchback', 'Wagon'].map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
        <label className="sr-only" htmlFor="ss-budget">Budget</label>
        <select id="ss-budget" className={selectCls} value={budget} onChange={(e) => setBudget(e.target.value)}>
          <option>Any budget</option>
          <option>Under $30k</option>
          <option>Under $50k</option>
          <option>Under $80k</option>
          <option>Under $130k</option>
        </select>
        <button
          type="submit"
          className="min-h-[48px] rounded-lg bg-[#2B54E5] px-10 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#1F42C4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B54E5]/40 focus-visible:ring-offset-2"
        >
          Search
        </button>
      </form>
    </div>
  )
}
