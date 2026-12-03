import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BedDouble,
  Check,
  Compass,
  Expand,
  Heart,
  Maximize2,
  Scale,
  Users,
} from 'lucide-react';
import { getLocalizedRooms } from '@/data/rooms';
import { useBooking } from '@/context/BookingContext';
import { useCurrency } from '@/context/CurrencyContext';
import { MAX_COMPARE_ROOMS, usePreferences } from '@/context/PreferencesContext';
import { useToast } from '@/context/ToastContext';
import { AnimatedPrice } from '@/components/common/AnimatedPrice';
import { PhotoLightbox } from '@/components/common/PhotoLightbox';
import { LocaleText } from '@/components/common/LocaleText';
import { RoomCard } from '@/components/rooms/RoomCard';
import { ALPINE_EASE, TIMING } from '@/utils/motion';

export function RoomDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { locale, t } = useCurrency();
  const { updateDraft } = useBooking();
  const { isWishlisted, isCompared, toggleWishlist, toggleCompare } = usePreferences();
  const { showToast } = useToast();

  const allRooms = useMemo(() => getLocalizedRooms(locale), [locale]);
  const room = useMemo(() => allRooms.find((r) => r.slug === slug), [allRooms, slug]);
  const otherRooms = useMemo(
    () => (room ? allRooms.filter((r) => r.id !== room.id) : []),
    [allRooms, room],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
  }, [room?.id]);

  if (!room) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
          <LocaleText>{t.rooms.notFoundTitle}</LocaleText>
        </h1>
        <p className="mt-3 text-base text-ink-700">{t.rooms.notFoundDesc}</p>
        <Link
          to="/rooms"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-pine-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cedar-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.rooms.returnRooms}</span>
        </Link>
      </div>
    );
  }

  const displayedImage = room.gallery[activeIndex] ?? room.image;
  const saved = isWishlisted(room.id);
  const compared = isCompared(room.id);

  const handleReserve = () => {
    updateDraft({ roomId: room.id });
    navigate('/book');
  };

  const handleToggleWishlist = () => {
    const added = toggleWishlist(room.id);
    showToast(
      added
        ? locale === 'id'
          ? `${room.name} disimpan ke favorit.`
          : `${room.name} saved to wishlist.`
        : locale === 'id'
          ? `${room.name} dihapus dari favorit.`
          : `${room.name} removed from wishlist.`,
      'info',
    );
  };

  const handleToggleCompare = () => {
    const result = toggleCompare(room.id);
    if (result === 'limit') {
      showToast(
        locale === 'id'
          ? `Maksimal ${MAX_COMPARE_ROOMS} kamar untuk dibandingkan.`
          : `You can compare up to ${MAX_COMPARE_ROOMS} rooms at once.`,
        'info',
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 lg:px-8 lg:pt-16 lg:pb-16">
      <Link
        to="/rooms"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-700 transition-colors hover:text-pine-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <LocaleText>{t.rooms.backAll}</LocaleText>
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:sticky lg:top-24 lg:col-span-7 lg:self-start">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={
              locale === 'id'
                ? `Buka galeri layar penuh ${room.name}`
                : `Open fullscreen gallery for ${room.name}`
            }
            className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-stone-border bg-stone-warm text-left"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={displayedImage}
                src={displayedImage}
                alt={room.name}
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: TIMING.medium, ease: ALPINE_EASE }}
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </AnimatePresence>
            <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-medium text-pine-900 shadow-sm transition-colors group-hover:bg-white">
              <Expand className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === 'id' ? 'Perbesar' : 'Fullscreen'}</span>
            </span>
          </button>

          <div className="mt-3 grid grid-cols-3 gap-3">
            {room.gallery.map((imgSrc, idx) => (
              <motion.button
                key={`${room.id}-thumb-${idx}`}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveIndex(idx)}
                className={`cursor-pointer overflow-hidden rounded-lg border-2 transition-opacity ${
                  activeIndex === idx
                    ? 'border-cedar-600 opacity-100'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
                aria-label={`View photo ${idx + 1} of ${room.name}`}
              >
                <img
                  src={imgSrc}
                  alt={`${room.name} view ${idx + 1}`}
                  className="aspect-[4/3] w-full object-cover"
                />
              </motion.button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
            {room.name}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-ink-700">
            <LocaleText>{room.tagline}</LocaleText>
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleToggleWishlist}
              aria-pressed={saved}
              className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors ${
                saved
                  ? 'border-cedar-600 bg-cedar-600 text-white'
                  : 'border-stone-border bg-white text-pine-900 hover:border-cedar-600'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>
                {saved
                  ? locale === 'id'
                    ? 'Tersimpan'
                    : 'Saved'
                  : locale === 'id'
                    ? 'Simpan'
                    : 'Save'}
              </span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleToggleCompare}
              aria-pressed={compared}
              className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors ${
                compared
                  ? 'border-pine-900 bg-pine-900 text-white'
                  : 'border-stone-border bg-white text-pine-900 hover:border-cedar-600'
              }`}
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {compared
                  ? locale === 'id'
                    ? 'Dibandingkan'
                    : 'Comparing'
                  : locale === 'id'
                    ? 'Bandingkan'
                    : 'Compare'}
              </span>
            </motion.button>
          </div>

          <div className="mt-6 rounded-xl border border-stone-border bg-white p-6">
            <div className="flex items-baseline justify-between border-b border-stone-border pb-4">
              <div>
                <p className="text-2xl font-semibold text-pine-900 tabular-nums sm:text-3xl">
                  <AnimatedPrice amountUsd={room.pricePerNightUsd} />
                </p>
                <p className="text-xs text-ink-600">{t.rooms.excludesTax}</p>
              </div>
              <span className="text-xs font-medium text-cedar-700">{room.elevation}</span>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3.5 text-sm text-ink-700">
              <div className="flex items-center gap-2 tabular-nums">
                <Maximize2 className="h-4 w-4 text-cedar-600" aria-hidden="true" />
                <span>
                  {room.sizeSqm} m² {t.rooms.interiorLabel}
                </span>
              </div>
              <div className="flex items-center gap-2 tabular-nums">
                <Users className="h-4 w-4 text-cedar-600" aria-hidden="true" />
                <span>
                  {t.rooms.upToGuests} {room.maxGuests} {t.booking.guestLowerPlural}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <BedDouble className="h-4 w-4 text-cedar-600" aria-hidden="true" />
                <span>{room.bedConfig}</span>
              </div>
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-cedar-600" aria-hidden="true" />
                <span>{room.view}</span>
              </div>
            </dl>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleReserve}
              className="mt-6 h-11 w-full cursor-pointer rounded-lg bg-pine-900 text-sm font-semibold text-white transition-colors hover:bg-cedar-600"
            >
              <LocaleText>{t.rooms.reserveResidence}</LocaleText>
            </motion.button>
          </div>

          <div className="mt-8">
            <h2 className="font-display text-xl font-semibold text-pine-900">
              <LocaleText>{t.rooms.aboutTitle}</LocaleText>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-700">{room.description}</p>
          </div>

          <div className="mt-7">
            <h2 className="font-display text-xl font-semibold text-pine-900">
              <LocaleText>{t.rooms.amenitiesTitle}</LocaleText>
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {room.amenities.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-ink-700">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-cedar-600" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7 rounded-xl border border-stone-border bg-stone-warm/60 p-5">
            <h3 className="font-display text-base font-semibold text-pine-900">
              {t.rooms.includedTitle}
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-sm text-ink-700">
              {room.highlights.map((highlight) => (
                <li key={highlight} className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-pine-800" aria-hidden="true" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {otherRooms.length > 0 && (
        <section className="mt-20 border-t border-stone-border pt-14">
          <h2 className="font-display text-2xl font-semibold text-pine-900 sm:text-3xl">
            <LocaleText>{locale === 'id' ? 'Kamar Lainnya' : 'More Rooms'}</LocaleText>
          </h2>
          <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {otherRooms.map((item) => (
              <RoomCard key={item.id} room={item} />
            ))}
          </div>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-border bg-ivory/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-base font-semibold text-pine-900 tabular-nums">
              <AnimatedPrice amountUsd={room.pricePerNightUsd} />
            </p>
            <p className="text-xs text-ink-600">{t.rooms.perNight}</p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={handleReserve}
            className="h-11 shrink-0 cursor-pointer rounded-lg bg-pine-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-cedar-600"
          >
            <LocaleText>{t.rooms.reserveResidence}</LocaleText>
          </motion.button>
        </div>
      </div>

      <PhotoLightbox
        images={room.gallery}
        activeIndex={activeIndex}
        title={room.name}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onChangeIndex={setActiveIndex}
      />
    </div>
  );
}
