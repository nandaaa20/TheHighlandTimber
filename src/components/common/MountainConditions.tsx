import { Compass, Flame } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';

interface MountainConditionsProps {
  variant?: 'bar' | 'card';
}

export function MountainConditions({ variant = 'bar' }: MountainConditionsProps) {
  const { locale } = useCurrency();

  const metrics = [
    {
      icon: Compass,
      label: locale === 'id' ? 'Jalur Hutan' : 'Ridge Trails',
      value: locale === 'id' ? 'Jalur Hutan' : 'Ridge Trails',
      note: locale === 'id' ? '2.140 mdpl' : '2,140m elevation',
    },
    {
      icon: Flame,
      label: locale === 'id' ? 'Kolam Termal' : 'Thermal Pool',
      value: '39°C',
      note: locale === 'id' ? 'Buka s/d 21.00' : 'Open until 21:00',
    },
  ];

  if (variant === 'card') {
    return (
      <div className="rounded-xl border border-stone-border bg-white p-6 text-ink-900">
        <div className="flex items-center justify-between border-b border-stone-border pb-3.5">
          <h2 className="font-display text-lg font-semibold text-pine-900">
            {locale === 'id' ? 'Kondisi Lokasi (2.140 mdpl)' : 'Lodge Conditions (2,140m)'}
          </h2>
          <span className="text-xs font-medium text-pine-700">
            {locale === 'id' ? 'Informasi contoh' : 'Sample information'}
          </span>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="rounded-lg bg-stone-warm/60 p-3">
                <dt className="flex items-center gap-1.5 text-xs text-ink-600">
                  <Icon className="h-3.5 w-3.5 text-cedar-600" aria-hidden="true" />
                  <span>{m.label}</span>
                </dt>
                <dd className="mt-1 font-display text-base font-semibold text-pine-900 tabular-nums">
                  {m.value}
                </dd>
                <p className="text-xs text-ink-600">{m.note}</p>
              </div>
            );
          })}
        </dl>
      </div>
    );
  }

  return (
    <section
      aria-label={locale === 'id' ? 'Fasilitas lodge' : 'Lodge facilities'}
      className="border-b border-stone-border bg-white text-ink-900"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-stone-border px-4 sm:px-6 lg:grid-cols-2 lg:divide-x lg:divide-y-0 lg:px-8">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="flex items-center gap-3 py-3.5 lg:px-6 lg:first:pl-0">
              <Icon className="h-4 w-4 shrink-0 text-cedar-600" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-ink-600">{m.label}</p>
                <p className="mt-0.5 flex items-baseline gap-2">
                  <span className="text-sm font-semibold text-pine-900 tabular-nums">{m.value}</span>
                  <span className="truncate text-xs text-ink-600">{m.note}</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
