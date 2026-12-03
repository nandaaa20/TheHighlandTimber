import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { CurrencyProvider, useCurrency } from '@/context/CurrencyContext';
import { BookingProvider } from '@/context/BookingContext';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { ToastProvider } from '@/context/ToastContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { ScrollToTop } from '@/components/common/ScrollToTop';
import { HomePage } from '@/pages/HomePage';

const RoomsPage = lazy(() =>
  import('@/pages/RoomsPage').then((m) => ({ default: m.RoomsPage })),
);
const RoomDetailPage = lazy(() =>
  import('@/pages/RoomDetailPage').then((m) => ({ default: m.RoomDetailPage })),
);
const ExperiencesPage = lazy(() =>
  import('@/pages/ExperiencesPage').then((m) => ({ default: m.ExperiencesPage })),
);
const GalleryPage = lazy(() =>
  import('@/pages/GalleryPage').then((m) => ({ default: m.GalleryPage })),
);
const BookingPage = lazy(() =>
  import('@/pages/BookingPage').then((m) => ({ default: m.BookingPage })),
);
const ReservationsPage = lazy(() =>
  import('@/pages/ReservationsPage').then((m) => ({ default: m.ReservationsPage })),
);
const ContactPage = lazy(() =>
  import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function RouteFallback() {
  const { locale } = useCurrency();
  return (
    <div role="status" className="flex min-h-[50vh] items-center justify-center px-4">
      <span className="sr-only">{locale === 'id' ? 'Memuat halaman' : 'Loading page'}</span>
      <div aria-hidden="true" className="h-8 w-8 animate-spin rounded-full border-2 border-stone-border border-t-cedar-600" />
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CurrencyProvider>
        <ToastProvider>
          <PreferencesProvider>
            <BookingProvider>
              <BrowserRouter>
                <ScrollToTop />
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    <Route element={<MainLayout />}>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/rooms" element={<RoomsPage />} />
                      <Route path="/rooms/:slug" element={<RoomDetailPage />} />
                      <Route path="/experiences" element={<ExperiencesPage />} />
                      <Route path="/gallery" element={<GalleryPage />} />
                      <Route path="/book" element={<BookingPage />} />
                      <Route path="/booking" element={<Navigate to="/book" replace />} />
                      <Route path="/reservations" element={<ReservationsPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="*" element={<NotFoundPage />} />
                    </Route>
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </BookingProvider>
          </PreferencesProvider>
        </ToastProvider>
      </CurrencyProvider>
    </MotionConfig>
  );
}

export default App;
