# The Highland Timber

A bilingual reservation prototype for a 12-cabin mountain lodge. Browse cabins, check availability, and manage a simulated stay. Built with React, TypeScript, Vite, and Tailwind CSS.

## Try the guided demo

1. On the home page, select **Try the guided demo**. The scenario starts with four guests, four nights, and Summit Chalet full for one of those nights.
2. Choose **Ridge Panorama Villa** for the same dates. Use the sample guest details, then confirm and open the sample voucher. The total is **US$3,560**.
3. In **My Stays**, shorten the reservation to three nights. The 10% long-stay discount no longer applies, and the total falls to **US$2,967**.
4. Restart the demo to repeat the scenario, or exit to return to your regular search and stays.

Availability is checked for each night from check-in up to checkout. Rescheduling keeps the original cabin and add-on rates. Standard reservations are stored in the browser, and guided demo data is scoped to the tab.

## Run locally

```bash
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run test:run` | Runs the unit and integration tests once. |
| `npm run typecheck` | Checks TypeScript types. |
| `npm run build` | Builds the production bundle in `dist/`. |
| `npm run preview` | Serves the production build locally. |

## Where to look

- [Booking rules](src/utils/booking.ts) cover nightly availability, promotions, and totals.
- [Booking state](src/context/BookingContext.tsx) manages reservations and the guided demo.
- [Integration tests](src/__tests__/BookingFlow.test.tsx) cover reservation, rescheduling, demo isolation, and voucher restoration.
