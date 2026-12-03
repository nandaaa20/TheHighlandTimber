import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, X } from 'lucide-react';
import type { ConfirmedBooking } from '@/types/hotel';

import { useBooking } from '@/context/BookingContext';
import { useCurrency } from '@/context/CurrencyContext';
import { useToast } from '@/context/ToastContext';
import {
  calculateBookingTotals,
  calculateNights,
  getOccupiedNightsSet,
  isPastDate,
  isRoomAvailable,
  getBookingPriceSnapshot,
} from '@/utils/booking';
import { DateRangePicker } from '@/components/common/DateRangePicker';
import { AnimatedPrice } from '@/components/common/AnimatedPrice';
import { ALPINE_EASE, TIMING } from '@/utils/motion';

interface RescheduleModalProps {
  booking: ConfirmedBooking | null;
  onClose: () => void;
}

export function RescheduleModal({ booking, onClose }: RescheduleModalProps) {
  const { availabilityBookings: bookings, rescheduleBooking } = useBooking();
  const { locale, formatPrice } = useCurrency();
  const { showToast } = useToast();

  const [nextCheckIn, setNextCheckIn] = useState(booking?.checkIn ?? '');
  const [nextCheckOut, setNextCheckOut] = useState(booking?.checkOut ?? '');
  const [errorMsg, setErrorMsg] = useState('');
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const isOpen = Boolean(booking);

  useEffect(() => {
    if (booking) {
      setNextCheckIn(booking.checkIn);
      setNextCheckOut(booking.checkOut);
      setErrorMsg('');
    }
  }, [booking]);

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

  const occupiedNights = booking
    ? getOccupiedNightsSet(booking.roomId, bookings, booking.reference)
    : undefined;

  const priceSnapshot = booking ? getBookingPriceSnapshot(booking) : undefined;
  const nextNights = calculateNights(nextCheckIn, nextCheckOut);
  const pastStart = isPastDate(nextCheckIn);
  const available = booking
    ? isRoomAvailable(booking.roomId, nextCheckIn, nextCheckOut, bookings, booking.reference)
    : false;

  const previewTotals = calculateBookingTotals(
    priceSnapshot,
    nextNights,
    booking?.guests ?? 1,
    priceSnapshot?.addons ?? [],
    priceSnapshot?.promoCode ?? booking?.promoCode ?? '',
  );

  const handleSave = () => {
    if (!booking) return;
    setErrorMsg('');
    const res = rescheduleBooking(booking.reference, nextCheckIn, nextCheckOut);
    if (!res.ok) {
      if (res.reason === 'conflict') {
        setErrorMsg(
          locale === 'id'
            ? 'Tanggal yang dipilih bentrok dengan reservasi lain untuk kamar ini.'
            : 'Selected dates conflict with another confirmed reservation for this room.',
        );
      } else {
        setErrorMsg(
          locale === 'id'
            ? 'Pilih tanggal check-in & check-out yang valid.'
            : 'Please select valid check-in and check-out dates.',
        );
      }
      return;
    }

    showToast(
      locale === 'id'
        ? `Jadwal ${booking.reference} diperbarui (${res.booking.nights} malam).`
        : `Rescheduled ${booking.reference} (${res.booking.nights} nights).`,
      'success',
    );
    onClose();
  };

  return (
    <AnimatePresence>
      {booking && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={locale === 'id' ? 'Ubah tanggal menginap' : 'Reschedule stay'}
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
            className="w-full max-w-lg rounded-xl border border-stone-border bg-white p-6 text-ink-900 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-stone-border pb-4">
              <div className="flex items-center gap-2.5">
                <CalendarClock className="h-5 w-5 text-cedar-600" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-pine-900">
                    {locale === 'id' ? 'Ubah Tanggal Menginap' : 'Reschedule Stay'}
                  </h2>
                  <p className="text-xs text-ink-600 tabular-nums">
                    {booking.roomName} · {booking.reference}
                  </p>
                </div>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close reschedule modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-stone-border text-pine-900 hover:bg-stone-warm"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5">
              <DateRangePicker
                checkIn={nextCheckIn}
                checkOut={nextCheckOut}
                occupiedNights={occupiedNights}
                onChange={({ checkIn, checkOut }) => {
                  setNextCheckIn(checkIn);
                  setNextCheckOut(checkOut);
                  setErrorMsg('');
                }}
              />
            </div>

            <div className="mt-5 rounded-xl border border-stone-border bg-stone-warm/60 p-4 text-sm">
              <div className="flex items-center justify-between text-xs text-ink-600">
                <span>{locale === 'id' ? 'Jadwal Sebelumnya' : 'Previous Dates'}</span>
                <span className="tabular-nums">
                  {booking.checkIn} → {booking.checkOut} ({booking.nights}{' '}
                  {locale === 'id' ? 'malam' : booking.nights === 1 ? 'night' : 'nights'})
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between text-xs text-ink-700">
                <span>{locale === 'id' ? 'Total Sebelumnya' : 'Previous Total'}</span>
                <span className="tabular-nums">{formatPrice(booking.totalUsd)}</span>
              </div>

              {!booking.priceSnapshot && <p className="mt-2 text-xs">{locale === 'id' ? 'Penawaran baru memakai tarif katalog karena tarif awal belum tersimpan.' : 'This quote uses catalog rates because the original rates were not saved.'}</p>}
              {booking.longStayDiscountUsd > 0 && previewTotals.longStayDiscountUsd === 0 && (
                <p className="mt-2 text-xs">{locale === 'id' ? 'Diskon 10% berlaku mulai 4 malam.' : 'The 10% discount applies from 4 nights.'}</p>
              )}
              {(priceSnapshot?.promoCode ?? booking.promoCode) && !previewTotals.appliedPromoCode && (
                <p className="mt-2 text-xs">{locale === 'id' ? 'Promo tidak berlaku untuk durasi baru.' : 'The promo does not apply to the new stay length.'}</p>
              )}
              <p className="mt-2 text-xs">
                {locale === 'id' ? 'Selisih total' : 'Total change'} {previewTotals.totalUsd < booking.totalUsd ? '−' : '+'}{formatPrice(Math.abs(previewTotals.totalUsd - booking.totalUsd))}
              </p>
              {previewTotals.longStayDiscountUsd > 0 && (
                <div className="mt-2 flex items-center justify-between text-xs text-pine-700">
                  <span>{locale === 'id' ? 'Diskon Long-Stay (10%)' : 'Long-Stay Discount (10%)'}</span>
                  <span className="font-semibold tabular-nums">
                    -{formatPrice(previewTotals.longStayDiscountUsd)}
                  </span>
                </div>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-stone-border pt-3 font-semibold text-pine-900">
                <span>
                  {locale === 'id'
                    ? `Total Baru (${nextNights} malam)`
                    : `New Total (${nextNights} ${nextNights === 1 ? 'night' : 'nights'})`}
                </span>
                <AnimatedPrice amountUsd={previewTotals.totalUsd} />
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700">
                {errorMsg}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="h-10 cursor-pointer rounded-lg border border-stone-border bg-white px-4 text-xs font-semibold text-pine-900 hover:bg-stone-warm"
              >
                {locale === 'id' ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={nextNights <= 0 || pastStart || !available}
                onClick={handleSave}
                className="h-10 cursor-pointer rounded-lg bg-pine-900 px-5 text-xs font-semibold text-white transition-colors hover:bg-cedar-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {locale === 'id' ? 'Simpan Jadwal Baru' : 'Save New Dates'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
