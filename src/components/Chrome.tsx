import { Heart, Phone, Mail, MapPin, Clock, Menu, X } from 'lucide-react'
import type { Page } from '@/App'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useState } from 'react'
import { useLanguage } from '@/lib/i18n'

interface NavProps {
  go: (p: Page) => void
  variant: 'overlay' | 'shell'
  savedCount: number
  current: string
}

const NAV_LINKS = [
  ['nav.inventory', 'inventory'],
  ['nav.new', 'new'],
  ['nav.cpo', 'cpo'],
  ['nav.about', 'about'],
  ['nav.dashboard', 'dashboard'],
] as const

export function Navbar({ go, variant, savedCount, current }: NavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { lang, setLang, t } = useLanguage()
  const overlay = variant === 'overlay'
  const text = overlay ? 'text-white' : 'text-white'
  
  return (
    <>
      <header
        className={
          overlay
            ? 'absolute inset-x-0 top-0 z-50'
            : 'relative z-50'
        }
      >
        <div className="flex items-center justify-between px-6 py-5 md:px-12">
          <button
            onClick={() => go({ name: 'home' })}
            className={`font-display text-[24px] font-semibold ${text}`}
          >
            Autonums<span className="text-[#2B54E5]">.</span>
          </button>

          <nav className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map(([label, key]) => (
              <button
                key={key}
                onClick={() =>
                  key === 'inventory'
                    ? go({ name: 'inventory' })
                    : key === 'about'
                      ? go({ name: 'home', anchor: 'standard' })
                      : key === 'dashboard'
                        ? go({ name: 'dashboard' })
                        : go({ name: 'inventory', condition: key === 'new' ? 'New' : 'CPO' })
                }
                className={`micro-label ${text} opacity-80 transition-opacity duration-200 hover:opacity-100 ${
                  current === key ? 'opacity-100 underline underline-offset-8' : ''
                }`}
              >
                <TextRoll>{t(label)}</TextRoll>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1 rounded-full bg-white/10 p-1 backdrop-blur mr-2">
              {(['EN', 'FR', 'AR'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-2 py-1 rounded-full text-[10px] font-bold tracking-wider transition-colors ${
                    lang === l ? 'bg-white text-[#0E1420]' : 'text-white hover:bg-white/20'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <button
              onClick={() => go({ name: 'inventory', onlySaved: true })}
              aria-label="Saved cars"
              className={`relative flex h-9 w-9 items-center justify-center rounded-full ${
                overlay ? 'bg-white/10 backdrop-blur' : 'bg-white/10'
              } transition-colors duration-200 hover:bg-white/20`}
            >
              <Heart className="h-4 w-4 text-white" strokeWidth={1.5} />
              {savedCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2B54E5] px-1 text-[10px] font-semibold text-white tabular">
                  {savedCount}
                </span>
              )}
            </button>
            
            <button
              onClick={() => setMobileMenuOpen(true)}
              className={`md:hidden relative flex h-9 w-9 items-center justify-center rounded-full ${
                overlay ? 'bg-white/10 backdrop-blur' : 'bg-white/10'
              } transition-colors duration-200 hover:bg-white/20`}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4 text-white" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] bg-[#0E1420] flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-5">
              <button
                onClick={() => { setMobileMenuOpen(false); go({ name: 'home' }) }}
                className="font-display text-[24px] font-semibold text-white"
              >
                Autonums<span className="text-[#2B54E5]">.</span>
              </button>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-colors duration-200 hover:bg-white/20"
                aria-label="Close menu"
              >
                <X className="h-5 w-5 text-white" strokeWidth={1.5} />
              </button>
            </div>
            
            <nav className="flex flex-col gap-6 px-6 pt-12 flex-1">
              {NAV_LINKS.map(([label, key]) => (
                <button
                  key={key}
                  onClick={() => {
                    setMobileMenuOpen(false)
                    key === 'inventory'
                      ? go({ name: 'inventory' })
                      : key === 'about'
                        ? go({ name: 'home', anchor: 'standard' })
                        : key === 'dashboard'
                          ? go({ name: 'dashboard' })
                          : go({ name: 'inventory', condition: key === 'new' ? 'New' : 'CPO' })
                  }}
                  className={`text-left font-display text-4xl font-medium text-white transition-opacity ${
                    current === key ? 'text-[#2B54E5]' : 'opacity-80'
                  }`}
                >
                  {t(label)}
                </button>
              ))}
            </nav>

            <div className="p-6 pb-12">
              <p className="micro-label mb-4 text-white/50">{t('nav.language')}</p>
              <div className="flex gap-2">
                {(['EN', 'FR', 'AR'] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={`flex-1 rounded-full py-3 text-sm font-semibold transition-colors ${
                      lang === l ? 'bg-white text-[#0E1420]' : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {l === 'EN' ? 'English' : l === 'FR' ? 'Français' : 'العربية'}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export function Footer({ go }: { go: (p: Page) => void }) {
  const { t } = useLanguage()
  return (
    <footer className="bg-[#0E1420] text-white">
      <div className="mx-auto max-w-[1440px] px-6 pb-28 pt-20 md:px-12 md:pb-10">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <div>
            <p className="micro-label text-white/50">Autonums — Curated Automobiles</p>
            <p className="font-display mt-6 text-[13vw] font-semibold leading-[0.9] text-white md:text-[120px]">
              Autonums
            </p>
          </div>
          <div className="flex flex-wrap gap-16 pb-2">
            <div className="space-y-3">
              <p className="micro-label text-white/40">{t('footer.contact')}</p>
              <a
                href="tel:+12125550184"
                className="flex items-center gap-2.5 text-sm text-white/80 transition-colors duration-200 hover:text-white"
              >
                <Phone className="h-3.5 w-3.5 text-white/40" strokeWidth={1.8} />
                +1 (212) 555-0184
              </a>
              <a
                href="mailto:sales@autonums.com"
                className="flex items-center gap-2.5 text-sm text-white/80 transition-colors duration-200 hover:text-white"
              >
                <Mail className="h-3.5 w-3.5 text-white/40" strokeWidth={1.8} />
                sales@autonums.com
              </a>
              <p className="flex items-center gap-2.5 text-sm text-white/80">
                <Clock className="h-3.5 w-3.5 text-white/40" strokeWidth={1.8} />
                Mon–Sat · 9:00–18:00
              </p>
            </div>
            <div className="space-y-3">
              <p className="micro-label text-white/40">{t('footer.showrooms')}</p>
              <p className="flex items-center gap-2.5 text-sm text-white/80">
                <MapPin className="h-3.5 w-3.5 text-white/40" strokeWidth={1.8} />
                Munich
              </p>
              <p className="flex items-center gap-2.5 text-sm text-white/80">
                <MapPin className="h-3.5 w-3.5 text-white/40" strokeWidth={1.8} />
                London
              </p>
              <p className="flex items-center gap-2.5 text-sm text-white/80">
                <MapPin className="h-3.5 w-3.5 text-white/40" strokeWidth={1.8} />
                Los Angeles
              </p>
            </div>
            <div className="space-y-3">
              <p className="micro-label text-white/40">{t('footer.browse')}</p>
              <button
                onClick={() => go({ name: 'inventory' })}
                className="block text-sm text-white/80 transition-colors duration-200 hover:text-white"
              >
                {t('footer.allVehicles')}
              </button>
              <button
                onClick={() => go({ name: 'inventory', condition: 'New' })}
                className="block text-sm text-white/80 transition-colors duration-200 hover:text-white"
              >
                {t('footer.newArrivals')}
              </button>
              <button
                onClick={() => go({ name: 'inventory', condition: 'CPO' })}
                className="block text-sm text-white/80 transition-colors duration-200 hover:text-white"
              >
                {t('nav.cpo')}
              </button>
              <button
                onClick={() => go({ name: 'dashboard' })}
                className="block text-sm text-white/80 transition-colors duration-200 hover:text-white"
              >
                Dashboard
              </button>
            </div>
          </div>
        </div>
        <div className="mt-16 flex flex-col gap-6 border-t border-white/10 pt-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-6">
            <p className="micro-label text-white/35">© 2026 Autonums GmbH</p>
            <div className="flex gap-4">
              <button onClick={() => go({ name: 'privacy' })} className="micro-label text-white/35 hover:text-white transition-colors">
                {t('footer.privacy')}
              </button>
              <button onClick={() => go({ name: 'terms' })} className="micro-label text-white/35 hover:text-white transition-colors">
                {t('footer.terms')}
              </button>
            </div>
          </div>
          <p className="micro-label text-white/35">Every car. Inspected. Curated.</p>
        </div>
      </div>
    </footer>
  )
}

const STAGGER = 0.035;

const TextRoll: React.FC<{
  children: string;
  className?: string;
  center?: boolean;
}> = ({ children, className, center = false }) => {
  const { lang } = useLanguage()

  // For Arabic (or any complex script), do not split characters to preserve text shaping
  if (lang === 'AR') {
    return (
      <motion.span
        initial="initial"
        whileHover="hovered"
        className={cn("relative block overflow-hidden", className)}
        style={{ lineHeight: 1.2 }}
      >
        <motion.span
          variants={{
            initial: { y: 0 },
            hovered: { y: "-100%" },
          }}
          transition={{ ease: "easeInOut", duration: 0.25 }}
          className="block"
        >
          {children}
        </motion.span>
        <motion.span
          variants={{
            initial: { y: "100%" },
            hovered: { y: 0 },
          }}
          transition={{ ease: "easeInOut", duration: 0.25 }}
          className="absolute inset-0 block"
        >
          {children}
        </motion.span>
      </motion.span>
    )
  }

  return (
    <motion.span
      initial="initial"
      whileHover="hovered"
      className={cn("relative block overflow-hidden", className)}
      style={{
        lineHeight: 0.75,
      }}
    >
      <div>
        {children.split("").map((l, i) => {
          const delay = center
            ? STAGGER * Math.abs(i - (children.length - 1) / 2)
            : STAGGER * i;

          return (
            <motion.span
              variants={{
                initial: {
                  y: 0,
                },
                hovered: {
                  y: "-100%",
                },
              }}
              transition={{
                ease: "easeInOut",
                delay,
              }}
              className="inline-block"
              key={i}
            >
              {l === " " ? "\u00A0" : l}
            </motion.span>
          );
        })}
      </div>
      <div className="absolute inset-0">
        {children.split("").map((l, i) => {
          const delay = center
            ? STAGGER * Math.abs(i - (children.length - 1) / 2)
            : STAGGER * i;

          return (
            <motion.span
              variants={{
                initial: {
                  y: "100%",
                },
                hovered: {
                  y: 0,
                },
              }}
              transition={{
                ease: "easeInOut",
                delay,
              }}
              className="inline-block"
              key={i}
            >
              {l === " " ? "\u00A0" : l}
            </motion.span>
          );
        })}
      </div>
    </motion.span>
  );
};
