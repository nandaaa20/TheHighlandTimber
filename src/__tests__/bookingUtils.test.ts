import { describe, expect, it } from 'vitest';
import {
  calculateBookingTotals,
  calculateNights,
  filterRoomsByCriteria,
  formatCurrency,
  getNextDayIso,
  getRoomAvailability,
  getBookingPriceSnapshot,
  getOccupiedNightsSet,
  hasOccupiedNightBetween,
  isPastDate,
  isRoomAvailable,
  rangesOverlap,
  resolveRoomForGuests,
  validatePromoCode,
} from '@/utils/booking';
import { BOOKING_ADDONS, ROOMS } from '@/data/rooms';
import type { ConfirmedBooking } from '@/types/hotel';

function makeBooking(overrides: Partial<ConfirmedBooking> = {}): ConfirmedBooking {
  return {
    reference: 'THT-TEST01',
    createdAt: '2026-12-01T00:00:00.000Z',
    roomId: 'cedar-hearth-suite',
    roomName: 'Cedar Hearth Suite',
    roomImage: '/images/suite-cedar-hearth.jpg',
    checkIn: '2026-12-10',
    checkOut: '2026-12-13',
    nights: 3,
    guests: 2,
    addonIds: [],
    addonNames: [],
    longStayDiscountUsd: 0,
    promoDiscountUsd: 0,
    subtotalUsd: 1260,
    taxUsd: 189,
    totalUsd: 1449,
    guestName: 'Test Guest',
    guestEmail: 'test@example.com',
    guestPhone: '',
    specialRequests: '',
    status: 'confirmed',
    ...overrides,
  };
}

describe('booking utilities', () => {
  it('calculates positive calendar nights and returns 0 for invalid ranges', () => {
    expect(calculateNights('2026-12-10', '2026-12-13')).toBe(3);
    expect(calculateNights('2026-12-10', '2026-12-10')).toBe(0);
    expect(calculateNights('2026-12-13', '2026-12-10')).toBe(0);
    expect(calculateNights('', '2026-12-10')).toBe(0);
  });

  it('guards empty or invalid dates safely in getNextDayIso and isPastDate', () => {
    expect(getNextDayIso('')).toBeNull();
    expect(getNextDayIso('not-a-date')).toBeNull();
    expect(getNextDayIso('2026-12-10')).toBe('2026-12-11');
    expect(isPastDate('2020-01-01')).toBe(true);
    expect(isPastDate('')).toBe(true);
  });

  it('formats USD and IDR currencies properly', () => {
    expect(formatCurrency(420, 'USD')).toBe('$420');
    expect(formatCurrency(100, 'IDR')).toContain('1.580.000');
  });

  it('keeps IDR price deltas consistent with the displayed totals', () => {
    const amount = (usd: number) => Number(formatCurrency(usd, 'IDR').replace(/\D/g, ''));
    expect(amount(2967) - amount(989)).toBe(amount(2967 - 989));
  });

  it('calculates room + per-guest and per-stay add-ons + 15% tax', () => {
    const suite = ROOMS[0]; // $420 / night
    const addons = [BOOKING_ADDONS[0], BOOKING_ADDONS[1]]; // $145 per_stay + $120 per_guest
    const totals = calculateBookingTotals(suite, 2, 2, addons);

    expect(totals.roomTotalUsd).toBe(840);
    expect(totals.addonsTotalUsd).toBe(145 + 240);
    expect(totals.subtotalUsd).toBe(1225);
    expect(totals.taxUsd).toBe(Math.round(1225 * 0.15));
    expect(totals.totalUsd).toBe(1225 + totals.taxUsd);
  });

  it('filters, sorts, and resolves eligible rooms when guest count exceeds current suite capacity', () => {
    const forFour = filterRoomsByCriteria(ROOMS, 'all', 4, 'price-asc');
    expect(forFour.length).toBe(2);
    expect(forFour[0].pricePerNightUsd).toBeLessThanOrEqual(forFour[1].pricePerNightUsd);

    const resolved = resolveRoomForGuests(ROOMS, 'cedar-hearth-suite', 5);
    expect(resolved.id).toBe('summit-timber-chalet');
    expect(resolved.maxGuests).toBeGreaterThanOrEqual(5);
  });

  it('applies automatic 10% long-stay discount for 4+ nights and validates promo codes', () => {
    const suite = ROOMS[0]; // $420 / night
    const longStay = calculateBookingTotals(suite, 4, 2, [], 'HIGHLAND15');

    expect(longStay.roomTotalUsd).toBe(1680);
    expect(longStay.longStayDiscountUsd).toBe(168);
    expect(longStay.appliedPromoCode).toBe('HIGHLAND15');
    expect(longStay.promoDiscountUsd).toBe(Math.round((1680 - 168) * 0.15));
    expect(longStay.totalSavingsUsd).toBe(longStay.longStayDiscountUsd + longStay.promoDiscountUsd);

    expect(validatePromoCode('WINTER20', 1)).toMatchObject({ valid: false, reason: 'min_nights' });
    expect(validatePromoCode('WINTER20', 2)).toMatchObject({ valid: true, percent: 20 });
    expect(validatePromoCode('BOGUS', 3)).toMatchObject({ valid: false, reason: 'invalid' });
  });

  it('uses the original room and add-on prices when quoting a new stay', () => {
    const addon = BOOKING_ADDONS.find((item) => item.billingType === 'per_guest')!;
    const booking = makeBooking({
      addonIds: [addon.id],
      priceSnapshot: { pricePerNightUsd: 400, addons: [{ ...addon, priceUsd: 50 }] },
    });
    const price = getBookingPriceSnapshot(booking)!;
    expect(calculateBookingTotals(price, 3, 2, price.addons).totalUsd).toBe(1495);
    expect(getBookingPriceSnapshot(makeBooking())?.pricePerNightUsd).toBe(420);
  });

  it('blocks Ridge only when both units overlap the same night', () => {
    const id = 'ridge-panorama-villa';
    const first = makeBooking({ roomId: id, checkIn: '2026-12-10', checkOut: '2026-12-13' });
    const second = makeBooking({ roomId: id, reference: 'other', checkIn: '2026-12-12', checkOut: '2026-12-14' });
    expect(getRoomAvailability(id, '2026-12-11', '2026-12-14', [first])).toEqual({
      remainingUnits: 1,
      firstFullNight: undefined,
    });
    expect(getRoomAvailability(id, '2026-12-11', '2026-12-14', [first, second])).toEqual({
      remainingUnits: 0,
      firstFullNight: '2026-12-12',
    });
    expect(isRoomAvailable(id, '2026-12-11', '2026-12-14', [first, second], 'other')).toBe(true);
    expect(isRoomAvailable(id, '2026-12-11', '2026-12-14', [first, second])).toBe(false);
    expect([...getOccupiedNightsSet(id, [first, second])]).toEqual(['2026-12-12']);
    expect(isRoomAvailable(id, '2026-12-11', '2026-12-14', [first, { ...second, status: 'cancelled' }])).toBe(true);
  });

  it('detects half-open date overlaps and allows same-day checkout/checkin turnaround', () => {
    expect(rangesOverlap('2026-12-10', '2026-12-13', '2026-12-12', '2026-12-15')).toBe(true);
    expect(rangesOverlap('2026-12-10', '2026-12-13', '2026-12-13', '2026-12-15')).toBe(false);
    expect(rangesOverlap('2026-12-13', '2026-12-15', '2026-12-10', '2026-12-13')).toBe(false);

    const existing = [
      makeBooking({ roomId: 'summit-timber-chalet', reference: 'THT-AAA111', checkIn: '2026-12-10', checkOut: '2026-12-13' }),
      makeBooking({
        roomId: 'summit-timber-chalet',
        reference: 'THT-CAN999',
        checkIn: '2026-12-20',
        checkOut: '2026-12-22',
        status: 'cancelled',
      }),
    ];

    expect(isRoomAvailable('summit-timber-chalet', '2026-12-11', '2026-12-12', existing)).toBe(false);
    expect(isRoomAvailable('summit-timber-chalet', '2026-12-13', '2026-12-15', existing)).toBe(true);
    expect(isRoomAvailable('summit-timber-chalet', '2026-12-08', '2026-12-10', existing)).toBe(true);
    expect(isRoomAvailable('summit-timber-chalet', '2026-12-20', '2026-12-22', existing)).toBe(true);
    expect(
      isRoomAvailable('summit-timber-chalet', '2026-12-10', '2026-12-13', existing, 'THT-AAA111'),
    ).toBe(true);

    const occupied = getOccupiedNightsSet('summit-timber-chalet', existing);
    expect(occupied.has('2026-12-10')).toBe(true);
    expect(occupied.has('2026-12-11')).toBe(true);
    expect(occupied.has('2026-12-12')).toBe(true);
    expect(occupied.has('2026-12-13')).toBe(false);

    expect(hasOccupiedNightBetween('2026-12-08', '2026-12-10', occupied)).toBe(false);
    expect(hasOccupiedNightBetween('2026-12-09', '2026-12-11', occupied)).toBe(true);
  });
});
