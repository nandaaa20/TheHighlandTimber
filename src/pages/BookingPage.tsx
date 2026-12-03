import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Copy, Printer, ShieldCheck, Tag, X } from 'lucide-react';
import { getLocalizedAddons, getLocalizedRooms } from '@/data/rooms';
import { useBooking } from '@/context/BookingContext';
import { useCurrency } from '@/context/CurrencyContext';
import { useToast } from '@/context/ToastContext';
import {
  LONG_STAY_MIN_NIGHTS,
  calculateBookingTotals,
  calculateNights,
  getOccupiedNightsSet,
  isPastDate,
  getRoomAvailability,
  validatePromoCode,
} from '@/utils/booking';
import { AnimatedPrice } from '@/components/common/AnimatedPrice';
import { DateRangePicker } from '@/components/common/DateRangePicker';
import { GuestPicker } from '@/components/common/GuestPicker';
import { LocaleText } from '@/components/common/LocaleText';
import { BookingVoucherModal } from '@/components/booking/BookingVoucherModal';
import { ALPINE_EASE, TIMING } from '@/utils/motion';
import type { ConfirmedBooking } from '@/types/hotel';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GUEST_STORAGE_KEY = 'highland_timber_guest_v1';

interface StoredGuestFields {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests: string;
}

const EMPTY_GUEST_FIELDS = { guestName: '', guestEmail: '', guestPhone: '', specialRequests: '' };

function loadStoredGuest(): StoredGuestFields {
  const empty: StoredGuestFields = {
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    specialRequests: '',
  };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.sessionStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<StoredGuestFields> | null;
    if (!parsed || typeof parsed !== 'object') return empty;
    return {
      guestName: typeof parsed.guestName === 'string' ? parsed.guestName : '',
      guestEmail: typeof parsed.guestEmail === 'string' ? parsed.guestEmail : '',
      guestPhone: typeof parsed.guestPhone === 'string' ? parsed.guestPhone : '',
      specialRequests: typeof parsed.specialRequests === 'string' ? parsed.specialRequests : '',
    };
  } catch {
    return empty;
  }
}

export function BookingPage() {
  const {
    draft,
    bookings,
    availabilityBookings,
    demo,
    setDemoVoucher,
    setDemoConfirmation,
    updateDraft,
    toggleAddon,
    confirmBooking,
  } = useBooking();
  const { locale, t, formatPrice } = useCurrency();
  const { showToast } = useToast();

  const [initialGuest] = useState<StoredGuestFields>(() => demo ? EMPTY_GUEST_FIELDS : loadStoredGuest());
  const [guestName, setGuestName] = useState(initialGuest.guestName);
  const [guestEmail, setGuestEmail] = useState(initialGuest.guestEmail);
  const [guestPhone, setGuestPhone] = useState(initialGuest.guestPhone);
  const [specialRequests, setSpecialRequests] = useState(initialGuest.specialRequests);
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [promoInput, setPromoInput] = useState(draft.promoCode);
  const [promoError, setPromoError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(() => bookings.find((booking) => booking.reference === (demo?.confirmation ?? demo?.voucher)) ?? null);
  const [voucherOpen, setVoucherOpen] = useState(Boolean(confirmed && demo?.voucher === confirmed.reference));
  const submitted = useRef(false);
  const summaryRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (demo || typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(
        GUEST_STORAGE_KEY,
        JSON.stringify({ guestName, guestEmail, guestPhone, specialRequests }),
      );
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [demo, guestName, guestEmail, guestPhone, specialRequests]);

  const rooms = getLocalizedRooms(locale);
  const addons = getLocalizedAddons(locale);
  const nights = calculateNights(draft.checkIn, draft.checkOut);
  const pastCheckIn = isPastDate(draft.checkIn);
  const eligibleRooms = rooms.filter((r) => r.maxGuests >= draft.guests);
  const selectedRoom = rooms.find((room) => room.id === draft.roomId) ?? rooms[0];
  const occupiedNights = getOccupiedNightsSet(selectedRoom.id, availabilityBookings);
  const roomAvailability = new Map(rooms.map((room) => [
    room.id,
    getRoomAvailability(room.id, draft.checkIn, draft.checkOut, availabilityBookings),
  ]));
  const selectedAvailability = roomAvailability.get(selectedRoom.id);
  const fullNight = selectedAvailability?.firstFullNight;
  const fits = selectedRoom.maxGuests >= draft.guests;
  const selectedRoomAvailable = (selectedAvailability?.remainingUnits ?? 0) > 0;
  const hasAlternative = eligibleRooms.some((room) => (roomAvailability.get(room.id)?.remainingUnits ?? 0) > 0);

  const selectedAddons = addons.filter((a) => draft.addonIds.includes(a.id));
  const totals = calculateBookingTotals(
    selectedRoom,
    nights,
    draft.guests,
    selectedAddons,
    draft.promoCode,
  );

  const handleApplyPromo = () => {
    setPromoError('');
    const result = validatePromoCode(promoInput, nights);
    if (!result.valid) {
      if (result.reason === 'min_nights') {
        setPromoError(
          locale === 'id'
            ? `Kode ${result.code} memerlukan minimal ${result.minNights} malam.`
            : `Code ${result.code} requires a minimum of ${result.minNights} nights.`,
        );
      } else {
        setPromoError(
          locale === 'id'
            ? 'Kode promo tidak valid. Coba HIGHLAND15 atau WINTER20.'
            : 'Invalid promo code. Try HIGHLAND15 or WINTER20.',
        );
      }
      return;
    }

    updateDraft({ promoCode: result.code! });
    setPromoInput(result.code!);
    showToast(
      locale === 'id'
        ? `Promo ${result.code} (-${result.percent}%) diterapkan.`
        : `Promo ${result.code} (-${result.percent}%) applied.`,
      'success',
    );
  };

  const handleRemovePromo = () => {
    updateDraft({ promoCode: '' });
    setPromoInput('');
    setPromoError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitted.current) return;
    setErrorMessage('');
    setNameError('');
    setEmailError('');

    if (pastCheckIn) {
      setErrorMessage(t.booking.errPastDate);
      return;
    }

    if (nights <= 0) {
      setErrorMessage(t.booking.errInvalidRange);
      return;
    }

    if (!fits) {
      setErrorMessage(locale === 'id' ? 'Pilih kabin yang muat untuk semua tamu.' : 'Choose a cabin that fits all guests.');
      return;
    }

    if (!selectedRoomAvailable) {
      setErrorMessage(
        locale === 'id'
          ? `${selectedRoom.name} sudah terisi pada tanggal tersebut. Pilih tanggal atau kamar lain.`
          : `${selectedRoom.name} is already booked for those dates. Choose different dates or another room.`,
      );
      return;
    }

    const trimmedName = guestName.trim();
    const trimmedEmail = guestEmail.trim();
    let hasFieldError = false;

    if (!trimmedName) {
      setNameError(
        locale === 'id' ? 'Nama lengkap wajib diisi.' : 'Please enter your full name.',
      );
      hasFieldError = true;
    }

    if (!trimmedEmail) {
      setEmailError(
        locale === 'id' ? 'Alamat email wajib diisi.' : 'Please enter your email address.',
      );
      hasFieldError = true;
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailError(
        locale === 'id'
          ? 'Masukkan format alamat email yang valid.'
          : 'Please enter a valid email address.',
      );
      hasFieldError = true;
    }

    if (hasFieldError) {
      setErrorMessage(t.booking.errMissingGuest);
      return;
    }

    const result = confirmBooking({
      guestName,
      guestEmail,
      guestPhone,
      specialRequests,
      roomIdOverride: selectedRoom.id,
    });

    if (!result) {
      setErrorMessage(t.booking.errGeneral);
      return;
    }

    submitted.current = true;
    if (!demo && typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(GUEST_STORAGE_KEY);
      } catch {
        // Ignore storage errors in restricted environments
      }
    }

    setConfirmed(result);
    setDemoConfirmation(result.reference);
    showToast(`${t.booking.confirmedTitle} · ${result.reference}`, 'success');
  };

  if (confirmed) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:py-20">
        <motion.div
          initial={{ opacity: 0.001, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: TIMING.medium, ease: ALPINE_EASE }}
          className="rounded-xl border border-stone-border bg-white p-6 sm:p-8"
        >
          <div className="flex items-center gap-3 text-pine-900">
            <svg
              viewBox="0 0 32 32"
              className="h-8 w-8 shrink-0 text-cedar-600"
              fill="none"
              aria-hidden="true"
            >
              <motion.circle
                cx="16"
                cy="16"
                r="14"
                stroke="currentColor"
                strokeWidth="2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.4, ease: ALPINE_EASE }}
              />
              <motion.path
                d="M10 16.5L14 20.5L22.5 12"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.15, duration: 0.3, ease: ALPINE_EASE }}
              />
            </svg>
            <h1 className="font-display text-2xl font-semibold sm:text-3xl">
              {t.booking.confirmedTitle}
            </h1>
          </div>

          <p className="mt-3 text-sm text-ink-700 sm:text-base">
            {t.booking.confirmedThank}{' '}
            <strong className="text-pine-900">{confirmed.guestName}</strong>.{' '}
            {t.booking.confirmedSub}
          </p>

          <div className="mt-6 rounded-xl border border-stone-border bg-stone-warm/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-border pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                  {t.booking.bookingRef}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <p className="font-mono text-lg font-bold text-pine-900">{confirmed.reference}</p>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(confirmed.reference);
                      showToast(
                        locale === 'id'
                          ? `Kode ${confirmed.reference} disalin.`
                          : `Copied reference ${confirmed.reference}.`,
                        'info',
                      );
                    }}
                    aria-label={locale === 'id' ? 'Salin kode referensi' : 'Copy booking reference'}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-stone-border bg-white text-ink-700 transition-colors hover:border-cedar-600 hover:text-pine-900"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <span className="rounded-lg bg-pine-900 px-3 py-1 text-xs font-semibold text-white">
                {t.booking.statusConfirmed}
              </span>
            </div>

            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-ink-600">{t.booking.residence}</dt>
                <dd className="font-semibold text-pine-900">{confirmed.roomName}</dd>
              </div>
              <div>
                <dt className="text-ink-600">{t.booking.stayDates}</dt>
                <dd className="font-semibold text-pine-900 tabular-nums">
                  {confirmed.checkIn} → {confirmed.checkOut} ({confirmed.nights}{' '}
                  {confirmed.nights === 1 ? t.booking.nightSingular : t.booking.nightPlural})
                </dd>
              </div>
              <div>
                <dt className="text-ink-600">{t.home.guests}</dt>
                <dd className="font-semibold text-pine-900 tabular-nums">{confirmed.guests}</dd>
              </div>
              <div>
                <dt className="text-ink-600">{t.booking.totalInclTax}</dt>
                <dd className="font-semibold text-pine-900 tabular-nums">
                  {formatPrice(confirmed.totalUsd)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => { setVoucherOpen(true); setDemoVoucher(confirmed.reference); }}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-pine-900 px-5 text-sm font-semibold text-white hover:bg-cedar-600"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'id' ? 'Cetak / E-Voucher' : 'Print E-Voucher'}</span>
            </button>
            <Link
              to="/reservations"
              className="inline-flex h-10 items-center rounded-lg border border-stone-border bg-white px-5 text-sm font-semibold text-pine-900 hover:bg-stone-warm"
            >
              {t.booking.viewMyStays}
            </Link>
            <button
              type="button"
              onClick={() => {
                submitted.current = false;
                setConfirmed(null);
                setDemoConfirmation(null);
              }}
              className="h-10 cursor-pointer rounded-lg border border-stone-border bg-white px-5 text-sm font-semibold text-pine-900 hover:bg-stone-warm"
            >
              {t.booking.bookAnother}
            </button>
          </div>
        </motion.div>

        <BookingVoucherModal
          booking={voucherOpen ? confirmed : null}
          onClose={() => { setVoucherOpen(false); setDemoVoucher(null); }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 pb-24 sm:px-6 lg:px-8 lg:py-16 lg:pb-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-5xl">
          <LocaleText>{t.booking.title}</LocaleText>
        </h1>
        <p className="mt-3 text-base text-ink-700">
          <LocaleText>{t.booking.desc}</LocaleText>
        </p>
      </div>

      <p className="mt-4 text-sm text-ink-700">
        {locale === 'id' ? 'Simulasi reservasi. Riwayat tersimpan di browser ini.' : 'Reservation simulation. History is stored in this browser.'}
      </p>
      <button type="button" className="mt-3 rounded-lg border border-stone-border px-4 py-2 text-sm font-medium" onClick={() => {
        setGuestName('Alex Taylor');
        setGuestEmail('alex@example.com');
        setGuestPhone('');
        setSpecialRequests('');
        setNameError('');
        setEmailError('');
      }}>
        {locale === 'id' ? 'Gunakan data contoh' : 'Use sample guest details'}
      </button>
      <form noValidate onSubmit={handleSubmit} className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-xl border border-stone-border bg-white p-6">
            <h2 className="font-display text-xl font-semibold text-pine-900">
              <LocaleText>{t.booking.step1}</LocaleText>
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3 sm:items-end">
              <div className="sm:col-span-2">
                <DateRangePicker
                  checkIn={draft.checkIn}
                  checkOut={draft.checkOut}
                  occupiedNights={occupiedNights}
                  onChange={({ checkIn: nextIn, checkOut: nextOut }) =>
                    updateDraft({ checkIn: nextIn, checkOut: nextOut })
                  }
                />
              </div>

              <div>
                <GuestPicker
                  adults={draft.adults}
                  childrenCount={draft.children}
                  onChange={({ adults, children, guests }) =>
                    updateDraft({ adults, children, guests })
                  }
                />
              </div>
            </div>
            {pastCheckIn && (
              <p role="alert" className="mt-3 text-sm font-medium text-red-700">
                {t.booking.errPastDate}
              </p>
            )}
            {!pastCheckIn && nights <= 0 && (
              <p role="alert" className="mt-3 text-sm font-medium text-red-700">
                {t.booking.errInvalidRange}
              </p>
            )}
            {!pastCheckIn && nights > 0 && !selectedRoomAvailable && (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-900"
              >
                {locale === 'id'
                  ? `${selectedRoom.name} penuh pada malam ${fullNight}. ${hasAlternative ? 'Pilih alternatif di bawah atau ubah tanggal.' : 'Semua tipe yang muat penuh dalam rentang ini. Ubah tanggal.'}`
                  : `${selectedRoom.name} is full on ${fullNight}. ${hasAlternative ? 'Choose an alternative below or adjust your dates.' : 'All cabins that fit are full within this range. Adjust your dates.'}`}
              </p>
            )}
          </section>

          <section className="rounded-xl border border-stone-border bg-white p-6">
            <h2 className="font-display text-xl font-semibold text-pine-900">{t.booking.step2}</h2>
            <p className="mt-1 text-sm text-ink-600">
              {t.booking.step2Hint} {draft.guests}{' '}
              {draft.guests === 1 ? t.booking.guestLowerSingular : t.booking.guestLowerPlural}.
            </p>

            {!fits && <p role="alert" className="mt-3 text-sm text-amber-900">
              {locale === 'id' ? 'Kabin terpilih terlalu kecil. Pilih alternatif untuk jumlah tamu ini.' : 'The selected cabin is too small. Choose an alternative for this group.'}
            </p>}
            <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
              {eligibleRooms.map((room) => {
                const isSelected = selectedRoom.id === room.id;
                const roomAvailable = (roomAvailability.get(room.id)?.remainingUnits ?? 0) > 0;
                const difference = calculateBookingTotals(room, nights, draft.guests, selectedAddons, draft.promoCode).totalUsd - totals.totalUsd;
                return (
                  <motion.button
                    key={room.id}
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    aria-pressed={isSelected}
                    disabled={nights > 0 && !roomAvailable}
                    onClick={() => {
                      updateDraft({ roomId: room.id });
                      summaryRef.current?.focus();
                    }}
                    className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                      isSelected
                        ? roomAvailable
                          ? 'border-pine-900 bg-stone-warm/70 ring-1 ring-pine-900'
                          : 'border-amber-600 bg-amber-50/70 ring-1 ring-amber-600'
                        : roomAvailable
                          ? 'border-stone-border bg-white hover:border-cedar-600'
                          : 'border-stone-border bg-stone-warm/40 opacity-85 hover:border-amber-500'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-display text-base font-semibold text-pine-900">
                        {room.name}
                      </span>
                      {isSelected && (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-pine-900 text-white">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                    {!isSelected && roomAvailable && !selectedRoomAvailable && (
                      <span className="mt-2 block text-xs font-medium text-pine-700">
                        {locale === 'id' ? 'Selisih total' : 'Total difference'} {difference > 0 ? '+' : difference < 0 ? '−' : ''}{formatPrice(Math.abs(difference))}
                      </span>
                    )}
                    {!roomAvailable && nights > 0 && (
                      <span className="mt-2 inline-block rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                        {locale === 'id' ? 'Terisi di tanggal ini' : 'Booked for these dates'}
                      </span>
                    )}
                    <p className="mt-1.5 text-xs text-ink-600 tabular-nums">
                      {room.sizeSqm} m² · {t.rooms.upToGuests} {room.maxGuests}{' '}
                      {t.booking.guestLowerPlural} · {room.bedConfig}
                    </p>
                    <p className="mt-3 text-base font-semibold text-pine-900 tabular-nums">
                      <AnimatedPrice amountUsd={room.pricePerNightUsd} />{' '}
                      <span className="text-xs font-normal text-ink-600">/ {t.booking.nightSingular}</span>
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-stone-border bg-white p-6">
            <h2 className="font-display text-xl font-semibold text-pine-900">{t.booking.step3}</h2>
            <div className="mt-4 space-y-3">
              {addons.map((addon) => {
                const checked = draft.addonIds.includes(addon.id);
                return (
                  <label
                    key={addon.id}
                    className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-4 transition-colors ${
                      checked
                        ? 'border-pine-900 bg-stone-warm/70'
                        : 'border-stone-border bg-white hover:border-cedar-600'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="mt-1 h-4 w-4 accent-pine-900"
                      />
                      <div>
                        <p className="text-sm font-semibold text-pine-900">{addon.name}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
                          {addon.description}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-pine-900 tabular-nums">
                        <AnimatedPrice amountUsd={addon.priceUsd} />
                      </p>
                      <p className="text-[11px] text-ink-600">
                        {addon.billingType === 'per_guest' ? t.booking.perGuest : t.booking.perStay}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          <section
            id="guest-details-step"
            className="rounded-xl border border-stone-border bg-white p-6"
          >
            <h2 className="font-display text-xl font-semibold text-pine-900">{t.booking.step4}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="guest-name" className="text-xs font-semibold text-ink-700">
                  {t.booking.fullName}
                </label>
                <input
                  id="guest-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? 'guest-name-error' : undefined}
                  placeholder="Elena Rostova"
                  className={`mt-1.5 h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-pine-900 placeholder:text-ink-600 ${
                    nameError ? 'border-red-600' : 'border-stone-border'
                  }`}
                />
                {nameError && (
                  <p
                    id="guest-name-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700"
                  >
                    {nameError}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="guest-email" className="text-xs font-semibold text-ink-700">
                  {t.booking.email}
                </label>
                <input
                  id="guest-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={guestEmail}
                  onChange={(e) => {
                    setGuestEmail(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? 'guest-email-error' : undefined}
                  placeholder="elena@example.com"
                  className={`mt-1.5 h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-pine-900 placeholder:text-ink-600 ${
                    emailError ? 'border-red-600' : 'border-stone-border'
                  }`}
                />
                {emailError && (
                  <p
                    id="guest-email-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700"
                  >
                    {emailError}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="guest-phone" className="text-xs font-semibold text-ink-700">
                  {t.booking.phone}
                </label>
                <input
                  id="guest-phone"
                  type="tel"
                  autoComplete="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+62 812 3456 7890"
                  className="mt-1.5 h-11 w-full rounded-lg border border-stone-border bg-white px-3.5 text-sm text-pine-900 placeholder:text-ink-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="guest-requests" className="text-xs font-semibold text-ink-700">
                  {t.booking.requests}
                </label>
                <textarea
                  id="guest-requests"
                  rows={3}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder={t.booking.requestsPlaceholder}
                  className="mt-1.5 w-full rounded-lg border border-stone-border bg-white p-3.5 text-sm text-pine-900 placeholder:text-ink-600"
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto rounded-xl border border-stone-border bg-white p-6">
            <h2 ref={summaryRef} tabIndex={-1} className="font-display text-xl font-semibold text-pine-900">
              {t.booking.summaryTitle}
            </h2>

            <div className="mt-4 flex items-center gap-3.5 border-b border-stone-border pb-4">
              <img
                src={selectedRoom.image}
                alt={selectedRoom.name}
                className="h-14 w-20 rounded-lg object-cover"
              />
              <div>
                <p className="font-display text-base font-semibold text-pine-900">
                  {selectedRoom.name}
                </p>
                <p className="text-xs text-ink-600 tabular-nums">
                  {nights} {nights === 1 ? t.booking.nightSingular : t.booking.nightPlural} ·{' '}
                  {draft.guests}{' '}
                  {draft.guests === 1 ? t.booking.guestLowerSingular : t.booking.guestLowerPlural}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-ink-700">
                <dt>
                  {t.booking.suiteLabel} ({nights} × {formatPrice(selectedRoom.pricePerNightUsd)})
                </dt>
                <dd className="font-medium text-pine-900 tabular-nums">
                  <AnimatedPrice amountUsd={totals.roomTotalUsd} />
                </dd>
              </div>

              {totals.longStayDiscountUsd > 0 && (
                <div className="flex justify-between text-pine-700">
                  <dt>
                    {locale === 'id'
                      ? `Diskon Long-Stay (${LONG_STAY_MIN_NIGHTS}+ malam · 10%)`
                      : `Long-Stay Savings (${LONG_STAY_MIN_NIGHTS}+ nights · 10%)`}
                  </dt>
                  <dd className="font-semibold tabular-nums">
                    -<AnimatedPrice amountUsd={totals.longStayDiscountUsd} />
                  </dd>
                </div>
              )}

              {totals.promoDiscountUsd > 0 && totals.appliedPromoCode && (
                <div className="flex justify-between text-pine-700">
                  <dt>Promo ({totals.appliedPromoCode})</dt>
                  <dd className="font-semibold tabular-nums">
                    -<AnimatedPrice amountUsd={totals.promoDiscountUsd} />
                  </dd>
                </div>
              )}

              {selectedAddons.map((addon) => {
                const multiplier =
                  addon.billingType === 'per_guest' ? Math.max(1, draft.guests) : 1;
                const addonPriceUsd = addon.priceUsd * multiplier;
                return (
                  <div key={addon.id} className="flex justify-between gap-3 text-ink-700">
                    <dt>
                      {addon.name}
                      {addon.billingType === 'per_guest' && draft.guests > 1
                        ? ` (×${draft.guests})`
                        : ''}
                    </dt>
                    <dd className="shrink-0 font-medium text-pine-900 tabular-nums">
                      <AnimatedPrice amountUsd={addonPriceUsd} />
                    </dd>
                  </div>
                );
              })}

              <div className="flex justify-between text-ink-700">
                <dt>{t.booking.taxLabel}</dt>
                <dd className="font-medium text-pine-900 tabular-nums">
                  <AnimatedPrice amountUsd={totals.taxUsd} />
                </dd>
              </div>

              <div className="flex justify-between border-t border-stone-border pt-3 text-base font-semibold text-pine-900">
                <dt>{t.booking.totalLabel}</dt>
                <dd className="tabular-nums">
                  <AnimatedPrice amountUsd={totals.totalUsd} />
                </dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-stone-border pt-4">
              <label
                htmlFor="promo-code"
                className="flex items-center gap-1.5 text-xs font-semibold text-ink-700"
              >
                <Tag className="h-3.5 w-3.5 text-cedar-600" aria-hidden="true" />
                <span>{locale === 'id' ? 'Kode Promo' : 'Promo Code'}</span>
              </label>

              {totals.appliedPromoCode ? (
                <div className="mt-2 flex items-center justify-between rounded-lg border border-pine-700/30 bg-stone-warm px-3 py-2 text-xs">
                  <span className="font-semibold text-pine-900">
                    {totals.appliedPromoCode}{' '}
                    <span className="font-normal text-pine-700">
                      ({locale === 'id' ? 'hemat' : 'saved'} {formatPrice(totals.promoDiscountUsd)})
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={handleRemovePromo}
                    aria-label={locale === 'id' ? 'Hapus kode promo' : 'Remove promo code'}
                    className="cursor-pointer rounded-md p-1 text-ink-600 hover:bg-white hover:text-pine-900"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="mt-2 flex gap-2">
                  <input
                    id="promo-code"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="HIGHLAND15"
                    className="h-10 flex-1 rounded-lg border border-stone-border bg-white px-3 text-xs font-medium uppercase text-pine-900 placeholder:normal-case placeholder:text-ink-600"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="h-10 cursor-pointer rounded-lg border border-pine-900 px-3.5 text-xs font-semibold text-pine-900 transition-colors hover:bg-pine-900 hover:text-white"
                  >
                    {locale === 'id' ? 'Pakai' : 'Apply'}
                  </button>
                </div>
              )}

              {promoError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                  {promoError}
                </p>
              )}

              {nights > 0 && nights < LONG_STAY_MIN_NIGHTS && (
                <p className="mt-2 text-xs text-ink-600">
                  {locale === 'id'
                    ? `Menginap ${LONG_STAY_MIN_NIGHTS}+ malam otomatis hemat 10%.`
                    : `Stay ${LONG_STAY_MIN_NIGHTS}+ nights for automatic 10% off.`}
                </p>
              )}
            </div>

            {errorMessage && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700">
                {errorMessage}
              </p>
            )}

            <motion.button
              type="submit"
              whileTap={{ scale: 0.985 }}
              disabled={nights <= 0 || pastCheckIn || !fits || !selectedRoomAvailable}
              className="mt-6 h-11 w-full cursor-pointer rounded-lg bg-pine-900 text-sm font-semibold text-white transition-colors hover:bg-cedar-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t.booking.confirmBtn}
            </motion.button>

            <p className="mt-3 text-center text-xs text-ink-600">{t.booking.policyNote}</p>

            <ul className="mt-4 space-y-1.5 border-t border-stone-border pt-3.5 text-xs text-ink-600">
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine-700" aria-hidden="true" />
                <span>
                  {locale === 'id'
                    ? 'Pembatalan gratis hingga 7 hari sebelum kedatangan'
                    : 'Free cancellation up to 7 days before arrival'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine-700" aria-hidden="true" />
                <span>
                  {locale === 'id'
                    ? 'Check-in mulai pukul 15.00 · Antar-jemput 4x4 musim dingin tersedia'
                    : 'Check-in from 15:00 · Winter 4x4 mountain transfer available'}
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </form>

      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-stone-border bg-ivory/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-ink-600">
              {t.booking.totalLabel}
            </p>
            <p className="text-base font-semibold text-pine-900 tabular-nums">
              <AnimatedPrice amountUsd={totals.totalUsd} />
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              document.getElementById('guest-details-step')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="h-11 cursor-pointer rounded-lg bg-pine-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-cedar-600"
          >
            {locale === 'id' ? 'Tinjau & Pesan' : 'Review & Book'}
          </button>
        </div>
      </div>
    </div>
  );
}
