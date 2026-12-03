import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Globe, Menu, Mountain, X } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { useBooking } from '@/context/BookingContext';
import { LocaleText } from '@/components/common/LocaleText';
import { ALPINE_EASE } from '@/utils/motion';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const { t, locale, currency, toggleCurrency, toggleLocale } = useCurrency();
  const { bookings } = useBooking();
  const activeCount = bookings.filter((b) => b.status === 'confirmed').length;

  const navItems = [
    { to: '/', label: t.nav.sanctuary },
    { to: '/rooms', label: t.nav.rooms },
    { to: '/experiences', label: t.nav.experiences },
    { to: '/gallery', label: t.nav.gallery },
    { to: '/reservations', label: t.nav.reservations },
    { to: '/contact', label: t.nav.contact },
  ];

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 24);
  });

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-200 ${
        scrolled ? 'border-stone-border bg-white/95' : 'border-stone-border/80 bg-white/90'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex items-center gap-2.5 text-pine-900 transition-colors hover:text-cedar-600"
          aria-label="The Highland Timber Home"
        >
          <Mountain className="h-5 w-5 text-cedar-600" aria-hidden="true" />
          <div className="flex items-baseline gap-2.5 leading-none">
            <span className="font-display text-base font-semibold tracking-tight text-pine-900 sm:text-lg">
              The Highland Timber
            </span>
            <span className="hidden text-xs font-medium text-ink-600 sm:inline tabular-nums">
              2,140m
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label={locale === 'id' ? 'Navigasi utama' : 'Main navigation'}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium transition-colors ${
                  isActive ? 'text-pine-900' : 'text-ink-600 hover:text-pine-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <LocaleText>{item.label}</LocaleText>
                  {item.to === '/reservations' && activeCount > 0 && (
                    <span
                      className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-cedar-600 px-1.5 text-[11px] font-semibold text-white tabular-nums"
                      aria-label={locale === 'id' ? `${activeCount} reservasi aktif` : `${activeCount} active reservations`}
                    >
                      {activeCount}
                    </span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-cedar-600"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={toggleLocale}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-border bg-white px-3 py-1.5 text-xs font-semibold text-pine-900 transition-colors hover:border-cedar-600 tabular-nums"
            aria-label={locale === 'id' ? 'Ganti bahasa' : 'Switch language'}
          >
            <Globe className="h-3.5 w-3.5 text-cedar-600" aria-hidden="true" />
            <span>{locale.toUpperCase()}</span>
          </motion.button>
          <button type="button" onClick={toggleCurrency} aria-label={locale === 'id' ? 'Ganti mata uang' : 'Switch currency'} className="min-h-10 rounded-lg border border-stone-border px-2 text-xs font-semibold">{currency}</button>

          <Link
            to="/book"
            className="inline-flex items-center justify-center rounded-lg bg-pine-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-cedar-600"
          >
            <LocaleText>{t.nav.reserveCta}</LocaleText>
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={toggleLocale}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg border border-stone-border bg-white px-2.5 py-1.5 text-xs font-semibold text-pine-900 sm:min-h-9"
            aria-label={locale === 'id' ? 'Ganti bahasa' : 'Switch language'}
          >
            <Globe className="h-3.5 w-3.5 text-cedar-600" aria-hidden="true" />
            <span>{locale.toUpperCase()}</span>
          </motion.button>
          <button type="button" onClick={toggleCurrency} aria-label={locale === 'id' ? 'Ganti mata uang' : 'Switch currency'} className="min-h-10 rounded-lg border border-stone-border px-2 text-xs font-semibold">{currency}</button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-stone-border text-pine-900 transition-colors hover:bg-stone-warm"
            aria-label={locale === 'id' ? (mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi') : (mobileOpen ? 'Close navigation menu' : 'Open navigation menu')}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: ALPINE_EASE }}
            className="border-t border-stone-border bg-white px-4 pb-6 pt-3 lg:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label={locale === 'id' ? 'Navigasi seluler' : 'Mobile navigation'}>
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-stone-warm text-pine-900'
                        : 'text-ink-700 hover:bg-stone-warm/60'
                    }`
                  }
                >
                  <LocaleText>{item.label}</LocaleText>
                  {item.to === '/reservations' && activeCount > 0 && (
                    <span className="rounded-md bg-cedar-600 px-2 py-0.5 text-xs font-semibold text-white tabular-nums">
                      {activeCount}
                    </span>
                  )}
                </NavLink>
              ))}
              <Link
                to="/book"
                onClick={() => setMobileOpen(false)}
                className="mt-3 flex h-11 items-center justify-center rounded-lg bg-pine-900 text-sm font-medium text-white transition-colors hover:bg-cedar-600"
              >
                <LocaleText>{t.nav.reserveCta}</LocaleText>
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
