import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Minus, Plus, Users } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { ALPINE_EASE, TIMING } from '@/utils/motion';

interface GuestPickerProps {
  adults: number;
  childrenCount: number;
  maxTotal?: number;
  compact?: boolean;
  onChange: (next: { adults: number; children: number; guests: number }) => void;
}

export function GuestPicker({
  adults,
  childrenCount,
  maxTotal = 6,
  compact = false,
  onChange,
}: GuestPickerProps) {
  const { locale, t } = useCurrency();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalGuests = adults + childrenCount;

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const updateCounts = (nextAdults: number, nextChildren: number) => {
    const safeAdults = Math.max(1, Math.min(maxTotal, nextAdults));
    const safeChildren = Math.max(0, Math.min(maxTotal - safeAdults, nextChildren));
    onChange({
      adults: safeAdults,
      children: safeChildren,
      guests: safeAdults + safeChildren,
    });
  };

  const presets = [
    {
      id: 'solo',
      label: 'Solo (1)',
      adults: 1,
      children: 0,
    },
    {
      id: 'couple',
      label: locale === 'id' ? 'Pasangan (2)' : 'Couple (2)',
      adults: 2,
      children: 0,
    },
    {
      id: 'family',
      label: locale === 'id' ? 'Keluarga (4)' : 'Family (4)',
      adults: 2,
      children: 2,
    },
  ];

  const adultLabelEn = adults === 1 ? 'Adult' : 'Adults';
  const childLabelEn = childrenCount === 1 ? 'Child' : 'Children';

  const summaryText =
    childrenCount > 0
      ? locale === 'id'
        ? `${totalGuests} Tamu · ${adults} Dewasa, ${childrenCount} Anak`
        : `${totalGuests} Guests · ${adults} ${adultLabelEn}, ${childrenCount} ${childLabelEn}`
      : `${totalGuests} ${totalGuests === 1 ? t.home.guestSingular : t.home.guestPlural}`;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t.home.guests}
        aria-expanded={open}
        className={`flex w-full cursor-pointer items-center justify-between rounded-lg border bg-white px-3.5 text-left transition-colors ${
          compact ? 'py-2' : 'py-2.5'
        } ${
          open
            ? 'border-cedar-600 ring-2 ring-cedar-600/20'
            : 'border-stone-border hover:border-cedar-600'
        }`}
      >
        <span className="flex flex-col">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-600">
            <Users className="h-3.5 w-3.5 text-cedar-600" aria-hidden="true" />
            <span>{t.home.guests}</span>
          </span>
          <span className="mt-0.5 text-sm font-semibold text-pine-900 tabular-nums">
            {summaryText}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-600 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: TIMING.fast, ease: ALPINE_EASE }}
            role="dialog"
            aria-label={locale === 'id' ? 'Pilih jumlah tamu' : 'Select guests'}
            className="absolute left-0 top-full z-50 mt-2 w-[min(90vw,310px)] rounded-xl border border-stone-border bg-white p-4 text-ink-900 shadow-lg sm:left-auto sm:right-0"
          >
            <div className="flex flex-wrap gap-1.5 border-b border-stone-border pb-3">
              {presets.map((preset) => {
                const active = adults === preset.adults && childrenCount === preset.children;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      updateCounts(preset.adults, preset.children);
                      setOpen(false);
                    }}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'border-pine-900 bg-pine-900 text-white'
                        : 'border-stone-border bg-white text-ink-700 hover:border-cedar-600 hover:text-pine-900'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3.5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-pine-900">
                  {locale === 'id' ? 'Dewasa' : 'Adults'}
                </p>
                <p className="text-xs text-ink-600">
                  {locale === 'id' ? 'Usia 13 tahun ke atas' : 'Ages 13 or above'}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={adults <= 1}
                  onClick={() => updateCounts(adults - 1, childrenCount)}
                  aria-label={locale === 'id' ? 'Kurangi dewasa' : 'Decrease adults'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-stone-border bg-white text-pine-900 transition-colors hover:border-cedar-600 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="w-5 text-center text-sm font-semibold text-pine-900 tabular-nums">
                  {adults}
                </span>
                <button
                  type="button"
                  disabled={totalGuests >= maxTotal}
                  onClick={() => updateCounts(adults + 1, childrenCount)}
                  aria-label={locale === 'id' ? 'Tambah dewasa' : 'Increase adults'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-stone-border bg-white text-pine-900 transition-colors hover:border-cedar-600 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-3.5 flex items-center justify-between border-t border-stone-border pt-3.5">
              <div>
                <p className="text-sm font-semibold text-pine-900">
                  {locale === 'id' ? 'Anak-anak' : 'Children'}
                </p>
                <p className="text-xs text-ink-600">
                  {locale === 'id' ? 'Usia 2–12 tahun' : 'Ages 2–12'}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={childrenCount <= 0}
                  onClick={() => updateCounts(adults, childrenCount - 1)}
                  aria-label={locale === 'id' ? 'Kurangi anak' : 'Decrease children'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-stone-border bg-white text-pine-900 transition-colors hover:border-cedar-600 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="w-5 text-center text-sm font-semibold text-pine-900 tabular-nums">
                  {childrenCount}
                </span>
                <button
                  type="button"
                  disabled={totalGuests >= maxTotal}
                  onClick={() => updateCounts(adults, childrenCount + 1)}
                  aria-label={locale === 'id' ? 'Tambah anak' : 'Increase children'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-stone-border bg-white text-pine-900 transition-colors hover:border-cedar-600 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-stone-border pt-3 text-xs text-ink-600">
              <span>
                {locale === 'id' ? `Maks. ${maxTotal} tamu` : `Max ${maxTotal} guests`}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="cursor-pointer font-semibold text-cedar-700 hover:text-pine-900"
              >
                {locale === 'id' ? 'Selesai' : 'Done'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
