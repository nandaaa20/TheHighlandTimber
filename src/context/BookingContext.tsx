import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { addDays, format } from 'date-fns';
import type { BookingDraft, ConfirmedBooking } from '@/types/hotel';
import { BOOKING_ADDONS, ROOMS } from '@/data/rooms';
import {
  calculateBookingTotals,
  calculateNights,
  generateBookingReference,
  isPastDate,
  isRoomAvailable,
  getBookingPriceSnapshot,
  type InventoryReservation,
} from '@/utils/booking';

const STORAGE_KEY = 'highland_timber_bookings_v1';
const DRAFT_STORAGE_KEY = 'highland_timber_draft_v1';

export type RescheduleResult =
  | { ok: true; booking: ConfirmedBooking }
  | { ok: false; reason: 'invalid_dates' | 'conflict' | 'not_found' };

interface BookingContextValue {
  draft: BookingDraft;
  bookings: ConfirmedBooking[];
  availabilityBookings: InventoryReservation[];
  demo: DemoSession | null;
  storageFailed: boolean;
  startDemo: (returnTo: string) => void;
  exitDemo: () => void;
  setDemoConfirmation: (reference: string | null) => void;
  setDemoVoucher: (reference: string | null) => void;
  updateDraft: (patch: Partial<BookingDraft>) => void;
  toggleAddon: (addonId: string) => void;
  confirmBooking: (guest: {
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    specialRequests: string;
    roomIdOverride?: string;
  }) => ConfirmedBooking | null;
  rescheduleBooking: (
    reference: string,
    nextCheckIn: string,
    nextCheckOut: string,
  ) => RescheduleResult;
  cancelBooking: (reference: string) => void;
  removeBooking: (reference: string) => void;
}

const DEMO_STORAGE_KEY = 'highland_timber_demo_v1';

interface DemoSession {
  draft: BookingDraft;
  bookings: ConfirmedBooking[];
  occupiedDate: string;
  returnTo: string;
  voucher: string | null;
  confirmation?: string | null;
  generation: number;
}

function loadDemo(): DemoSession | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(DEMO_STORAGE_KEY) ?? 'null');
    return value?.draft && Array.isArray(value.bookings) ? value : null;
  } catch {
    return null;
  }
}

const BookingContext = createContext<BookingContextValue | null>(null);

function createDefaultDraft(): BookingDraft {
  const today = new Date();
  return {
    checkIn: format(addDays(today, 7), 'yyyy-MM-dd'),
    checkOut: format(addDays(today, 10), 'yyyy-MM-dd'),
    adults: 2,
    children: 0,
    guests: 2,
    roomId: ROOMS[0].id,
    addonIds: [],
    promoCode: '',
  };
}

function loadStoredDraft(): BookingDraft {
  const fallback = createDefaultDraft();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<BookingDraft> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.checkIn !== 'string' ||
      typeof parsed.checkOut !== 'string' ||
      isPastDate(parsed.checkIn) ||
      calculateNights(parsed.checkIn, parsed.checkOut) <= 0
    ) {
      return fallback;
    }

    const adults =
      typeof parsed.adults === 'number' ? Math.max(1, Math.min(6, parsed.adults)) : fallback.adults;
    const children =
      typeof parsed.children === 'number'
        ? Math.max(0, Math.min(6 - adults, parsed.children))
        : fallback.children;
    const guests = adults + children;
    const roomId = ROOMS.find((room) => room.id === parsed.roomId)?.id ?? fallback.roomId;
    const addonIds = Array.isArray(parsed.addonIds)
      ? parsed.addonIds.filter((id): id is string => typeof id === 'string')
      : [];
    const promoCode = typeof parsed.promoCode === 'string' ? parsed.promoCode : '';

    return {
      checkIn: parsed.checkIn,
      checkOut: parsed.checkOut,
      adults,
      children,
      guests,
      roomId,
      addonIds,
      promoCode,
    };
  } catch {
    return fallback;
  }
}

function loadStoredBookings(fallback: ConfirmedBooking[] = []): ConfirmedBooking[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [ordinaryDraft, setOrdinaryDraft] = useState<BookingDraft>(loadStoredDraft);
  const [ordinaryBookings, setOrdinaryBookings] = useState<ConfirmedBooking[]>(() => loadStoredBookings());
  const [demo, setDemo] = useState(loadDemo);
  const [storageFailed, setStorageFailed] = useState(false);
  const draft = demo?.draft ?? ordinaryDraft;
  const bookings = demo?.bookings ?? ordinaryBookings;
  const draftRef = useRef(draft);
  const bookingsRef = useRef(bookings);
  const unsavedOrdinaryBookings = useRef(false);
  draftRef.current = draft;
  bookingsRef.current = bookings;

  const withDemoOccupancy = (items: ConfirmedBooking[]): InventoryReservation[] => demo
    ? [...items, {
        reference: 'DEMO-OCCUPANCY',
        roomId: ROOMS[3].id,
        checkIn: demo.occupiedDate,
        checkOut: format(addDays(new Date(demo.occupiedDate + 'T00:00:00'), 1), 'yyyy-MM-dd'),
        status: 'confirmed',
      }]
    : items;
  const availabilityBookings = withDemoOccupancy(bookings);

  const setDraft = (update: BookingDraft | ((current: BookingDraft) => BookingDraft)) => {
    const next = typeof update === 'function' ? update(draftRef.current) : update;
    draftRef.current = next;
    if (demo) setDemo((current) => current && { ...current, draft: next });
    else setOrdinaryDraft(next);
  };

  const readCurrentBookings = () => demo || unsavedOrdinaryBookings.current
    ? bookingsRef.current
    : loadStoredBookings(bookingsRef.current);

  const setBookings = (update: (current: ConfirmedBooking[]) => ConfirmedBooking[]) => {
    const next = update(readCurrentBookings());
    bookingsRef.current = next;
    if (demo) setDemo((current) => current && { ...current, bookings: next });
    else {
      setOrdinaryBookings(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        unsavedOrdinaryBookings.current = false;
      } catch {
        unsavedOrdinaryBookings.current = true;
        setStorageFailed(true);
      }
    }
  };

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(ordinaryDraft));
    } catch {
      setStorageFailed(true);
    }
  }, [ordinaryDraft]);

  useEffect(() => {
    const syncBookings = (event: StorageEvent) => {
      if ((event.key === STORAGE_KEY || event.key === null) && !unsavedOrdinaryBookings.current) {
        setOrdinaryBookings(loadStoredBookings());
      }
    };
    window.addEventListener('storage', syncBookings);
    return () => window.removeEventListener('storage', syncBookings);
  }, []);

  useEffect(() => {
    try {
      if (demo) sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demo));
      else sessionStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      setStorageFailed(true);
    }
  }, [demo]);

  const startDemo = (returnTo: string) => {
    const today = new Date();
    setDemo({
      draft: {
        ...createDefaultDraft(),
        checkOut: format(addDays(today, 11), 'yyyy-MM-dd'),
        adults: 2,
        children: 2,
        guests: 4,
        roomId: ROOMS[3].id,
      },
      bookings: [],
      occupiedDate: format(addDays(today, 8), 'yyyy-MM-dd'),
      returnTo: demo?.returnTo ?? returnTo,
      generation: (demo?.generation ?? 0) + 1,
      voucher: null,
      confirmation: null,
    });
  };

  const updateDraft = (patch: Partial<BookingDraft>) => {
    const prev = draftRef.current;
    const next = { ...prev, ...patch };
    let adults = next.adults;
    let children = next.children;

    if (patch.adults !== undefined || patch.children !== undefined) {
      adults = Math.max(1, Math.min(6, next.adults));
      children = Math.max(0, Math.min(6 - adults, next.children));
    } else if (patch.guests !== undefined) {
      const clampedTotal = Math.max(1, Math.min(6, next.guests));
      if (adults + children !== clampedTotal) {
        children = Math.min(children, Math.max(0, clampedTotal - 1));
        adults = Math.max(1, clampedTotal - children);
      }
    }

    const clampedGuests = adults + children;
    const updated: BookingDraft = {
      ...next,
      adults,
      children,
      guests: clampedGuests,
    };
    draftRef.current = updated;
    setDraft(updated);
  };

  const toggleAddon = (addonId: string) => {
    setDraft((prev) => {
      const exists = prev.addonIds.includes(addonId);
      return {
        ...prev,
        addonIds: exists
          ? prev.addonIds.filter((id) => id !== addonId)
          : [...prev.addonIds, addonId],
      };
    });
  };

  const confirmBooking = (guest: {
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    specialRequests: string;
    roomIdOverride?: string;
  }): ConfirmedBooking | null => {
    const targetRoomId = guest.roomIdOverride ?? draft.roomId;
    const room = ROOMS.find((candidate) => candidate.id === targetRoomId);
    const nights = calculateNights(draft.checkIn, draft.checkOut);

    if (
      !room ||
      nights <= 0 ||
      isPastDate(draft.checkIn) ||
      draft.guests > room.maxGuests ||
      !isRoomAvailable(room.id, draft.checkIn, draft.checkOut, withDemoOccupancy(readCurrentBookings()))
    ) {
      return null;
    }

    const selectedAddons = BOOKING_ADDONS.filter((a) => draft.addonIds.includes(a.id));
    const totals = calculateBookingTotals(room, nights, draft.guests, selectedAddons, draft.promoCode);

    const newBooking: ConfirmedBooking = {
      reference: generateBookingReference(),
      createdAt: new Date().toISOString(),
      roomId: room.id,
      roomName: room.name,
      roomImage: room.image,
      checkIn: draft.checkIn,
      checkOut: draft.checkOut,
      nights,
      guests: draft.guests,
      addonIds: selectedAddons.map((a) => a.id),
      addonNames: selectedAddons.map((a) => a.name),
      priceSnapshot: {
        pricePerNightUsd: room.pricePerNightUsd,
        addons: selectedAddons,
        promoCode: totals.appliedPromoCode,
      },
      longStayDiscountUsd: totals.longStayDiscountUsd,
      promoCode: totals.appliedPromoCode,
      promoDiscountUsd: totals.promoDiscountUsd,
      subtotalUsd: totals.subtotalUsd,
      taxUsd: totals.taxUsd,
      totalUsd: totals.totalUsd,
      guestName: guest.guestName.trim(),
      guestEmail: guest.guestEmail.trim(),
      guestPhone: guest.guestPhone.trim(),
      specialRequests: guest.specialRequests.trim(),
      status: 'confirmed',
    };

    setBookings((prev) => [newBooking, ...prev]);
    setDraft((prev) => ({ ...prev, addonIds: [], promoCode: '' }));
    return newBooking;
  };

  const rescheduleBooking = (
    reference: string,
    nextCheckIn: string,
    nextCheckOut: string,
  ): RescheduleResult => {
    const target = readCurrentBookings().find((b) => b.reference === reference);
    if (!target || target.status !== 'confirmed') {
      return { ok: false, reason: 'not_found' };
    }

    const nights = calculateNights(nextCheckIn, nextCheckOut);
    if (isPastDate(nextCheckIn) || nights <= 0) {
      return { ok: false, reason: 'invalid_dates' };
    }

    if (!isRoomAvailable(target.roomId, nextCheckIn, nextCheckOut, withDemoOccupancy(readCurrentBookings()), reference)) {
      return { ok: false, reason: 'conflict' };
    }

    const priceSnapshot = getBookingPriceSnapshot(target);
    if (!priceSnapshot) return { ok: false, reason: 'not_found' };
    const totals = calculateBookingTotals(
      priceSnapshot, nights, target.guests, priceSnapshot.addons, priceSnapshot.promoCode ?? target.promoCode ?? '',
    );

    const updated: ConfirmedBooking = {
      ...target,
      priceSnapshot,
      checkIn: nextCheckIn,
      checkOut: nextCheckOut,
      nights,
      longStayDiscountUsd: totals.longStayDiscountUsd,
      promoCode: totals.appliedPromoCode,
      promoDiscountUsd: totals.promoDiscountUsd,
      subtotalUsd: totals.subtotalUsd,
      taxUsd: totals.taxUsd,
      totalUsd: totals.totalUsd,
    };

    setBookings((prev) => prev.map((b) => (b.reference === reference ? updated : b)));
    return { ok: true, booking: updated };
  };

  const cancelBooking = (reference: string) => {
    setBookings((prev) =>
      prev.map((booking) =>
        booking.reference === reference ? { ...booking, status: 'cancelled' } : booking,
      ),
    );
  };

  const removeBooking = (reference: string) => {
    setBookings((prev) => prev.filter((booking) => booking.reference !== reference));
  };

  return (
    <BookingContext.Provider
      value={{
        draft,
        bookings,
        availabilityBookings,
        demo,
        storageFailed,
        startDemo,
        exitDemo: () => setDemo(null),
        setDemoConfirmation: (confirmation) => setDemo((current) => current && { ...current, confirmation }),
        setDemoVoucher: (voucher) => setDemo((current) => current && { ...current, voucher }),
        updateDraft,
        toggleAddon,
        confirmBooking,
        rescheduleBooking,
        cancelBooking,
        removeBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return ctx;
}
