import { Star, Quote } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { useLanguage } from '@/lib/i18n'

export function Testimonials() {
  const { t } = useLanguage()

  const REVIEWS = [
    {
      name: t('testimonials.r1.name'),
      car: 'Porsche 911 Carrera S',
      text: t('testimonials.r1.text'),
      stars: 5,
    },
    {
      name: t('testimonials.r2.name'),
      car: 'Range Rover Autobiography',
      text: t('testimonials.r2.text'),
      stars: 5,
    },
    {
      name: t('testimonials.r3.name'),
      car: 'Mercedes-AMG GT',
      text: t('testimonials.r3.text'),
      stars: 5,
    },
  ]

  return (
    <section className="relative z-30 border-t border-[#EEF0F3] bg-white">
      <div className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-32">
        <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <p className="micro-label text-[#98A2B3]">{t('testimonials.subtitle')}</p>
            <h2 className="font-display mt-3 max-w-[560px] text-3xl font-semibold leading-[1.02] text-[#0E1420] md:text-5xl">
              {t('testimonials.title')}
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <div className="flex items-center gap-4">
              <div className="flex gap-0.5" aria-label="4.9 out of 5 stars">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[#0E1420] text-[#0E1420]" />
                ))}
              </div>
              <p className="text-sm text-[#667085]">
                <span className="tabular font-semibold text-[#0E1420]">4.9</span> {t('testimonials.rating')}
              </p>
            </div>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[#E6E8EC] bg-[#E6E8EC] md:grid-cols-3">
          {REVIEWS.map((r, i) => (
            <Reveal key={r.name} delay={i * 90} className="bg-white">
              <figure className="flex h-full flex-col p-8 md:p-10">
                <Quote className="h-5 w-5 text-[#C4CAD2]" />
                <blockquote className="mt-6 flex-1 text-[15px] leading-relaxed text-[#3B4351]">
                  {r.text}
                </blockquote>
                <figcaption className="mt-8 border-t border-[#EEF0F3] pt-5">
                  <p className="text-sm font-semibold text-[#0E1420]">{r.name}</p>
                  <p className="micro-label mt-1.5 text-[#98A2B3]">{r.car}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
