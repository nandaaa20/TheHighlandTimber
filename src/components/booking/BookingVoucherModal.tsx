import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mountain, Printer, X } from 'lucide-react';
import type { ConfirmedBooking } from '@/types/hotel';
import { useCurrency } from '@/context/CurrencyContext';
import { getLocalizedAddons } from '@/data/rooms';
import { ALPINE_EASE, TIMING } from '@/utils/motion';

interface BookingVoucherModalProps {
  booking: ConfirmedBooking | null;
  onClose: () => void;
}

export function BookingVoucherModal({ booking, onClose }: BookingVoucherModalProps) {
  const { locale, formatPrice } = useCurrency();
  const localizedAddons = getLocalizedAddons(locale);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const isOpen = Boolean(booking);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtnRef.current?.focus();

    return () => {
      const prev = previousFocusRef.current;
      if (prev && prev.isConnected) {
        prev.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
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
  }, [isOpen, onClose]);

  const resolvedAddonNames = booking
    ? booking.addonIds.map((id, idx) => {
        const found = localizedAddons.find((a) => a.id === id);
        return found ? found.name : booking.addonNames[idx] ?? id;
      })
    : [];

  return (
    <AnimatePresence>
      {booking && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={locale === 'id' ? 'E-Voucher Reservasi' : 'Reservation E-Voucher'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: TIMING.fast, ease: ALPINE_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-950/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: TIMING.medium, ease: ALPINE_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="print-voucher-root max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-stone-border bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-stone-border bg-pine-950 px-6 py-4 text-ivory sm:px-8">
              <div className="flex items-center gap-2.5">
                <Mountain className="h-5 w-5 text-brass-500" aria-hidden="true" />
                <div>
                  <p className="font-display text-base font-semibold leading-tight">
                    The Highland Timber
                  </p>
                  <p className="text-xs text-ivory/65 tabular-nums">
                    {locale === 'id' ? 'Contoh voucher · Simulasi' : 'Sample voucher · Simulation'}
                  </p>
                </div>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close voucher"
                className="no-print inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-ivory/20 text-ivory/80 hover:bg-pine-900 hover:text-ivory"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-stone-border pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                    {locale === 'id' ? 'Kode Referensi' : 'Booking Reference'}
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-pine-900">
                    {booking.reference}
                  </p>
                </div>
                <span className="rounded-lg bg-pine-900 px-3 py-1 text-xs font-semibold text-white">
                  {booking.status === 'confirmed'
                    ? locale === 'id'
                      ? 'Terkonfirmasi'
                      : 'Confirmed'
                    : locale === 'id'
                      ? 'Dibatalkan'
                      : 'Cancelled'}
                </span>
              </div>

              <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-ink-600">
                    {locale === 'id' ? 'Nama Tamu' : 'Guest'}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-pine-900">{booking.guestName}</dd>
                  <dd className="text-xs text-ink-600">{booking.guestEmail}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-600">
                    {locale === 'id' ? 'Kamar' : 'Room'}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-pine-900">{booking.roomName}</dd>
                  <dd className="text-xs text-ink-600 tabular-nums">
                    {booking.guests} {locale === 'id' ? 'tamu' : 'guests'} · {booking.nights}{' '}
                    {locale === 'id' ? 'malam' : booking.nights === 1 ? 'night' : 'nights'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-600">Check-in</dt>
                  <dd className="mt-0.5 font-semibold text-pine-900 tabular-nums">
                    {booking.checkIn} · 15:00
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-600">Check-out</dt>
                  <dd className="mt-0.5 font-semibold text-pine-900 tabular-nums">
                    {booking.checkOut} · 12:00
                  </dd>
                </div>
              </dl>

              {resolvedAddonNames.length > 0 && (
                <div className="mt-5 rounded-lg border border-stone-border bg-stone-warm/60 p-4 text-xs">
                  <p className="font-semibold uppercase tracking-wider text-ink-600">
                    {locale === 'id' ? 'Tambahan' : 'Add-ons'}
                  </p>
                  <p className="mt-1 text-pine-900">{resolvedAddonNames.join(' · ')}</p>
                </div>
              )}

              <div className="mt-5 space-y-2 border-t border-stone-border pt-5 text-sm">
                {booking.longStayDiscountUsd > 0 && (
                  <div className="flex justify-between text-pine-700">
                    <span>
                      {locale === 'id' ? 'Diskon Long-Stay (10%)' : 'Long-Stay Discount (10%)'}
                    </span>
                    <span className="font-semibold tabular-nums">
                      -{formatPrice(booking.longStayDiscountUsd)}
                    </span>
                  </div>
                )}
                {booking.promoDiscountUsd > 0 && booking.promoCode && (
                  <div className="flex justify-between text-pine-700">
                    <span>Promo ({booking.promoCode})</span>
                    <span className="font-semibold tabular-nums">
                      -{formatPrice(booking.promoDiscountUsd)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-ink-700">
                  <span>{locale === 'id' ? 'Pajak & Layanan (15%)' : 'Tax & Service (15%)'}</span>
                  <span className="tabular-nums">{formatPrice(booking.taxUsd)}</span>
                </div>
                <div className="flex justify-between border-t border-stone-border pt-3 text-base font-bold text-pine-900">
                  <span>{locale === 'id' ? 'Total Estimasi' : 'Total Amount'}</span>
                  <span className="tabular-nums">{formatPrice(booking.totalUsd)}</span>
                </div>
              </div>

              <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-border pt-5">
                <p className="text-xs text-ink-600">
                  Highland Ridge Pass, km 18 · +62 21 5550 2140
                </p>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-pine-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-cedar-600"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>{locale === 'id' ? 'Cetak / Simpan PDF' : 'Print / Save PDF'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
