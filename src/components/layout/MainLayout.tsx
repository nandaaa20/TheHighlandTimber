import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useBooking } from '@/context/BookingContext';
import { useCurrency } from '@/context/CurrencyContext';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ScrollProgress } from '@/components/common/ScrollProgress';
import { CompareDrawer } from '@/components/rooms/CompareDrawer';
import { ALPINE_EASE, TIMING } from '@/utils/motion';

export function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { demo, startDemo, exitDemo, storageFailed } = useBooking();
  const { locale } = useCurrency();

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-pine-900 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-ivory focus:shadow-lg"
      >
        Skip to main content
      </a>
      <ScrollProgress />
      <Navbar />
      {demo && (
        <div className="flex flex-wrap items-center justify-center gap-3 bg-pine-950 px-4 py-2 text-sm text-white">
          <strong>{locale === 'id' ? 'Demo terpandu' : 'Guided demo'}</strong>
          <button type="button" className="px-2 py-2 underline" onClick={() => { startDemo(demo.returnTo); navigate('/book'); }}>
            {locale === 'id' ? 'Ulangi demo' : 'Restart demo'}
          </button>
          <button type="button" className="px-2 py-2 underline" onClick={() => { exitDemo(); navigate(demo.returnTo); }}>
            {locale === 'id' ? 'Keluar dari demo' : 'Exit demo'}
          </button>
        </div>
      )}
      {storageFailed && <p role="status" className="bg-amber-50 px-4 py-3 text-center text-sm text-amber-950">
        {locale === 'id' ? 'Browser gagal menyimpan perubahan terakhir. Data itu mungkin hilang saat halaman dimuat ulang.' : 'The browser could not save the latest changes. They may be lost on reload.'}
      </p>}
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <motion.div
          key={location.pathname + ':' + (demo?.generation ?? 0)}
          initial={{ opacity: 0.001, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: TIMING.medium, ease: ALPINE_EASE }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <CompareDrawer />
    </div>
  );
}
