/* eslint-disable react-hooks/refs */
import { useEffect } from 'react'
import { ArrowRight, Star, Users, ShieldCheck, ChevronDown } from 'lucide-react'
import type { Page, BookingRequest } from '@/App'
import { Navbar, Footer } from '@/components/Chrome'
import { CarCard } from '@/components/CarCard'
import { CarCardSkeleton } from '@/components/CarCardSkeleton'
import { Reveal } from '@/components/Reveal'
import { SearchStrip } from '@/components/SearchStrip'
import { Testimonials } from '@/components/Testimonials'
import { FinanceCTA } from '@/components/FinanceCTA'
import { useParallax } from '@/hooks/useScroll'
import type { Car } from '@/data/cars'
import { useLanguage } from '@/lib/i18n'
import useEmblaCarousel from 'embla-carousel-react'
import AutoScroll from 'embla-carousel-auto-scroll'

interface Props {
  go: (p: Page) => void
  cars: Car[]
  saved: Set<string>
  toggleSave: (id: string) => void
  anchor?: string
  loading?: boolean
  onBook: (req: BookingRequest) => void
}

function FeaturedCarousel({ cars, saved, toggleSave, go }: any) {
  const [emblaRef] = useEmblaCarousel(
    { loop: true, dragFree: true, align: 'start' },
    [AutoScroll({ playOnInit: true, speed: 1, stopOnInteraction: false, stopOnMouseEnter: true })]
  )

  return (
    <div className="overflow-hidden w-full cursor-grab active:cursor-grabbing" ref={emblaRef}>
      <div className="flex pl-6 md:pl-12">
        {cars.map((car: Car, i: number) => (
          <div key={`${car.id}-${i}`} className="w-[80vw] sm:w-[45vw] lg:w-[22vw] shrink-0 mr-3 sm:mr-6">
            <CarCard
              car={car}
              index={i}
              saved={saved.has(car.id)}
              onToggleSave={toggleSave}
              onOpen={(id: string) => go({ name: 'detail', id })}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export function HomePage({ go, cars, saved, toggleSave, anchor, onBook, loading }: Props) {
  const { t } = useLanguage()
  const heroImg = useParallax(0.16)
  const headline = useParallax(0.06)
  const showroomImg = useParallax(0.1)
  const processImg = useParallax(0.1)

  useEffect(() => {
    if (anchor) {
      document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [anchor])

  const visibleCars = cars.filter(c => c.status !== 'reserved')
  const makes = [...new Set(visibleCars.map((c) => c.make))]

  const featuredAll = visibleCars.filter((c) => c.featured)
  const displayFeatured = featuredAll.length > 0 ? featuredAll : visibleCars.slice(0, 4)

  return (
    <div className="bg-[#0E1420]">
      {/* ---------------- STACK 1 · HERO (fully visible pre-scroll; search bar fixed at its bottom) ---------------- */}
      <section className="sticky top-0 z-0 flex h-[100svh] flex-col overflow-hidden">
        <div ref={heroImg.ref} className="absolute -inset-y-[12%] inset-x-0 will-change-transform bg-[#0E1420]" style={{ transform: `translateY(${heroImg.offset}px)` }}>
          <img
            src="/cars/hero.png"
            alt="Autonums flagship coupe at blue hour"
            loading="eager"
            fetchPriority="high"
            className="h-full w-full origin-bottom scale-[1.3] object-cover object-bottom"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E1420]/70 via-[#0E1420]/25 to-[#0E1420]/75" />

        <Navbar go={go} variant="overlay" savedCount={saved.size} current="home" />

        {/* content flows in one column — nothing can overlap */}
        <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-center px-6 pt-16 md:pt-24 md:px-12">
          <div>
            <p className="micro-label text-white/70">Curated automobiles — Est. 2011</p>

            <div ref={headline.ref} className="will-change-transform" style={{ transform: `translateY(${headline.offset}px)` }}>
              <h1 className="font-display mt-4 max-w-[900px] text-[11vw] font-semibold leading-[0.94] text-white md:mt-[4vh] md:text-[5.4vw]">
                {t('hero.title')}
              </h1>
            </div>
          </div>

          <div className="mt-8 md:mt-12">
            <p className="micro-label mb-4 text-white/70 md:mb-5 md:text-sm">{t('hero.subtitle')}</p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 md:gap-4">
              <button
                onClick={() => go({ name: 'inventory' })}
                className="w-full sm:w-auto rounded-full bg-white px-8 py-4 text-[14px] font-medium tracking-wide text-[#0E1420] transition-colors duration-200 hover:bg-[#0E1420] hover:text-white md:px-9 md:py-[17px] md:text-[15px]"
              >
                {t('hero.viewInventory')}
              </button>
              <button
                onClick={() => onBook({})}
                className="w-full sm:w-auto rounded-full border border-white/60 px-8 py-4 text-[14px] font-medium tracking-wide text-white transition-colors duration-200 hover:bg-white hover:text-[#0E1420] md:px-9 md:py-[17px] md:text-[15px]"
              >
                {t('car.bookTestDrive')}
              </button>
            </div>

            {/* trust badges — social proof above the fold */}
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4 md:mt-8 md:gap-7">
              {(
                [
                  [Star, '4.9/5', 'Google rating'],
                  [Users, `${visibleCars.length}+`, 'Cars in stock'],
                  [ShieldCheck, '14 years', 'Trusted since 2011'],
                ] as const
              ).map(([Icon, value, label]) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
                    <Icon className="h-[18px] w-[18px] text-white" />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold leading-none text-white md:text-[14px]">{value}</p>
                    <p className="mt-1 text-[11px] leading-none text-white/60 md:mt-0.5 md:text-xs">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* scroll indicator */}
        <button
          onClick={() => document.getElementById('marques')?.scrollIntoView({ behavior: 'smooth' })}
          className="absolute bottom-[132px] left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-1 text-white/50 transition-colors duration-200 hover:text-white md:flex"
          aria-label="Scroll to content"
        >
          <span className="micro-label text-[10px] uppercase tracking-widest">Scroll</span>
          <ChevronDown className="h-4 w-4 animate-bounce" />
        </button>

        {/* search bar — the fixed bottom of the hero, always visible before scrolling */}
        <div id="marques" className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-28 pt-6 sm:pb-6 md:px-12 md:pb-8">
          <SearchStrip go={go} cars={visibleCars} />
        </div>
      </section>

      {/* ---------------- STACK 2 · MARQUE WALL (slides over the hero) ---------------- */}
      <section className="relative z-20 rounded-t-[24px] bg-[#F4F5F7] shadow-[0_-32px_64px_-32px_rgba(14,20,32,0.5)]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="py-12 md:py-16">
            <Reveal>
              <div className="mb-8 flex items-center gap-4 md:mb-10">
                <span className="micro-label text-[#98A2B3]">{t('home.browseByMarque')}</span>
                <span className="h-px flex-1 bg-[#E2E5EA]" />
              </div>
            </Reveal>
            <Reveal>
              <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4">
                {makes.map((m) => (
                  <button
                    key={m}
                    onClick={() => go({ name: 'inventory', make: m })}
                    className="group rounded-full border border-[#E2E5EA] bg-white px-5 py-2.5 transition-all duration-200 hover:border-[#0E1420] hover:bg-[#0E1420] hover:text-white hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1420] focus-visible:ring-offset-2 md:px-8 md:py-3"
                    title={`Browse ${m}`}
                    aria-label={`Browse ${m} inventory`}
                  >
                    <span className="font-display text-[14px] font-medium tracking-wide text-[#0E1420] transition-colors duration-200 group-hover:text-white md:text-[15px]">
                      {m}
                    </span>
                  </button>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------- FEATURED STOCK (same band as stack 2, sits above pinned hero) ---------------- */}
      <section className="relative z-20 bg-[#F4F5F7] pb-24 md:pb-32">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="mb-10 flex items-end justify-between">
            <Reveal>
              <p className="micro-label text-[#98A2B3]">{t('home.featuredStock')}</p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-[#0E1420] md:text-5xl">
                {t('home.thisWeeksArrivals')}
              </h2>
            </Reveal>
            <button
              onClick={() => go({ name: 'inventory' })}
              className="micro-label hidden text-[#0E1420] underline underline-offset-8 transition-opacity duration-200 hover:opacity-60 md:block"
            >
              {t('home.viewAll')} {visibleCars.length}
            </button>
          </div>
        </div>

        {displayFeatured.length > 4 ? (
          <FeaturedCarousel cars={displayFeatured} saved={saved} toggleSave={toggleSave} go={go} />
        ) : (
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {loading
                ? [...Array(4)].map((_, i) => (
                    <Reveal key={i} delay={i * 90}>
                      <CarCardSkeleton />
                    </Reveal>
                  ))
                : displayFeatured.map((car, i) => (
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
        )}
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
                  src="/sections/showroom.jpg"
                  alt="The Autonums showroom floor"
                  loading="lazy"
                  className="aspect-[16/11] w-full object-cover will-change-transform backface-hidden"
                  style={{ transform: `translate3d(0, ${showroomImg.offset}px, 0) scale(1.14)` }}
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
                  src="/sections/process.jpg"
                  alt="Inspection in the Autonums workshop"
                  loading="lazy"
                  className="aspect-[16/11] w-full object-cover will-change-transform backface-hidden"
                  style={{ transform: `translate3d(0, ${processImg.offset}px, 0) scale(1.14)` }}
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
