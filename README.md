# The Highland Timber

A bilingual (English / Indonesian) frontend portfolio prototype for **The Highland Timber**, a twelve-cabin mountain lodge at 2,140 meters elevation. Built with React 19, TypeScript, Vite, and Tailwind CSS v4.

## Features

- **Room Directory & Comparison:** Filter suites, lofts, villas, and chalets by category or guest capacity, sort by price or floor area, save favorites, and compare up to 3 rooms side by side.
- **Availability & Booking Flow:** Interactive date-range calendar with per-night availability across 12 cabins, guest stepper presets, optional add-ons, automatic 10% Long-Stay discount (4+ nights), promo codes (`HIGHLAND15`, `WINTER20`), and printable E-Voucher.
- **My Stays Management:** Local browser persistence (`localStorage`) with search, status filtering (`All / Confirmed / Cancelled`), and conflict-aware date rescheduling.
- **Bilingual & Dual Currency:** Choose English or Indonesian independently of USD or IDR.
- **Photo Gallery & Lightbox:** Filterable 9-photo architectural and facility gallery with keyboard-accessible fullscreen lightbox.

## Guided portfolio demo

1. From the home page, choose **Try the guided demo**. Summit is full for one night of a four-night trip for four guests.
2. Choose Ridge for the same dates, use the sample guest details, and confirm. Open the sample voucher to see the USD 3,560 total.
3. In **My Stays**, reschedule to three nights. The 10% long-stay discount expires and the total becomes USD 2,967, a saving of USD 593 including tax and service.
4. Restart the demo to repeat the scenario or exit to restore your ordinary search and stays.

The four room types represent 12 cabins. Each booking uses one unit from check-in through the night before checkout. Counting occupancy per night lets overlapping stays share a room type up to its unit count. A booking keeps its room and add-on prices when the guest moves dates.

Reservations are simulated in the browser. Ordinary stays use local storage. Open tabs pick up saved changes, but simultaneous writes are outside the prototype’s scope. The guided demo uses tab session storage and its example occupancy stays out of your ordinary history.

## Local Development

```bash
npm ci
npm run dev
```

## Scripts

- `npm run dev` — Start local Vite dev server
- `npm run test:run` — Run Vitest unit and integration suite once
- `npm run typecheck` — Run TypeScript type checking (`tsc -b`)
- `npm run build` — Type-check and build production bundle to `dist/`

## Project Structure

```text
public/
  images/          # 9 lodge, room, dining, thermal pool, and trail photographs
src/
  __tests__/       # Vitest unit & React Testing Library integration tests
  components/      # Layout, room cards, booking modals, and picker controls
  context/         # Booking, currency/locale, wishlist/compare, and toast state
  data/            # Room, add-on, experience, review, and gallery datasets
  i18n/            # EN / ID translation dictionaries
  pages/           # Route pages (Home, Rooms, Detail, Experiences, Gallery, Book, Reservations, Contact)
  utils/           # Pricing, date math, availability checks, and motion presets
```
