import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  isBefore,
  isValid,
  parseISO,
  startOfToday,
} from 'date-fns';
import type { BookingAddon, ConfirmedBooking, CurrencyCode, Room } from '@/types/hotel';

import { BOOKING_ADDONS, ROOMS } from '@/data/rooms';

const USD_TO_IDR_RATE = 15800;
const TAX_AND_SERVICE_RATE = 0.15;
export const LONG_STAY_MIN_NIGHTS = 4;
const LONG_STAY_DISCOUNT_RATE = 0.1;

interface PromoCodeRule {
  code: string;
  percent: number;
  minNights: number;
}

const PROMO_CODES: Record<string, PromoCodeRule> = {
  HIGHLAND15: { code: 'HIGHLAND15', percent: 15, minNights: 1 },
  WINTER20: { code: 'WINTER20', percent: 20, minNights: 2 },
};

export interface PromoValidationResult {
  valid: boolean;
  code?: string;
  percent?: number;
  minNights?: number;
  reason?: 'empty' | 'invalid' | 'min_nights';
}

export function validatePromoCode(rawCode: string, nights: number): PromoValidationResult {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return { valid: false, reason: 'empty' };
  const rule = PROMO_CODES[normalized];
  if (!rule) return { valid: false, reason: 'invalid' };
  if (nights < rule.minNights) {
    return {
      valid: false,
      code: rule.code,
      minNights: rule.minNights,
      reason: 'min_nights',
    };
  }
  return { valid: true, code: rule.code, percent: rule.percent, minNights: rule.minNights };
}

export function isPastDate(dateStr: string): boolean {
  const parsed = parseISO(dateStr);
  if (!isValid(parsed)) return true;
  return isBefore(parsed, startOfToday());
}

export function getNextDayIso(dateStr: string): string | null {
  const parsed = parseISO(dateStr);
  if (!isValid(parsed)) return null;
  return format(addDays(parsed, 1), 'yyyy-MM-dd');
}

export function calculateNights(checkIn: string, checkOut: string): number {
  if (![checkIn, checkOut].every((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))) return 0;
  const start = parseISO(checkIn);
  const end = parseISO(checkOut);
  if (!isValid(start) || !isValid(end)) return 0;
  const diff = differenceInCalendarDays(end, start);
  return diff > 0 ? diff : 0;
}

export function formatCurrency(amountUsd: number, currency: CurrencyCode): string {
  if (currency === 'IDR') {
    const idrAmount = amountUsd * USD_TO_IDR_RATE;
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(idrAmount);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amountUsd);
}

export function calculateBookingTotals(
  room: Pick<Room, 'pricePerNightUsd'> | undefined,
  nights: number,
  guests: number,
  selectedAddons: BookingAddon[],
  promoCode = '',
) {
  if (!room || nights <= 0) {
    return {
      roomTotalUsd: 0,
      longStayDiscountUsd: 0,
      promoDiscountUsd: 0,
      appliedPromoCode: undefined as string | undefined,
      totalSavingsUsd: 0,
      addonsTotalUsd: 0,
      subtotalUsd: 0,
      taxUsd: 0,
      totalUsd: 0,
    };
  }

  const roomTotalUsd = room.pricePerNightUsd * nights;
  const longStayDiscountUsd =
    nights >= LONG_STAY_MIN_NIGHTS ? Math.round(roomTotalUsd * LONG_STAY_DISCOUNT_RATE) : 0;

  const afterLongStay = roomTotalUsd - longStayDiscountUsd;
  const promoCheck = validatePromoCode(promoCode, nights);
  const promoDiscountUsd =
    promoCheck.valid && promoCheck.percent
      ? Math.round(afterLongStay * (promoCheck.percent / 100))
      : 0;

  const addonsTotalUsd = selectedAddons.reduce((sum, addon) => {
    const multiplier = addon.billingType === 'per_guest' ? Math.max(1, guests) : 1;
    return sum + addon.priceUsd * multiplier;
  }, 0);

  const totalSavingsUsd = longStayDiscountUsd + promoDiscountUsd;
  const subtotalUsd = roomTotalUsd - totalSavingsUsd + addonsTotalUsd;
  const taxUsd = Math.round(subtotalUsd * TAX_AND_SERVICE_RATE);
  const totalUsd = subtotalUsd + taxUsd;

  return {
    roomTotalUsd,
    longStayDiscountUsd,
    promoDiscountUsd,
    appliedPromoCode: promoCheck.valid ? promoCheck.code : undefined,
    totalSavingsUsd,
    addonsTotalUsd,
    subtotalUsd,
    taxUsd,
    totalUsd,
  };
}

export function filterRoomsByCriteria(
  rooms: Room[],
  category: string,
  minGuests: number,
  sortBy: 'recommended' | 'price-asc' | 'price-desc' | 'size-desc',
): Room[] {
  const filtered = rooms.filter((room) => {
    const matchesCategory = category === 'all' || room.category === category;
    const matchesGuests = room.maxGuests >= minGuests;
    return matchesCategory && matchesGuests;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') return a.pricePerNightUsd - b.pricePerNightUsd;
    if (sortBy === 'price-desc') return b.pricePerNightUsd - a.pricePerNightUsd;
    if (sortBy === 'size-desc') return b.sizeSqm - a.sizeSqm;
    return Number(b.featured) - Number(a.featured);
  });
}

export function resolveRoomForGuests(rooms: Room[], currentRoomId: string, guests: number): Room {
  const current = rooms.find((r) => r.id === currentRoomId);
  if (current && current.maxGuests >= guests) {
    return current;
  }
  return rooms.find((r) => r.maxGuests >= guests) ?? rooms[rooms.length - 1];
}

export function generateBookingReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `THT-${suffix}`;
}

export function rangesOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  const aStart = parseISO(startA);
  const aEnd = parseISO(endA);
  const bStart = parseISO(startB);
  const bEnd = parseISO(endB);
  if (!isValid(aStart) || !isValid(aEnd) || !isValid(bStart) || !isValid(bEnd)) return false;
  if (!isBefore(aStart, aEnd) || !isBefore(bStart, bEnd)) return false;
  return isBefore(aStart, bEnd) && isBefore(bStart, aEnd);
}

export type InventoryReservation = Pick<ConfirmedBooking, 'reference' | 'roomId' | 'checkIn' | 'checkOut' | 'status'>;

export function isRoomAvailable(
  roomId: string,
  checkIn: string,
  checkOut: string,
  bookings: InventoryReservation[],
  excludeReference?: string,
): boolean {
  return (getRoomAvailability(roomId, checkIn, checkOut, bookings, excludeReference)?.remainingUnits ?? 0) > 0;
}

export function getRoomAvailability(
  roomId: string,
  checkIn: string,
  checkOut: string,
  bookings: InventoryReservation[],
  excludeReference?: string,
) {
  const room = ROOMS.find((candidate) => candidate.id === roomId);
  if (!room || !calculateNights(checkIn, checkOut)) return null;

  let remainingUnits = room.units;
  let firstFullNight: string | undefined;
  for (const [night, count] of getNightlyOccupancy(roomId, bookings, excludeReference)) {
    if (night < checkIn || night >= checkOut) continue;
    remainingUnits = Math.min(remainingUnits, Math.max(0, room.units - count));
    if (count >= room.units && (!firstFullNight || night < firstFullNight)) {
      firstFullNight = night;
    }
  }
  return { remainingUnits, firstFullNight };
}

export function getOccupiedNightsSet(
  roomId: string,
  bookings: InventoryReservation[],
  excludeReference?: string,
): Set<string> {
  const units = ROOMS.find((room) => room.id === roomId)?.units ?? 0;
  const counts = getNightlyOccupancy(roomId, bookings, excludeReference);
  return new Set([...counts].filter(([, count]) => count >= units).map(([night]) => night));
}

function getNightlyOccupancy(
  roomId: string,
  bookings: InventoryReservation[],
  excludeReference?: string,
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const b of bookings) {
    if (b.status !== 'confirmed' || b.roomId !== roomId || b.reference === excludeReference) {
      continue;
    }
    const start = parseISO(b.checkIn);
    const end = parseISO(b.checkOut);
    if (!isValid(start) || !isValid(end) || !isBefore(start, end)) continue;
    const lastNight = addDays(end, -1);
    if (isBefore(lastNight, start)) continue;
    for (const day of eachDayOfInterval({ start, end: lastNight })) {
      const date = format(day, 'yyyy-MM-dd');
      counts.set(date, (counts.get(date) ?? 0) + 1);
    }
  }
  return counts;
}

export function hasOccupiedNightBetween(
  checkIn: string,
  checkOut: string,
  occupiedNights: Set<string>,
): boolean {
  return Boolean(firstFullNight(checkIn, checkOut, occupiedNights));
}

export function firstFullNight(checkIn: string, checkOut: string, fullNights: Set<string>) {
  if (!calculateNights(checkIn, checkOut)) return undefined;
  return [...fullNights].filter((night) => checkIn <= night && night < checkOut).sort()[0];
}

export function getBookingPriceSnapshot(booking: ConfirmedBooking) {
  const room = ROOMS.find((room) => room.id === booking.roomId);
  if (!room) return undefined;
  return booking.priceSnapshot ?? {
    pricePerNightUsd: room.pricePerNightUsd,
    promoCode: booking.promoCode,
    addons: BOOKING_ADDONS.filter((addon) => booking.addonIds.includes(addon.id)),
  };
}
