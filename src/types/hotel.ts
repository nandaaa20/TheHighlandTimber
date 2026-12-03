export type RoomCategory = 'suite' | 'loft' | 'villa' | 'chalet';

export type CurrencyCode = 'USD' | 'IDR';

export interface Room {
  id: string;
  slug: string;
  name: string;
  category: RoomCategory;
  tagline: string;
  description: string;
  sizeSqm: number;
  maxGuests: number;
  units: number;
  bedConfig: string;
  view: string;
  elevation: string;
  pricePerNightUsd: number;
  featured: boolean;
  image: string;
  gallery: string[];
  amenities: string[];
  highlights: string[];
}

export interface Experience {
  id: string;
  addonId: string;
  title: string;
  category: string;
  schedule: string;
  duration: string;
  priceUsd: number;
  priceNote: string;
  summary: string;
  details: string;
  image: string;
}

export interface BookingAddon {
  id: string;
  name: string;
  description: string;
  priceUsd: number;
  billingType: 'per_stay' | 'per_guest';
}

export interface Testimonial {
  id: string;
  guestName: string;
  origin: string;
  stayLabel: string;
  quote: string;
}

export interface BookingDraft {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  guests: number;
  roomId: string;
  addonIds: string[];
  promoCode: string;
}

export interface ConfirmedBooking {
  reference: string;
  createdAt: string;
  roomId: string;
  roomName: string;
  roomImage: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  addonIds: string[];
  addonNames: string[];
  priceSnapshot?: { pricePerNightUsd: number; addons: BookingAddon[]; promoCode?: string };
  longStayDiscountUsd: number;
  promoCode?: string;
  promoDiscountUsd: number;
  subtotalUsd: number;
  taxUsd: number;
  totalUsd: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests: string;
  status: 'confirmed' | 'cancelled';
}
