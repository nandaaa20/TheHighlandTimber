import { Link } from 'react-router-dom';
import { ArrowLeft, Mountain } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';

export function NotFoundPage() {
  const { t } = useCurrency();

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <Mountain className="h-8 w-8 text-cedar-600" aria-hidden="true" />
      <h1 className="mt-5 font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
        {t.notFound.title}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-ink-700">{t.notFound.desc}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-pine-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-cedar-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.notFound.backHome}</span>
        </Link>
        <Link
          to="/rooms"
          className="inline-flex h-11 items-center rounded-lg border border-stone-border bg-white px-5 text-sm font-semibold text-pine-900 transition-colors hover:bg-stone-warm"
        >
          {t.notFound.browseRooms}
        </Link>
      </div>
    </div>
  );
}
