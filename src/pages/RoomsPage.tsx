import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SlidersHorizontal } from 'lucide-react';
import { getLocalizedRooms } from '@/data/rooms';
import { RoomCard } from '@/components/rooms/RoomCard';
import { CustomSelect } from '@/components/common/CustomSelect';
import { LocaleText } from '@/components/common/LocaleText';
import { useCurrency } from '@/context/CurrencyContext';
import { usePreferences } from '@/context/PreferencesContext';
import { filterRoomsByCriteria } from '@/utils/booking';
import { ALPINE_EASE, TIMING } from '@/utils/motion';

export function RoomsPage() {
  const { locale, t } = useCurrency();
  const { wishlistIds } = usePreferences();
  const [category, setCategory] = useState('all');
  const [minGuests, setMinGuests] = useState(1);
  const [sortBy, setSortBy] = useState<'recommended' | 'price-asc' | 'price-desc' | 'size-desc'>(
    'recommended',
  );

  const rooms = useMemo(() => getLocalizedRooms(locale), [locale]);

  const categories = [
    {
      id: 'all',
      label:
        locale === 'id'
          ? `Semua Kamar (${rooms.length})`
          : `All Rooms (${rooms.length})`,
    },
    {
      id: 'saved',
      label:
        locale === 'id'
          ? `Tersimpan (${wishlistIds.length})`
          : `Saved (${wishlistIds.length})`,
    },
  ];

  const guestOptions = [1, 2, 3, 4, 6].map((n) => ({
    value: n,
    label: `${n}${t.rooms.guestsPlus}`,
  }));

  const sortOptions: {
    value: 'recommended' | 'price-asc' | 'price-desc' | 'size-desc';
    label: string;
  }[] = [
    { value: 'recommended', label: t.rooms.sortRecommended },
    { value: 'price-asc', label: t.rooms.sortPriceAsc },
    { value: 'price-desc', label: t.rooms.sortPriceDesc },
    { value: 'size-desc', label: t.rooms.sortSizeDesc },
  ];

  const filteredRooms = useMemo(() => {
    const base =
      category === 'saved' ? rooms.filter((r) => wishlistIds.includes(r.id)) : rooms;
    return filterRoomsByCriteria(base, category === 'saved' ? 'all' : category, minGuests, sortBy);
  }, [rooms, wishlistIds, category, minGuests, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-5xl">
          <LocaleText>{t.rooms.title}</LocaleText>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-700 sm:text-lg">
          <LocaleText>{t.rooms.desc}</LocaleText>
        </p>
      </div>

      <div className="mt-9 flex flex-col gap-4 border-b border-stone-border pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
          {categories.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`relative cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active ? 'text-white' : 'text-ink-700 hover:bg-stone-warm hover:text-pine-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="room-category-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-pine-900"
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SlidersHorizontal className="h-4 w-4 text-cedar-600" aria-hidden="true" />
          <CustomSelect
            label={t.rooms.guestsLabel}
            value={minGuests}
            options={guestOptions}
            onChange={setMinGuests}
          />
          <CustomSelect
            label={t.rooms.sortLabel}
            value={sortBy}
            options={sortOptions}
            onChange={setSortBy}
          />
        </div>
      </div>

      {filteredRooms.length === 0 ? (
        <motion.div
          initial={{ opacity: 0.001, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: TIMING.medium, ease: ALPINE_EASE }}
          className="mt-10 rounded-xl border border-stone-border bg-white p-10 text-center"
        >
          <p className="font-display text-xl font-semibold text-pine-900">{t.rooms.emptyTitle}</p>
          <p className="mt-2 text-sm text-ink-600">{t.rooms.emptyDesc}</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setMinGuests(1);
            }}
            className="mt-5 cursor-pointer rounded-lg bg-pine-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-cedar-600"
          >
            {t.rooms.resetFilters}
          </button>
        </motion.div>
      ) : (
        <motion.div layout className="mt-8 grid gap-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filteredRooms.map((room) => (
              <motion.div
                key={room.id}
                layout
                initial={{ opacity: 0.001, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: TIMING.medium, ease: ALPINE_EASE }}
              >
                <RoomCard room={room} headingLevel="h2" />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
