import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Scale, Trash2, X } from 'lucide-react';
import { getLocalizedRooms } from '@/data/rooms';
import { MAX_COMPARE_ROOMS, usePreferences } from '@/context/PreferencesContext';
import { useCurrency } from '@/context/CurrencyContext';
import { useBooking } from '@/context/BookingContext';
import { AnimatedPrice } from '@/components/common/AnimatedPrice';
import { ALPINE_EASE, TIMING } from '@/utils/motion';

export function CompareDrawer() {
  const { compareIds, toggleCompare, clearCompare } = usePreferences();
  const { locale } = useCurrency();
  const { updateDraft } = useBooking();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const rooms = getLocalizedRooms(locale);
  const selectedRooms = compareIds
    .map((id) => rooms.find((r) => r.id === id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  useEffect(() => {
    if (selectedRooms.length === 0) setModalOpen(false);
  }, [selectedRooms.length]);

  useEffect(() => {
    if (!modalOpen) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtnRef.current?.focus();

    return () => {
      const prev = previousFocusRef.current;
      if (prev && prev.isConnected) {
        prev.focus();
      }
    };
  }, [modalOpen]);

  useEffect(() => {
    if (!modalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.getAttribute('aria-hidden') !== 'true');
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (e.shiftKey) {
          if (active === first || !dialogRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen]);

  const handleBookRoom = (roomId: string) => {
    updateDraft({ roomId });
    setModalOpen(false);
    navigate('/book');
  };

  return (
    <>
      <AnimatePresence>
        {selectedRooms.length > 0 && !modalOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: TIMING.fast, ease: ALPINE_EASE }}
            className="no-print fixed bottom-5 left-1/2 z-40 flex w-[min(94vw,640px)] -translate-x-1/2 items-center justify-between gap-3 rounded-xl border border-stone-border bg-pine-950 px-4 py-2.5 text-ivory shadow-lg"
          >
            <div className="flex items-center gap-3 overflow-x-auto">
              <Scale className="h-4 w-4 shrink-0 text-brass-500" aria-hidden="true" />
              <div className="flex items-center gap-2">
                {selectedRooms.map((room) => (
                  <div
                    key={room.id}
                    className="flex items-center gap-2 rounded-lg border border-ivory/15 bg-pine-900 py-1 pl-1.5 pr-2 text-xs"
                  >
                    <img
                      src={room.image}
                      alt={room.name}
                      className="h-5 w-5 rounded object-cover"
                    />
                    <span className="max-w-[100px] truncate font-medium">{room.name}</span>
                    <button
                      type="button"
                      onClick={() => toggleCompare(room.id)}
                      aria-label={`Remove ${room.name} from comparison`}
                      className="cursor-pointer text-ivory/60 hover:text-ivory"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={clearCompare}
                aria-label={locale === 'id' ? 'Bersihkan perbandingan' : 'Clear comparison'}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-ivory/15 text-ivory/70 transition-colors hover:bg-pine-900 hover:text-ivory"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="h-8 cursor-pointer rounded-lg bg-brass-500 px-3.5 text-xs font-semibold text-pine-950 transition-colors hover:bg-ivory tabular-nums"
              >
                {locale === 'id' ? 'Bandingkan' : 'Compare'} ({selectedRooms.length}/
                {MAX_COMPARE_ROOMS})
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={locale === 'id' ? 'Perbandingan kamar' : 'Room comparison'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: TIMING.fast, ease: ALPINE_EASE }}
            onClick={() => setModalOpen(false)}
            className="no-print fixed inset-0 z-50 flex items-center justify-center bg-pine-950/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: TIMING.medium, ease: ALPINE_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-xl border border-stone-border bg-white p-6 text-ink-900 shadow-xl sm:p-8"
            >
              <div className="flex items-center justify-between border-b border-stone-border pb-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-pine-900">
                    {locale === 'id' ? 'Bandingkan Kamar' : 'Compare Rooms'}
                  </h2>
                  <p className="mt-1 text-xs text-ink-600">
                    {locale === 'id'
                      ? 'Perbandingan ukuran, kapasitas, tarif, dan fasilitas kamar.'
                      : 'Side-by-side size, capacity, nightly rate, and key amenities.'}
                  </p>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close comparison"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-stone-border text-pine-900 hover:bg-stone-warm"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {selectedRooms.map((room) => (
                  <div
                    key={room.id}
                    className="flex flex-col rounded-xl border border-stone-border bg-stone-warm/40 p-5"
                  >
                    <img
                      src={room.image}
                      alt={room.name}
                      className="aspect-[16/10] w-full rounded-lg object-cover"
                    />
                    <h3 className="mt-4 font-display text-lg font-semibold text-pine-900">
                      {room.name}
                    </h3>
                    <p className="mt-1 text-base font-semibold text-cedar-700 tabular-nums">
                      <AnimatedPrice amountUsd={room.pricePerNightUsd} />{' '}
                      <span className="text-xs font-normal text-ink-600">
                        / {locale === 'id' ? 'malam' : 'night'}
                      </span>
                    </p>

                    <dl className="mt-4 space-y-2 border-y border-stone-border py-3 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-ink-600">{locale === 'id' ? 'Luas' : 'Space'}</dt>
                        <dd className="font-semibold text-pine-900 tabular-nums">{room.sizeSqm} m²</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-ink-600">{locale === 'id' ? 'Kapasitas' : 'Capacity'}</dt>
                        <dd className="font-semibold text-pine-900 tabular-nums">
                          {room.maxGuests} {locale === 'id' ? 'tamu' : 'guests'}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-ink-600">{locale === 'id' ? 'Lokasi' : 'Wing'}</dt>
                        <dd className="font-semibold text-pine-900">{room.elevation}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-600">{locale === 'id' ? 'Tempat Tidur' : 'Beds'}</dt>
                        <dd className="text-right font-semibold text-pine-900">{room.bedConfig}</dd>
                      </div>
                    </dl>

                    <ul className="mt-4 space-y-1.5 text-xs text-ink-700">
                      {room.amenities.slice(0, 4).map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cedar-600" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => handleBookRoom(room.id)}
                      className="mt-5 h-10 w-full cursor-pointer rounded-lg bg-pine-900 text-xs font-semibold text-white transition-colors hover:bg-cedar-600"
                    >
                      {locale === 'id' ? 'Pilih & Pesan' : 'Select & Book'}
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
