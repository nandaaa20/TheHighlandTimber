import { motion } from 'framer-motion';
import { Car, CloudSnow, Mail, MapPin, Phone } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { LocaleText } from '@/components/common/LocaleText';
import { MountainConditions } from '@/components/common/MountainConditions';
import { FaqAccordion } from '@/components/contact/FaqAccordion';
import { VIEWPORT_ONCE, fadeSettle } from '@/utils/motion';

export function ContactPage() {
  const { locale, t } = useCurrency();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-5xl">
          <LocaleText>{t.contact.title}</LocaleText>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-700 sm:text-lg">{t.contact.desc}</p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <motion.div
          variants={fadeSettle}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="space-y-5 lg:col-span-5"
        >
          <div className="rounded-xl border border-stone-border bg-white p-6">
            <h2 className="font-display text-xl font-semibold text-pine-900">
              {locale === 'id' ? 'Kontak contoh' : 'Sample contact details'}
            </h2>
            <ul className="mt-4 space-y-4 text-sm text-ink-700">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cedar-600" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-pine-900">{t.contact.passAddr}</p>
                  <p className="text-ink-600 tabular-nums">{t.contact.elevationLine}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-cedar-600" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-pine-900 tabular-nums">+62 21 5550 2140</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-cedar-600" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-pine-900">concierge@highlandtimber.com</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-stone-border bg-stone-warm/60 p-6">
            <h2 className="font-display text-xl font-semibold text-pine-900">
              {t.contact.gettingHere}
            </h2>
            <div className="mt-4 space-y-3.5 text-sm text-ink-700">
              <p className="flex items-start gap-3">
                <Car className="mt-0.5 h-4 w-4 shrink-0 text-cedar-600" aria-hidden="true" />
                <span>{t.contact.transferInfo}</span>
              </p>
              <p className="flex items-start gap-3">
                <CloudSnow className="mt-0.5 h-4 w-4 shrink-0 text-cedar-600" aria-hidden="true" />
                <span>{t.contact.weatherInfo}</span>
              </p>
            </div>
          </div>

          <MountainConditions variant="card" />
        </motion.div>

        <motion.div
          variants={fadeSettle}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="lg:col-span-7"
        >
          <div className="rounded-xl border border-stone-border bg-white p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-pine-900">
              {locale === 'id' ? 'Tentang prototipe' : 'About the prototype'}
            </h2>
            <p className="mt-2 text-sm text-ink-600">
              {locale === 'id' ? 'Highland adalah prototipe portofolio. Informasi kontak ini hanya untuk ilustrasi.' : 'Highland is a portfolio prototype. These contact details are illustrative.'}
            </p>
          </div>
        </motion.div>
      </div>

      <FaqAccordion />
    </div>
  );
}
