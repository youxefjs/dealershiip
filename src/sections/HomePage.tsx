import { useEffect } from 'react'
import { ArrowUpRight, ArrowRight } from 'lucide-react'
import type { Page, BookingRequest } from '@/App'
import { Navbar, Footer } from '@/components/Chrome'
import { CarCard } from '@/components/CarCard'
import { Reveal } from '@/components/Reveal'
import { SearchStrip } from '@/components/SearchStrip'
import { Testimonials } from '@/components/Testimonials'
import { FinanceCTA } from '@/components/FinanceCTA'
import { useParallax } from '@/hooks/useScroll'
import type { Car } from '@/data/cars'

interface Props {
  go: (p: Page) => void
  cars: Car[]
  saved: Set<string>
  toggleSave: (id: string) => void
  anchor?: string
  onBook: (req: BookingRequest) => void
}

export function HomePage({ go, cars, saved, toggleSave, anchor, onBook }: Props) {
  const heroImg = useParallax(0.16)
  const headline = useParallax(0.06)
  const showroomImg = useParallax(0.1)
  const processImg = useParallax(0.1)

  useEffect(() => {
    if (anchor) {
      document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [anchor])

  const makes = [...new Set(cars.map((c) => c.make))]
  const featured = cars
    .filter((c) => ['porsche-911', 'audi-rs6', 'tesla-model-3'].includes(c.id))
    .concat(cars.filter((c) => !['porsche-911', 'audi-rs6', 'tesla-model-3'].includes(c.id)))
    .slice(0, 3)

  return (
    <div className="bg-[#0E1420]">
      {/* ---------------- STACK 1 · HERO (fully visible pre-scroll; search bar fixed at its bottom) ---------------- */}
      <section className="sticky top-0 z-0 flex h-[100svh] flex-col overflow-hidden">
        <div ref={heroImg.ref} className="absolute -inset-y-[12%] inset-x-0 will-change-transform bg-[#0E1420]" style={{ transform: `translateY(${heroImg.offset}px)` }}>
          <img
            src="https://images.unsplash.com/photo-1617814076367-b759c7d7e738?q=80&w=2070&auto=format&fit=crop"
            onError={(e) => { e.currentTarget.src = '/cars/hero.png' }}
            alt="Autonums flagship coupe at blue hour"
            loading="eager"
            fetchPriority="high"
            className="hero-pan h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E1420]/45 via-transparent to-[#0E1420]/60" />

        <Navbar go={go} variant="overlay" savedCount={saved.size} current="home" />

        {/* content flows in one column — nothing can overlap */}
        <div className="relative z-10 flex min-h-0 flex-1 flex-col px-6 pt-24 md:px-12">
          <p className="micro-label text-white/70">Curated automobiles — Est. 2011</p>

          <div ref={headline.ref} className="will-change-transform" style={{ transform: `translateY(${headline.offset}px)` }}>
            <h1 className="font-display mt-[4vh] max-w-[900px] text-[9.5vw] font-semibold leading-[0.94] text-white md:text-[5.4vw]">
              The right car,
              <br />
              nothing else.
            </h1>
          </div>

          <div className="mt-8 md:mt-10">
            <p className="micro-label mb-5 text-white/70">New · Used · Certified pre-owned</p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => go({ name: 'inventory' })}
                className="rounded-full bg-white px-7 py-3 text-[13px] font-medium tracking-wide text-[#0E1420] transition-colors duration-200 hover:bg-[#0E1420] hover:text-white"
              >
                Browse the inventory
              </button>
              <button
                onClick={() => onBook({})}
                className="rounded-full border border-white/60 px-7 py-3 text-[13px] font-medium tracking-wide text-white transition-colors duration-200 hover:bg-white hover:text-[#0E1420]"
              >
                Book a test drive
              </button>
            </div>
          </div>
        </div>

        {/* search bar — the fixed bottom of the hero, always visible before scrolling */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-6 pt-6 md:px-12 md:pb-8">
          <SearchStrip go={go} cars={cars} />
        </div>
      </section>

      {/* ---------------- STACK 2 · MARQUE WALL (slides over the hero) ---------------- */}
      <section className="relative z-20 rounded-t-[24px] bg-[#F4F5F7] shadow-[0_-32px_64px_-32px_rgba(14,20,32,0.5)]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="py-20 md:py-28">
            <Reveal>
              <p className="micro-label mb-10 text-center text-[#98A2B3]">Browse by marque</p>
            </Reveal>
            <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
              {makes.map((m, i) => (
                <Reveal key={m} delay={(i % 4) * 60}>
                  <button
                    onClick={() => go({ name: 'inventory', make: m })}
                    className="group flex w-full items-center justify-center gap-2"
                  >
                    <span className="font-display text-lg font-medium text-[#98A2B3] transition-colors duration-200 group-hover:text-[#0E1420] md:text-xl">
                      {m}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#C4CAD2] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[#0E1420]" />
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- FEATURED STOCK (same band as stack 2, sits above pinned hero) ---------------- */}
      <section className="relative z-20 bg-[#F4F5F7] pb-24 md:pb-32">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="mb-10 flex items-end justify-between">
            <Reveal>
              <p className="micro-label text-[#98A2B3]">Featured stock</p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-[#0E1420] md:text-5xl">
                This week&apos;s arrivals
              </h2>
            </Reveal>
            <button
              onClick={() => go({ name: 'inventory' })}
              className="micro-label hidden text-[#0E1420] underline underline-offset-8 transition-opacity duration-200 hover:opacity-60 md:block"
            >
              View all {cars.length}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {featured.map((car, i) => (
              <Reveal key={car.id} delay={i * 90}>
                <CarCard
                  car={car}
                  index={i}
                  saved={saved.has(car.id)}
                  onToggleSave={toggleSave}
                  onOpen={(id) => go({ name: 'detail', id })}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- STACK 3 · WHY US / EXPERIENCE (slides over stack 2) ---------------- */}
      <section className="relative z-30 rounded-t-[24px] bg-white shadow-[0_-32px_64px_-32px_rgba(14,20,32,0.4)]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-6 py-24 md:grid-cols-12 md:px-12 md:py-36">
          <div className="md:col-span-6">
            <Reveal>
              <p className="micro-label text-[#98A2B3]">Beyond the drive</p>
              <h2 className="font-display mt-5 text-4xl font-semibold leading-[1.0] text-[#0E1420] md:text-6xl">
                Not every car
                <br />
                makes the cut.
              </h2>
              <p className="mt-6 max-w-[46ch] text-[15px] leading-relaxed text-[#667085]">
                We believe buying a car should feel considered, not complicated. Our collection
                is built around carefully selected vehicles, transparent information, and a
                straightforward experience from the first visit to the final drive.
              </p>
              <button
                onClick={() => onBook({ type: 'visit' })}
                className="mt-8 flex items-center gap-2 rounded-full bg-[#0E1420] px-7 py-3 text-[13px] font-medium text-white transition-colors duration-200 hover:bg-[#2B54E5]"
              >
                Visit our showroom <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </Reveal>
          </div>

          <div className="md:col-span-6">
            <Reveal delay={120}>
              <div ref={showroomImg.ref} className="overflow-hidden rounded-xl">
                <img
                  src="https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=2070&auto=format&fit=crop"
                  onError={(e) => { e.currentTarget.src = '/sections/showroom.jpg' }}
                  alt="The Autonums showroom floor"
                  className="aspect-[16/11] w-full scale-[1.14] object-cover will-change-transform"
                  style={{ transform: `scale(1.14) translateY(${showroomImg.offset}px)` }}
                />
              </div>
            </Reveal>
            <div className="mt-10 space-y-0 border-t border-[#EEF0F3]">
              {(
                [
                  ['01', 'Curated inventory', 'A focused selection of vehicles chosen for their condition, specification, and character.'],
                  ['02', 'Clear information', "Know what you're looking at before you arrive. Straightforward pricing, specifications, and vehicle history."],
                  ['03', 'Personal service', 'Take your time, ask questions, and experience the vehicle properly. No pressure. Just the right car.'],
                ] as const
              ).map(([n, t, d], i) => (
                <Reveal key={n} delay={i * 90}>
                  <div className="flex gap-6 border-b border-[#EEF0F3] py-6">
                    <span className="micro-label pt-1 text-[#C4CAD2]">{n}</span>
                    <div>
                      <p className="font-display text-lg font-semibold text-[#0E1420]">{t}</p>
                      <p className="mt-1.5 max-w-[44ch] text-sm leading-relaxed text-[#667085]">{d}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- TRUST + FINANCE (finish the white band before the dark stack) ---------------- */}
      <div className="relative z-30 bg-white">
        <Testimonials />
        <FinanceCTA go={go} onBook={() => onBook({ type: 'visit' })} />
      </div>

      {/* ---------------- STACK 4 · OUR STANDARD (slides over stack 3) ---------------- */}
      <section id="standard" className="relative z-40 rounded-t-[24px] bg-[#11151B] text-white shadow-[0_-32px_64px_-32px_rgba(0,0,0,0.6)]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-6 py-24 md:grid-cols-12 md:px-12 md:py-36">
          <div className="order-2 md:order-1 md:col-span-6">
            <Reveal delay={120}>
              <div ref={processImg.ref} className="overflow-hidden rounded-xl">
                <img
                  src="https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?q=80&w=2074&auto=format&fit=crop"
                  onError={(e) => { e.currentTarget.src = '/sections/process.jpg' }}
                  alt="Inspection in the Autonums workshop"
                  className="aspect-[16/11] w-full object-cover will-change-transform"
                  style={{ transform: `scale(1.14) translateY(${processImg.offset}px)` }}
                />
              </div>
            </Reveal>
            <div id="process" className="mt-10 space-y-0 border-t border-white/10">
              {(
                [
                  ['01', 'Inspected', 'Every vehicle receives a detailed condition check before joining our collection.'],
                  ['02', 'Verified', 'Vehicle specifications and history are reviewed for complete transparency.'],
                  ['03', 'Prepared', 'Every car is professionally prepared and ready for its next journey.'],
                ] as const
              ).map(([n, t, d], i) => (
                <Reveal key={n} delay={i * 90}>
                  <div className="flex gap-6 border-b border-white/10 py-6">
                    <span className="micro-label pt-1 text-white/30">{n}</span>
                    <div>
                      <p className="font-display text-lg font-semibold text-white">{t}</p>
                      <p className="mt-1.5 max-w-[44ch] text-sm leading-relaxed text-white/55">{d}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="order-1 md:order-2 md:col-span-6">
            <Reveal>
              <p className="micro-label text-white/40">Behind every vehicle</p>
              <h2 className="font-display mt-5 text-4xl font-semibold leading-[1.0] md:text-6xl">
                Confidence
                <br />
                comes standard.
              </h2>
              <p className="mt-6 max-w-[46ch] text-[15px] leading-relaxed text-white/60">
                Every vehicle deserves a closer look. We take the time to inspect the details,
                verify the essentials, and present every car honestly — so you can make your
                decision with confidence.
              </p>
              <button
                onClick={() => document.getElementById('process')?.scrollIntoView({ behavior: 'smooth' })}
                className="mt-8 flex items-center gap-2 rounded-full bg-white px-7 py-3 text-[13px] font-medium text-[#0E1420] transition-colors duration-200 hover:bg-[#2B54E5] hover:text-white"
              >
                Our process <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------- STACK 5 · FOOTER ---------------- */}
      <div className="relative z-50 bg-[#0E1420]">
        <Footer go={go} />
      </div>
    </div>
  )
}
