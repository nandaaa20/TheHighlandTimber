import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { getLocalizedRooms } from '@/data/rooms';
import { getLocalizedExperiences, getLocalizedTestimonials } from '@/data/experiences';
import { RoomCard } from '@/components/rooms/RoomCard';
import { DateRangePicker } from '@/components/common/DateRangePicker';
import { GuestPicker } from '@/components/common/GuestPicker';
import { MountainConditions } from '@/components/common/MountainConditions';
import { LocaleText } from '@/components/common/LocaleText';
import { useBooking } from '@/context/BookingContext';
import { useCurrency } from '@/context/CurrencyContext';
import { ALPINE_EASE, TIMING, VIEWPORT_ONCE, fadeSettle, staggerContainer, staggerItem } from '@/utils/motion';

export function HomePage() {
  const { draft, updateDraft, startDemo, demo } = useBooking();
  const { locale, t } = useCurrency();
  const navigate = useNavigate();

  const [checkIn, setCheckIn] = useState(draft.checkIn);
  const [checkOut, setCheckOut] = useState(draft.checkOut);
  const [adults, setAdults] = useState(draft.adults);
  const [childrenCount, setChildrenCount] = useState(draft.children);

  const featuredRooms = getLocalizedRooms(locale).filter((r) => r.featured);
  const experiences = getLocalizedExperiences(locale);
  const testimonials = getLocalizedTestimonials(locale);

  const handleAvailabilitySearch = (e: FormEvent) => {
    e.preventDefault();
    updateDraft({
      checkIn,
      checkOut,
      adults,
      children: childrenCount,
      guests: adults + childrenCount,
    });
    navigate('/book');
  };

  return (
    <div>
      <section className="relative flex min-h-[74vh] items-end bg-pine-950">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <motion.img
            src="/images/hero-exterior.jpg"
            alt="The Highland Timber cabin exterior at dusk"
            initial={{ scale: 1.03, opacity: 0.88 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: TIMING.slow, ease: ALPINE_EASE }}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-pine-950/85 via-pine-950/35 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 pt-24 sm:px-6 lg:px-8 lg:pb-14">
          <motion.div
            initial={{ opacity: 0.2, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: ALPINE_EASE }}
            className="max-w-2xl"
          >
            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.75rem]">
              <LocaleText>{t.home.heroTitle}</LocaleText>
            </h1>
            <p className="mt-5 max-w-prose text-base leading-relaxed text-white/85 sm:text-lg">
              <LocaleText>{t.home.heroDesc}</LocaleText>
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/rooms"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-pine-950 transition-colors hover:bg-stone-warm"
              >
                <span>{t.home.exploreRooms}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/experiences"
                className="inline-flex h-11 items-center rounded-lg border border-white/40 bg-pine-950/45 px-5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-pine-950/70"
              >
                {t.home.diningSpa}
              </Link>
            </div>
          </motion.div>

          <motion.form
            onSubmit={handleAvailabilitySearch}
            initial={{ opacity: 0.001, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.45, ease: ALPINE_EASE }}
            className="mt-10 grid gap-3.5 rounded-xl border border-stone-border bg-white p-4 text-ink-900 shadow-sm lg:grid-cols-12 lg:items-end"
            aria-label="Quick stay availability"
          >
            <div className="lg:col-span-6">
              <DateRangePicker
                checkIn={checkIn}
                checkOut={checkOut}
                compact
                onChange={({ checkIn: nextIn, checkOut: nextOut }) => {
                  setCheckIn(nextIn);
                  setCheckOut(nextOut);
                }}
              />
            </div>

            <div className="lg:col-span-3">
              <GuestPicker
                adults={adults}
                childrenCount={childrenCount}
                compact
                onChange={({ adults: nextA, children: nextC }) => {
                  setAdults(nextA);
                  setChildrenCount(nextC);
                }}
              />
            </div>

            <div className="lg:col-span-3">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                className="h-[52px] w-full cursor-pointer rounded-lg bg-pine-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-cedar-600"
              >
                {t.home.checkAvailability}
              </motion.button>
            </div>
          </motion.form>
          {!demo && <button type="button" className="mt-3 rounded-lg bg-pine-950 px-4 py-2 text-sm font-semibold text-white" onClick={() => {
            updateDraft({ checkIn, checkOut, adults, children: childrenCount });
            startDemo('/');
            navigate('/book');
          }}>
            {locale === 'id' ? 'Coba skenario demo' : 'Try the guided demo'}
          </button>}
        </div>
      </section>

      <MountainConditions variant="bar" />

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            variants={fadeSettle}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="lg:col-span-6"
          >
            <h2 className="font-display text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-pine-900 sm:text-4xl">
              {t.home.philTitle}
            </h2>
            <p className="mt-5 max-w-prose text-base leading-relaxed text-ink-700">
              {t.home.philDesc}
            </p>
            <div className="mt-8 grid gap-6 border-t border-stone-border pt-7 sm:grid-cols-3">
              <div>
                <p className="font-display text-2xl font-semibold text-pine-900 tabular-nums">
                  2,140m
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">{t.home.statElevation}</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-pine-900 tabular-nums">12</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">{t.home.statCabins}</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-pine-900 tabular-nums">
                  39°C
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">{t.home.statSprings}</p>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-stone-border bg-white">
              <img
                src="/images/lodge-lobby.jpg"
                alt="Main lodge fireplace and seating area"
                loading="lazy"
                className="aspect-[4/3] h-full w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-xl border border-stone-border bg-white">
              <img
                src="/images/suite-summit-chalet.jpg"
                alt="Summit Timber Chalet sunken living room and bedroom"
                loading="lazy"
                className="aspect-[4/3] h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-stone-border bg-stone-warm/60 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-pine-900 sm:text-4xl">
                {t.home.featuredTitle}
              </h2>
              <p className="mt-3.5 max-w-prose text-base leading-relaxed text-ink-700">{t.home.featuredDesc}</p>
            </div>
            <Link
              to="/rooms"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-pine-900 transition-colors hover:text-cedar-600"
            >
              <span>{t.home.viewAllRooms}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {featuredRooms.map((room) => (
              <motion.div key={room.id} variants={staggerItem}>
                <RoomCard room={room} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-pine-900 sm:text-4xl">
            {t.home.expTitle}
          </h2>
          <p className="mt-3.5 max-w-prose text-base leading-relaxed text-ink-700">{t.home.expDesc}</p>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="mt-12 grid gap-8 lg:grid-cols-3"
        >
          {experiences.map((exp) => (
            <motion.article key={exp.id} variants={staggerItem} className="group flex flex-col">
              <div className="overflow-hidden rounded-xl border border-stone-border bg-white">
                <img
                  src={exp.image}
                  alt={exp.title}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-4 text-xs font-medium text-cedar-700">{exp.category}</p>
              <h3 className="mt-1.5 font-display text-xl font-semibold tracking-[-0.02em] text-pine-900">
                {exp.title}
              </h3>
              <p className="mt-2.5 max-w-prose text-sm leading-relaxed text-ink-700">{exp.summary}</p>
              <Link
                to="/experiences"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-pine-900 transition-colors hover:text-cedar-600"
              >
                <span>{t.home.discoverDetails}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </motion.article>
          ))}
        </motion.div>
      </section>

      <section className="border-t border-stone-border bg-stone-warm/70 py-20 text-ink-900 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-pine-900 sm:text-4xl">
              {t.home.testimonialsTitle}
            </h2>
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="mt-12 grid gap-6 md:grid-cols-3"
          >
            {testimonials.map((item) => (
              <motion.blockquote
                key={item.id}
                variants={staggerItem}
                className="flex flex-col justify-between rounded-xl border border-stone-border bg-white p-6"
              >
                <p className="max-w-prose text-sm leading-relaxed text-ink-700">&ldquo;{item.quote}&rdquo;</p>
                <footer className="mt-5 border-t border-stone-border pt-4">
                  <p className="text-sm font-semibold text-pine-900">{item.guestName}</p>
                  <p className="mt-0.5 text-xs text-ink-600">
                    {item.origin} · {item.stayLabel}
                  </p>
                </footer>
              </motion.blockquote>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
