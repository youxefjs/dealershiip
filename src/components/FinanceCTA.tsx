import { ArrowRight, BadgeCheck, Landmark, KeyRound } from 'lucide-react'
import type { Page } from '@/App'
import { Reveal } from '@/components/Reveal'

interface Props {
  go: (p: Page) => void
  onBook: () => void
}

const STEPS = [
  { icon: BadgeCheck, title: 'Soft credit check', text: 'Pre-approval in minutes — no impact on your score.' },
  { icon: Landmark, title: 'Tailored terms', text: '12–60 month plans from 4.9% APR, shaped around you.' },
  { icon: KeyRound, title: 'Drive away', text: 'Sign at the showroom or remotely. Same-day handover.' },
]

export function FinanceCTA({ go, onBook }: Props) {
  return (
    <section className="relative z-30 border-t border-[#EEF0F3] bg-[#F4F5F7]">
      <div className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-32">
        <div className="grid grid-cols-1 gap-14 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-5">
            <Reveal>
              <p className="micro-label text-[#98A2B3]">Financing</p>
              <h2 className="font-display mt-3 text-3xl font-semibold leading-[1.02] text-[#0E1420] md:text-5xl">
                Know your number before you visit.
              </h2>
              <p className="mt-6 max-w-[420px] text-[15px] leading-relaxed text-[#667085]">
                Most of our drivers arrange finance before they ever step into the showroom.
                A two-minute pre-approval tells you exactly where you stand.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={onBook}
                  className="rounded-full bg-[#2B54E5] px-7 py-3 text-[13px] font-medium tracking-wide text-white transition-colors duration-200 hover:bg-[#1F42C4]"
                >
                  Get pre-approved
                </button>
                <button
                  onClick={() => go({ name: 'inventory' })}
                  className="group flex items-center gap-2 rounded-full border border-[#C4CAD2] px-7 py-3 text-[13px] font-medium tracking-wide text-[#0E1420] transition-colors duration-200 hover:border-[#0E1420]"
                >
                  Browse within budget
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            </Reveal>
          </div>

          <div className="md:col-span-7">
            <ol className="flex h-full flex-col justify-center divide-y divide-[#E6E8EC] border-y border-[#E6E8EC]">
              {STEPS.map((s, i) => (
                <Reveal key={s.title} delay={i * 90}>
                  <li className="flex items-start gap-5 py-7 first:pt-0 last:pb-0 md:items-center">
                    <span className="micro-label w-8 shrink-0 pt-1 text-[#98A2B3] md:pt-0">0{i + 1}</span>
                    <s.icon className="mt-1 h-5 w-5 shrink-0 text-[#0E1420] md:mt-0" strokeWidth={1.6} />
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#0E1420]">{s.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#667085]">{s.text}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
            <p className="mt-6 text-[11px] leading-relaxed text-[#98A2B3]">
              Representative example: 4.9% APR, 20% deposit, 48 months. Finance subject to status. Terms apply.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
