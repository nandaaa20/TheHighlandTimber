import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Check, Mail, MapPin, Mountain, Phone } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { useToast } from '@/context/ToastContext';

export function Footer() {
  const { t } = useCurrency();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
    showToast(t.footer.dispatchesDone, 'success');
  };

  return (
    <footer className="border-t border-pine-800 bg-pine-950 text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5 text-ivory">
              <Mountain className="h-5 w-5 text-brass-500" aria-hidden="true" />
              <span className="font-display text-xl font-semibold tracking-tight">
                The Highland Timber
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/75">{t.footer.desc}</p>
            <div className="mt-5 space-y-2 text-sm text-ivory/80">
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-brass-500" aria-hidden="true" />
                <span>{t.footer.address}</span>
              </p>
              <p className="flex items-center gap-2.5 tabular-nums">
                <Phone className="h-4 w-4 shrink-0 text-brass-500" aria-hidden="true" />
                <span>{t.footer.phone}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brass-500" aria-hidden="true" />
                <span>concierge@highlandtimber.com</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:col-span-3">
            <div>
              <h2 className="font-display text-sm font-semibold text-ivory">{t.footer.explore}</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
                <li>
                  <Link to="/rooms" className="transition-colors hover:text-brass-500">
                    {t.nav.rooms}
                  </Link>
                </li>
                <li>
                  <Link to="/experiences" className="transition-colors hover:text-brass-500">
                    {t.footer.diningSpa}
                  </Link>
                </li>
                <li>
                  <Link to="/gallery" className="transition-colors hover:text-brass-500">
                    {t.nav.gallery}
                  </Link>
                </li>
                <li>
                  <Link to="/book" className="transition-colors hover:text-brass-500">
                    {t.nav.reserveCta}
                  </Link>
                </li>
                <li>
                  <Link to="/reservations" className="transition-colors hover:text-brass-500">
                    {t.footer.myReservations}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-sm font-semibold text-ivory">{t.footer.lodgeInfo}</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
                <li>
                  <Link to="/contact" className="transition-colors hover:text-brass-500">
                    {t.footer.arrivalTransfers}
                  </Link>
                </li>
                <li>
                  <span className="text-ivory/65">{t.footer.checkInTime}</span>
                </li>
                <li>
                  <span className="text-ivory/65">{t.footer.checkOutTime}</span>
                </li>
                <li>
                  <span className="text-ivory/65">{t.footer.season}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-4">
            <h2 className="font-display text-sm font-semibold text-ivory">
              {t.footer.dispatchesTitle}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ivory/75">{t.footer.dispatchesDesc}</p>
            {subscribed ? (
              <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-brass-500/40 bg-pine-900 px-4 py-3 text-sm text-ivory">
                <Check className="h-4 w-4 text-brass-500" aria-hidden="true" />
                <span>{t.footer.dispatchesDone}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <label htmlFor="footer-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="h-10 flex-1 rounded-lg border border-ivory/20 bg-pine-900 px-3.5 text-sm text-ivory placeholder:text-ivory/65 focus:border-brass-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 cursor-pointer rounded-lg bg-brass-500 px-5 text-sm font-semibold text-pine-950 transition-colors hover:bg-ivory"
                >
                  {t.footer.join}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-ivory/10 pt-6 text-xs text-ivory/55 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {t.footer.rights}
          </p>
          <p className="tabular-nums">46.5197° N, 7.9821° E · Elevation 2,140m</p>
        </div>
      </div>
    </footer>
  );
}
