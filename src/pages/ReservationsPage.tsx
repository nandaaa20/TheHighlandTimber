import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CalendarClock,
  Copy,
  Mountain,
  Printer,
  Search,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import type { ConfirmedBooking } from '@/types/hotel';
import { getLocalizedAddons } from '@/data/rooms';
import { useBooking } from '@/context/BookingContext';
import { useCurrency } from '@/context/CurrencyContext';
import { useToast } from '@/context/ToastContext';
import { AnimatedPrice } from '@/components/common/AnimatedPrice';
import { LocaleText } from '@/components/common/LocaleText';
import { BookingVoucherModal } from '@/components/booking/BookingVoucherModal';
import { RescheduleModal } from '@/components/booking/RescheduleModal';
import { ALPINE_EASE, TIMING } from '@/utils/motion';

export function ReservationsPage() {
  const { bookings, cancelBooking, removeBooking, demo, setDemoVoucher } = useBooking();
  const { locale, t } = useCurrency();
  const { showToast } = useToast();
  const [activeVoucher, setActiveVoucher] = useState<ConfirmedBooking | null>(() => bookings.find((booking) => booking.reference === demo?.voucher) ?? null);
  const [rescheduleTarget, setRescheduleTarget] = useState<ConfirmedBooking | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingAction, setPendingAction] = useState<{
    type: 'cancel' | 'remove';
    booking: ConfirmedBooking;
  } | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const cancelDialogBtnRef = useRef<HTMLButtonElement | null>(null);

  const closeConfirmDialog = useCallback(() => {
    setPendingAction(null);
    requestAnimationFrame(() => {
      if (triggerRef.current?.isConnected) {
        triggerRef.current.focus();
      }
    });
  }, []);

  useEffect(() => {
    if (!pendingAction) return;
    const frame = requestAnimationFrame(() => {
      cancelDialogBtnRef.current?.focus();
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeConfirmDialog();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [pendingAction, closeConfirmDialog]);

  const localizedAddons = getLocalizedAddons(locale);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      const matchesQuery =
        !q ||
        b.reference.toLowerCase().includes(q) ||
        b.roomName.toLowerCase().includes(q) ||
        b.guestName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, statusFilter, searchQuery]);

  const resolveAddonNames = (addonIds: string[], fallbackNames: string[]) => {
    if (!addonIds || addonIds.length === 0) return fallbackNames;
    return addonIds.map((id, idx) => {
      const found = localizedAddons.find((a) => a.id === id);
      return found ? found.name : fallbackNames[idx] ?? id;
    });
  };

  const handleCopyRef = (reference: string) => {
    void navigator.clipboard?.writeText(reference);
    showToast(
      locale === 'id' ? `Kode ${reference} disalin.` : `Copied reference ${reference}.`,
      'info',
    );
  };

  const handleCancel = (reference: string) => {
    cancelBooking(reference);
    showToast(
      locale === 'id'
        ? `Reservasi ${reference} dibatalkan.`
        : `Reservation ${reference} cancelled.`,
      'info',
    );
  };

  const handleRemove = (reference: string) => {
    removeBooking(reference);
    showToast(
      locale === 'id' ? `Riwayat ${reference} dihapus.` : `Record ${reference} removed.`,
      'info',
    );
  };

  const handleConfirmPendingAction = () => {
    if (!pendingAction) return;
    const { type, booking } = pendingAction;
    if (type === 'cancel') {
      handleCancel(booking.reference);
    } else {
      handleRemove(booking.reference);
    }
    setPendingAction(null);
  };

  const statusFilters: { id: 'all' | 'confirmed' | 'cancelled'; label: string }[] = [
    { id: 'all', label: locale === 'id' ? 'Semua' : 'All' },
    { id: 'confirmed', label: t.booking.statusConfirmed },
    { id: 'cancelled', label: t.booking.statusCancelled },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-5xl">
            <LocaleText>{t.reservations.title}</LocaleText>
          </h1>
          <p className="mt-2.5 text-base text-ink-700">{t.reservations.desc}</p>
        </div>
        <Link
          to="/book"
          className="inline-flex h-10 items-center rounded-lg bg-pine-900 px-5 text-sm font-semibold text-white hover:bg-cedar-600"
        >
          {t.reservations.newBtn}
        </Link>
      </div>

      {bookings.length > 0 && (
        <div className="mt-8 flex flex-col gap-3 border-b border-stone-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter stays">
            {statusFilters.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === tab.id
                    ? 'bg-pine-900 text-white'
                    : 'border border-stone-border bg-white text-ink-700 hover:border-cedar-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                locale === 'id' ? 'Cari kode THT- atau nama...' : 'Search THT- ref or name...'
              }
              aria-label={locale === 'id' ? 'Cari reservasi' : 'Search reservations'}
              className="h-10 w-full rounded-lg border border-stone-border bg-white pl-9 pr-3 text-xs text-pine-900 placeholder:text-ink-600/70"
            />
          </div>
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="mt-10 rounded-xl border border-stone-border bg-white p-10 text-center">
          <Mountain className="mx-auto h-8 w-8 text-cedar-600" aria-hidden="true" />
          <h2 className="mt-4 font-display text-xl font-semibold text-pine-900">
            {t.reservations.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">{t.reservations.emptyDesc}</p>
          <Link
            to="/rooms"
            className="mt-6 inline-flex h-10 items-center rounded-lg bg-pine-900 px-5 text-sm font-semibold text-white hover:bg-cedar-600"
          >
            {t.reservations.browseBtn}
          </Link>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="mt-8 rounded-xl border border-stone-border bg-white p-10 text-center">
          <p className="font-display text-lg font-semibold text-pine-900">
            {locale === 'id'
              ? 'Tidak ada reservasi yang cocok dengan filter.'
              : 'No reservations match your filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setSearchQuery('');
            }}
            className="mt-4 cursor-pointer rounded-lg bg-pine-900 px-4 py-2 text-xs font-semibold text-white hover:bg-cedar-600"
          >
            {t.rooms.resetFilters}
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <AnimatePresence mode="popLayout">
            {filteredBookings.map((booking) => (
              <motion.article
                key={booking.reference}
                layout
                initial={{ opacity: 0.001, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: TIMING.medium, ease: ALPINE_EASE }}
                className="grid gap-6 rounded-xl border border-stone-border bg-white p-5 sm:grid-cols-12 sm:p-6"
              >
                <div className="sm:col-span-4">
                  <img
                    src={booking.roomImage}
                    alt={booking.roomName}
                    className="aspect-[4/3] w-full rounded-lg object-cover"
                  />
                </div>

                <div className="flex flex-col justify-between sm:col-span-8">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold tracking-wider text-ink-600">
                          REF · {booking.reference}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyRef(booking.reference)}
                          aria-label={locale === 'id' ? 'Salin kode referensi' : 'Copy booking reference'}
                          className="inline-flex h-11 w-11 sm:h-8 sm:w-8 cursor-pointer items-center justify-center rounded-md border border-stone-border text-ink-600 transition-colors hover:border-cedar-600 hover:text-pine-900"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors duration-200 ${
                          booking.status === 'confirmed'
                            ? 'bg-pine-900 text-white'
                            : 'bg-stone-warm text-ink-600 line-through'
                        }`}
                      >
                        {booking.status === 'confirmed'
                          ? t.booking.statusConfirmed
                          : t.booking.statusCancelled}
                      </span>
                    </div>

                    <h2 className="mt-2 font-display text-xl font-semibold text-pine-900">
                      {booking.roomName}
                    </h2>

                    <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-700 tabular-nums">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-cedar-600" aria-hidden="true" />
                        {booking.checkIn} → {booking.checkOut} ({booking.nights}{' '}
                        {booking.nights === 1 ? t.booking.nightSingular : t.booking.nightPlural})
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-cedar-600" aria-hidden="true" />
                        {booking.guests}{' '}
                        {booking.guests === 1
                          ? t.booking.guestLowerSingular
                          : t.booking.guestLowerPlural}
                      </span>
                    </div>

                    {booking.addonNames.length > 0 && (
                      <p className="mt-2 text-xs text-ink-600">
                        {t.reservations.addonsLabel}:{' '}
                        {resolveAddonNames(booking.addonIds, booking.addonNames).join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-stone-border pt-4">
                    <div>
                      <p className="text-xs text-ink-600">
                        {t.reservations.guestLabel}: {booking.guestName}
                      </p>
                      <p className="text-lg font-semibold text-pine-900 tabular-nums">
                        <AnimatedPrice amountUsd={booking.totalUsd} />
                      </p>
                    </div>

                    {booking.status === 'confirmed' ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => setRescheduleTarget(booking)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-border bg-white px-3.5 py-2 text-xs font-semibold text-pine-900 transition-colors hover:border-cedar-600 hover:bg-stone-warm"
                        >
                          <CalendarClock className="h-3.5 w-3.5 text-cedar-600" aria-hidden="true" />
                          <span>{locale === 'id' ? 'Ubah Tanggal' : 'Reschedule'}</span>
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => { setActiveVoucher(booking); setDemoVoucher(booking.reference); }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-pine-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-cedar-600"
                        >
                          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>E-Voucher</span>
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={(e) => {
                            triggerRef.current = e.currentTarget;
                            setPendingAction({ type: 'cancel', booking });
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-border px-3.5 py-2 text-xs font-semibold text-ink-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.reservations.cancelBtn}</span>
                        </motion.button>
                      </div>
                    ) : (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={(e) => {
                          triggerRef.current = e.currentTarget;
                          setPendingAction({ type: 'remove', booking });
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-border px-3.5 py-2 text-xs font-semibold text-ink-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.reservations.removeBtn}</span>
                      </motion.button>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}

      <BookingVoucherModal booking={activeVoucher} onClose={() => { setActiveVoucher(null); setDemoVoucher(null); }} />
      <RescheduleModal booking={rescheduleTarget} onClose={() => setRescheduleTarget(null)} />

      {pendingAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-950/60 p-4 backdrop-blur-sm"
          onClick={closeConfirmDialog}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-action-title"
            aria-describedby="confirm-action-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-stone-border bg-white p-6 shadow-xl"
          >
            <h2
              id="confirm-action-title"
              className="font-display text-xl font-semibold text-pine-900"
            >
              {pendingAction.type === 'cancel'
                ? locale === 'id'
                  ? 'Batalkan Reservasi?'
                  : 'Cancel Reservation?'
                : locale === 'id'
                  ? 'Hapus Riwayat Reservasi?'
                  : 'Remove Reservation Record?'}
            </h2>
            <p id="confirm-action-desc" className="mt-2.5 text-sm leading-relaxed text-ink-700">
              {pendingAction.type === 'cancel'
                ? locale === 'id'
                  ? `Anda yakin ingin membatalkan reservasi ${pendingAction.booking.reference} (${pendingAction.booking.roomName})?`
                  : `Are you sure you want to cancel reservation ${pendingAction.booking.reference} (${pendingAction.booking.roomName})?`
                : locale === 'id'
                  ? `Anda yakin ingin menghapus riwayat ${pendingAction.booking.reference} (${pendingAction.booking.roomName}) dari daftar?`
                  : `Are you sure you want to remove ${pendingAction.booking.reference} (${pendingAction.booking.roomName}) from your stays list?`}
            </p>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                ref={cancelDialogBtnRef}
                type="button"
                onClick={closeConfirmDialog}
                className="h-10 cursor-pointer rounded-lg border border-stone-border bg-white px-4 text-xs font-semibold text-pine-900 transition-colors hover:bg-stone-warm"
              >
                {locale === 'id' ? 'Kembali' : 'Keep Stay'}
              </button>
              <button
                type="button"
                onClick={handleConfirmPendingAction}
                className="h-10 cursor-pointer rounded-lg bg-red-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-red-800"
              >
                {pendingAction.type === 'cancel'
                  ? locale === 'id'
                    ? 'Ya, Batalkan'
                    : 'Yes, Cancel'
                  : locale === 'id'
                    ? 'Ya, Hapus'
                    : 'Yes, Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
