import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { getLocalizedExperiences } from '@/data/experiences';
import { useCurrency } from '@/context/CurrencyContext';
import { useBooking } from '@/context/BookingContext';
import { useToast } from '@/context/ToastContext';
import { AnimatedPrice } from '@/components/common/AnimatedPrice';
import { LocaleText } from '@/components/common/LocaleText';
import { ALPINE_EASE, TIMING, VIEWPORT_ONCE } from '@/utils/motion';

export function ExperiencesPage() {
  const { locale, t } = useCurrency();
  const { draft, updateDraft } = useBooking();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const experiences = getLocalizedExperiences(locale);

  const handleAddToStay = (addonId: string, title: string) => {
    if (!draft.addonIds.includes(addonId)) {
      updateDraft({ addonIds: [...draft.addonIds, addonId] });
    }
    showToast(
      locale === 'id' ? `${title} ditambahkan ke reservasi.` : `${title} added to your booking.`,
      'success',
    );
    navigate('/book');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-pine-900 sm:text-5xl">
          <LocaleText>{t.experiences.title}</LocaleText>
        </h1>
        <p className="mt-4 max-w-prose text-base leading-relaxed text-ink-700 sm:text-lg">
          <LocaleText>{t.experiences.desc}</LocaleText>
        </p>
      </div>

      <div className="mt-14 space-y-16">
        {experiences.map((exp, index) => (
          <motion.article
            key={exp.id}
            initial={{ opacity: 0.001, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: TIMING.medium, ease: ALPINE_EASE }}
            className="grid items-center gap-10 border-b border-stone-border pb-16 last:border-b-0 lg:grid-cols-12"
          >
            <div className={`lg:col-span-6 ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
              <div className="overflow-hidden rounded-xl border border-stone-border bg-white">
                <img
                  src={exp.image}
                  alt={exp.title}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className={`lg:col-span-6 ${index % 2 === 1 ? 'lg:order-1' : ''}`}>
              <p className="text-xs font-semibold text-cedar-700">{exp.category}</p>
              <h2 className="mt-2.5 font-display text-2xl font-semibold leading-[1.15] tracking-[-0.03em] text-pine-900 sm:text-3xl">
                {exp.title}
              </h2>
              <p className="mt-4 max-w-prose text-base leading-relaxed text-ink-700">{exp.details}</p>

              <dl className="mt-6 grid gap-3 border-y border-stone-border py-4 text-sm text-ink-700 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-cedar-600" aria-hidden="true" />
                  <span>{exp.schedule}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-cedar-600" aria-hidden="true" />
                  <span>
                    {t.experiences.duration}: {exp.duration}
                  </span>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-2xl font-semibold text-pine-900 tabular-nums">
                    <AnimatedPrice amountUsd={exp.priceUsd} />
                  </p>
                  <p className="text-xs text-ink-600">{exp.priceNote}</p>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleAddToStay(exp.addonId, exp.title)}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-pine-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-cedar-600"
                >
                  <span>{t.experiences.addToStay}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </motion.button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
