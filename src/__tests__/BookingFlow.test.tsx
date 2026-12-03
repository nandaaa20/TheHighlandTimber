import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { ToastProvider } from '@/context/ToastContext';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { BookingProvider } from '@/context/BookingContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { HomePage } from '@/pages/HomePage';
import { Navbar } from '@/components/layout/Navbar';
import { BookingPage } from '@/pages/BookingPage';
import { ReservationsPage } from '@/pages/ReservationsPage';
import { RoomDetailPage } from '@/pages/RoomDetailPage';
import { GalleryPage } from '@/pages/GalleryPage';
import { FaqAccordion } from '@/components/contact/FaqAccordion';

describe('BookingPage, GuestPicker, Availability, Reschedule, Gallery & FAQ integration', () => {
  afterEach(() => vi.unstubAllGlobals());

  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('runs the guided demo, restores its voucher and keeps the ordinary reservation intact', () => {
    vi.stubGlobal('IntersectionObserver', class {
      observe() {}
      unobserve() {}
      disconnect() {}
    });

    function mount(path: string) {
      return render(
        <CurrencyProvider>
          <ToastProvider>
            <PreferencesProvider>
              <BookingProvider>
                <MemoryRouter initialEntries={[path]}>
                  <Routes>
                    <Route element={<MainLayout />}>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/book" element={<BookingPage />} />
                      <Route path="/reservations" element={<ReservationsPage />} />
                    </Route>
                  </Routes>
                </MemoryRouter>
              </BookingProvider>
            </PreferencesProvider>
          </ToastProvider>
        </CurrencyProvider>,
      );
    }

    const ordinary = mount('/book');
    fireEvent.click(screen.getByRole('button', { name: /Use sample guest details/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Reservation/i }));
    const ordinaryBookings = localStorage.getItem('highland_timber_bookings_v1')!;
    expect(JSON.parse(ordinaryBookings)).toHaveLength(1);
    ordinary.unmount();

    const firstDemo = mount('/');
    fireEvent.click(screen.getByRole('button', { name: /Try the guided demo/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Summit Timber Chalet is full on/);
    expect(screen.getByRole('button', { name: /Confirm Reservation/i })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /Ridge Panorama Villa/i }));
    expect(screen.getByRole('heading', { name: /summary/i })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: /Use sample guest details/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Reservation/i }));
    firstDemo.unmount();
    const confirmedDemo = mount('/book');
    expect(screen.getByRole('heading', { name: /Reservation Confirmed/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Print E-Voucher/i }));
    confirmedDemo.unmount();

    mount('/book');
    const voucher = screen.getByRole('dialog', { name: /Reservation E-Voucher/i });
    expect(voucher).toHaveTextContent(/Sample voucher/);
    expect(voucher).toHaveTextContent('$3,560');
    fireEvent.keyDown(document, { key: 'Escape' });

    fireEvent.click(screen.getByRole('link', { name: /View My Stays/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Reschedule$/i }));
    const dialog = screen.getByRole('dialog', { name: /Reschedule stay/i });
    fireEvent.click(within(dialog).getByRole('button', { name: /^Check-in$/i }));
    fireEvent.click(within(dialog).getByRole('button', { name: /3 nights/i }));
    expect(dialog).toHaveTextContent('$593');
    expect(dialog).toHaveTextContent(/discount applies from 4 nights/i);
    fireEvent.click(within(dialog).getByRole('button', { name: /Save New Dates/i }));
    const updated = JSON.parse(sessionStorage.getItem('highland_timber_demo_v1')!);
    expect(updated.bookings[0]).toMatchObject({ totalUsd: 2967, nights: 3 });

    fireEvent.click(screen.getByRole('button', { name: /Restart demo/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Summit Timber Chalet is full on/);
    expect(JSON.parse(sessionStorage.getItem('highland_timber_demo_v1')!).bookings).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: /Exit demo/i }));
    expect(screen.getByRole('button', { name: /Try the guided demo/i })).toBeInTheDocument();
    expect(sessionStorage.getItem('highland_timber_demo_v1')).toBeNull();
    expect(localStorage.getItem('highland_timber_bookings_v1')).toBe(ordinaryBookings);
  });

  it('uses GuestPicker Family preset (4 guests), confirms reservation, and persists to localStorage', () => {
    render(
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <MemoryRouter initialEntries={['/book']}>
                <BookingPage />
              </MemoryRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /^Guests$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Family \(4\)/i }));
    expect(screen.getByRole('button', { name: /Confirm Reservation/i })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /Ridge Panorama Villa/i }));

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Nanda Pratama' },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'nanda@example.com' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Confirm Reservation/i }));

    expect(screen.getByRole('heading', { name: /Reservation Confirmed/i })).toBeInTheDocument();
    expect(screen.getByText(/Nanda Pratama/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Ridge Panorama Villa/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Print E-Voucher/i }));
    expect(screen.getByRole('dialog', { name: /Reservation E-Voucher/i })).toBeInTheDocument();

    const savedRaw = window.localStorage.getItem('highland_timber_bookings_v1');
    expect(savedRaw).toBeTruthy();
    const saved = JSON.parse(savedRaw!);
    expect(saved).toHaveLength(1);
    expect(saved[0].guests).toBe(4);
    expect(saved[0].roomId).toBe('ridge-panorama-villa');
    expect(saved[0].reference).toMatch(/^THT-/);
  });

  it('keeps a reservation in memory and warns when browser storage rejects writes', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => { throw new Error('Storage unavailable'); },
    });
    render(
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <MemoryRouter initialEntries={['/book']}>
                <Routes>
                  <Route element={<MainLayout />}>
                    <Route path="/book" element={<BookingPage />} />
                  </Route>
                </Routes>
              </MemoryRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Use sample guest details/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Reservation/i }));
    expect(screen.getByRole('heading', { name: /Reservation Confirmed/i })).toBeInTheDocument();
    expect(screen.getByText(/browser could not save the latest changes/i)).toBeInTheDocument();
  });

  it('preserves a reservation written by another tab after this form opened', () => {
    render(
      <CurrencyProvider>
        <ToastProvider>
          <BookingProvider>
            <MemoryRouter>
              <BookingPage />
            </MemoryRouter>
          </BookingProvider>
        </ToastProvider>
      </CurrencyProvider>,
    );

    const key = 'highland_timber_bookings_v1';
    localStorage.setItem(key, JSON.stringify([{ reference: 'THT-OTHER', status: 'cancelled' }]));
    fireEvent.click(screen.getByRole('button', { name: /Use sample guest details/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Reservation/i }));

    const saved = JSON.parse(localStorage.getItem(key)!);
    expect(saved).toHaveLength(2);
    expect(saved[1].reference).toBe('THT-OTHER');
  });

  it('blocks double-booking the same residence on overlapping dates', () => {
    render(
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <MemoryRouter initialEntries={['/book']}>
                <BookingPage />
              </MemoryRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Summit Timber Chalet/i }));
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'First Guest' },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'first@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Reservation/i }));
    expect(screen.getByRole('heading', { name: /Reservation Confirmed/i })).toBeInTheDocument();

    // Return to booking form with the same dates and single-unit Summit Chalet
    fireEvent.click(screen.getByRole('button', { name: /Book Another Stay/i }));

    expect(screen.getByText(/Booked for these dates/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Confirm Reservation/i })).toBeDisabled();
  });

  it('allows rescheduling a confirmed stay in My Stays and recalculates nights & total', () => {
    render(
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <MemoryRouter initialEntries={['/book']}>
                <BookingPage />
                <ReservationsPage />
              </MemoryRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>,
    );

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Reschedule Guest' },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'reschedule@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Reservation/i }));

    fireEvent.click(screen.getByRole('button', { name: /Reschedule/i }));
    const dialog = screen.getByRole('dialog', { name: /Reschedule stay/i });
    expect(dialog).toBeInTheDocument();

    // Open DateRangePicker inside modal and choose 5 nights preset (triggers 10% Long-Stay discount)
    const checkInButtons = screen.getAllByRole('button', { name: /^Check-in$/i });
    fireEvent.click(checkInButtons[checkInButtons.length - 1]);
    fireEvent.click(screen.getByRole('button', { name: /5 nights/i }));

    expect(screen.getByText(/Long-Stay Discount \(10%\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Save New Dates/i }));

    const saved = JSON.parse(window.localStorage.getItem('highland_timber_bookings_v1')!);
    expect(saved[0].nights).toBe(5);
    expect(saved[0].longStayDiscountUsd).toBeGreaterThan(0);
  });

  it('switches both UI copy and data add-ons (EN -> ID) without wiping typed form fields', () => {
    render(
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <MemoryRouter initialEntries={['/book']}>
                <Navbar />
                <BookingPage />
              </MemoryRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>,
    );

    const nameInput = screen.getByLabelText(/Full Name/i) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: 'Nanda' } });

    fireEvent.click(screen.getAllByRole('button', { name: /Switch currency/i })[0]);
    expect(document.documentElement.lang).toBe('en');
    expect(screen.getAllByText(/^Rp/).length).toBeGreaterThan(0);

    const toggleButtons = screen.getAllByRole('button', {
      name: /Switch language/i,
    });
    fireEvent.click(toggleButtons[0]);

    expect(screen.getByRole('heading', { name: /Reservasi Menginap Anda/i })).toBeInTheDocument();
    expect(screen.getByText(/Sesi Termal Senja Privat/i)).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('id');
    expect((screen.getByLabelText(/Nama Lengkap/i) as HTMLInputElement).value).toBe('Nanda');
  });

  it('opens custom DateRangePicker and applies a 5-night preset cleanly', () => {
    render(
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <MemoryRouter initialEntries={['/book']}>
                <BookingPage />
              </MemoryRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Check-in/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /5 nights/i }));
    expect(screen.getByText(/5 nights · 2 guests/i)).toBeInTheDocument();
  });

  it('opens PhotoLightbox on RoomDetailPage when clicking the main photo', () => {
    render(
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <MemoryRouter initialEntries={['/rooms/cedar-hearth-suite']}>
                <Routes>
                  <Route path="/rooms/:slug" element={<RoomDetailPage />} />
                </Routes>
              </MemoryRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Open fullscreen gallery/i }));
    expect(screen.getByRole('dialog', { name: /gallery lightbox/i })).toBeInTheDocument();
  });

  it('filters GalleryPage categories and toggles FaqAccordion items', () => {
    render(
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <MemoryRouter initialEntries={['/gallery']}>
                <GalleryPage />
                <FaqAccordion />
              </MemoryRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>,
    );

    expect(screen.getByText(/Twilight Timber & Slate Exterior/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Dining & Wellness/i }));
    expect(screen.getByText(/Wood-Fired Alpine Dining/i)).toBeInTheDocument();

    const thermalFaqBtn = screen.getByRole('button', {
      name: /When are the Cedar & Stone Thermal Springs open\?/i,
    });
    expect(thermalFaqBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(thermalFaqBtn);
    expect(thermalFaqBtn).toHaveAttribute('aria-expanded', 'true');
  });

  it('shows inline validation errors on /book when submitting empty Full Name or invalid Email Address', () => {
    render(
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <MemoryRouter initialEntries={['/book']}>
                <BookingPage />
              </MemoryRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>,
    );

    const nameInput = screen.getByLabelText(/Full Name/i);
    const emailInput = screen.getByLabelText(/Email Address/i);
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });

    const form = nameInput.closest('form')!;
    fireEvent.submit(form);

    expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/Please enter your full name\./i)).toBeInTheDocument();
    expect(screen.getByText(/Please enter a valid email address\./i)).toBeInTheDocument();
  });

  it('opens a confirmation alertdialog before cancelling a reservation and cancels on confirm', () => {
    render(
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <MemoryRouter initialEntries={['/book']}>
                <BookingPage />
                <ReservationsPage />
              </MemoryRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>,
    );

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Cancel Test Guest' },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'cancel@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Reservation/i }));

    fireEvent.click(screen.getByRole('button', { name: /^Cancel$/i }));
    const alertDialog = screen.getByRole('alertdialog');
    expect(alertDialog).toBeInTheDocument();
    expect(alertDialog).toHaveTextContent(/Are you sure you want to cancel reservation/i);

    fireEvent.click(screen.getByRole('button', { name: /Yes, Cancel/i }));

    const saved = JSON.parse(window.localStorage.getItem('highland_timber_bookings_v1')!);
    expect(saved[0].status).toBe('cancelled');
  });

  it('redirects /booking cleanly to /book', () => {
    render(
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <MemoryRouter initialEntries={['/booking']}>
                <Routes>
                  <Route path="/book" element={<BookingPage />} />
                  <Route path="/booking" element={<Navigate to="/book" replace />} />
                </Routes>
              </MemoryRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>,
    );

    expect(screen.getByRole('heading', { name: /Book Your Stay/i })).toBeInTheDocument();
  });

  it('persists booking draft in sessionStorage across component remount', () => {
    const tree = (
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <MemoryRouter initialEntries={['/book']}>
                <BookingPage />
              </MemoryRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>
    );

    const { unmount } = render(tree);

    fireEvent.click(screen.getByRole('button', { name: /Check-in/i }));
    fireEvent.click(screen.getByRole('button', { name: /5 nights/i }));
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Persisted Guest' },
    });

    unmount();

    render(tree);

    expect(screen.getByText(/5 nights · 2 guests/i)).toBeInTheDocument();
    expect((screen.getByLabelText(/Full Name/i) as HTMLInputElement).value).toBe(
      'Persisted Guest',
    );
  });
});
