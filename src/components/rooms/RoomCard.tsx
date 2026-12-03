import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BedDouble, Heart, Maximize2, Scale, Users } from 'lucide-react';
import type { Room } from '@/types/hotel';
import { useBooking } from '@/context/BookingContext';
import { useCurrency } from '@/context/CurrencyContext';
import { MAX_COMPARE_ROOMS, usePreferences } from '@/context/PreferencesContext';
import { useToast } from '@/context/ToastContext';
import { AnimatedPrice } from '@/components/common/AnimatedPrice';

interface RoomCardProps {
  room: Room;
  headingLevel?: 'h2' | 'h3';
}

export function RoomCard({ room, headingLevel = 'h3' }: RoomCardProps) {
  const { locale, t } = useCurrency();
  const { updateDraft } = useBooking();
  const { isWishlisted, isCompared, toggleWishlist, toggleCompare } = usePreferences();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const saved = isWishlisted(room.id);
  const compared = isCompared(room.id);
  const HeadingTag = headingLevel;

  const compareLabel = compared
    ? locale === 'id'
      ? 'Dibandingkan'
      : 'Comparing'
    : locale === 'id'
      ? 'Bandingkan'
      : 'Compare';
  const compareAriaLabel = compared
    ? locale === 'id'
      ? `Hapus ${room.name} dari perbandingan`
      : `Remove ${room.name} from comparison`
    : locale === 'id'
      ? `Bandingkan ${room.name}`
      : `Compare ${room.name}`;

  const saveLabel = saved
    ? locale === 'id'
      ? 'Tersimpan'
      : 'Saved'
    : locale === 'id'
      ? 'Simpan'
      : 'Save';
  const saveAriaLabel = saved
    ? locale === 'id'
      ? `Hapus ${room.name} dari tersimpan`
      : `Remove ${room.name} from saved`
    : locale === 'id'
      ? `Simpan ${room.name}`
      : `Save ${room.name}`;

  const handleBookNow = () => {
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
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-stone-border bg-white transition-colors duration-200 hover:border-ink-600/40">
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-warm">
        <Link to={`/rooms/${room.slug}`} className="block h-full w-full">
          <img
            src={room.image}
            alt={room.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={handleToggleCompare}
            title={compareAriaLabel}
            aria-label={compareAriaLabel}
            aria-pressed={compared}
            className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold backdrop-blur-sm transition-colors sm:min-h-9 sm:min-w-9 ${
              compared
                ? 'border-brass-500 bg-brass-500 text-pine-950'
                : 'border-white/40 bg-white/95 text-pine-900 hover:bg-white'
            }`}
          >
            <Scale className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{compareLabel}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={handleToggleWishlist}
            title={saveAriaLabel}
            aria-label={saveAriaLabel}
            aria-pressed={saved}
            className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold backdrop-blur-sm transition-colors sm:min-h-9 sm:min-w-9 ${
              saved
                ? 'border-cedar-600 bg-cedar-600 text-white'
                : 'border-white/40 bg-white/95 text-pine-900 hover:bg-white'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 shrink-0 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
            <span>{saveLabel}</span>
          </motion.button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-ink-600">{room.elevation}</p>
            <HeadingTag className="mt-0.5 font-display text-xl font-semibold text-pine-900">
              <Link to={`/rooms/${room.slug}`} className="transition-colors hover:text-cedar-600">
                {room.name}
              </Link>
            </HeadingTag>
          </div>
          <div className="text-right">
            <p className="text-base font-semibold text-pine-900 tabular-nums">
              <AnimatedPrice amountUsd={room.pricePerNightUsd} />
            </p>
            <p className="text-xs text-ink-600">{t.rooms.perNight}</p>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink-700">{room.tagline}</p>

        <dl className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-y border-stone-border py-3 text-xs font-medium text-ink-700">
          <div className="flex items-center gap-1.5 tabular-nums">
            <Maximize2 className="h-3.5 w-3.5 text-cedar-600" aria-hidden="true" />
            <dt className="sr-only">Room size</dt>
            <dd>{room.sizeSqm} m²</dd>
          </div>
          <div className="flex items-center gap-1.5 tabular-nums">
            <Users className="h-3.5 w-3.5 text-cedar-600" aria-hidden="true" />
            <dt className="sr-only">Max guests</dt>
            <dd>
              {t.rooms.upToGuests} {room.maxGuests} {t.booking.guestLowerPlural}
            </dd>
          </div>
          <div className="flex items-center gap-1.5">
            <BedDouble className="h-3.5 w-3.5 text-cedar-600" aria-hidden="true" />
            <dt className="sr-only">Bed configuration</dt>
            <dd>{room.bedConfig}</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <Link
            to={`/rooms/${room.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-pine-900 transition-colors hover:text-cedar-600"
          >
            <span>{t.rooms.exploreSuite}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleBookNow}
            className="cursor-pointer rounded-lg bg-pine-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-cedar-600"
          >
            {t.rooms.bookSuite}
          </motion.button>
        </div>
      </div>
    </article>
  );
}
