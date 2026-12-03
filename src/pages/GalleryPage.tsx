import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Expand, MapPin } from 'lucide-react';
import { getLocalizedGallery, type GalleryCategory } from '@/data/gallery';
import { useCurrency } from '@/context/CurrencyContext';
import { LocaleText } from '@/components/common/LocaleText';
import { PhotoLightbox } from '@/components/common/PhotoLightbox';
import { ALPINE_EASE, TIMING } from '@/utils/motion';

export function GalleryPage() {
  const { locale, t } = useCurrency();
  const [category, setCategory] = useState<'all' | GalleryCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const allPhotos = useMemo(() => getLocalizedGallery(locale), [locale]);
  const filteredPhotos = useMemo(
    () => (category === 'all' ? allPhotos : allPhotos.filter((p) => p.category === category)),
    [allPhotos, category],
  );

  const categories: { id: 'all' | GalleryCategory; label: string }[] = [
    { id: 'all', label: t.gallery.catAll },
    { id: 'architecture', label: t.gallery.catArchitecture },
    { id: 'suites', label: t.gallery.catSuites },
    { id: 'dining-wellness', label: t.gallery.catDiningWellness },
  ];

  const activePhoto = lightboxIndex !== null ? filteredPhotos[lightboxIndex] : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-5xl">
          <LocaleText>{t.gallery.title}</LocaleText>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-700 sm:text-lg">
          <LocaleText>{t.gallery.desc}</LocaleText>
        </p>
      </div>

      <div
        className="mt-8 flex flex-wrap items-center gap-1.5 border-b border-stone-border pb-4"
        role="group"
        aria-label={locale === 'id' ? 'Filter kategori galeri' : 'Filter gallery category'}
      >
        {categories.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                setLightboxIndex(null);
              }}
              className={`relative cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                active ? 'text-white' : 'text-ink-700 hover:bg-stone-warm hover:text-pine-900'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="gallery-category-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-pine-900"
                />
              )}
              <span className="relative z-10">{cat.label}</span>
            </button>
          );
        })}
      </div>

      <motion.div layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filteredPhotos.map((photo, index) => (
            <motion.button
              key={photo.id}
              layout
              type="button"
              onClick={() => setLightboxIndex(index)}
              initial={{ opacity: 0.001, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.001, scale: 0.98 }}
              transition={{ duration: TIMING.medium, ease: ALPINE_EASE }}
              className="group relative flex cursor-zoom-in flex-col overflow-hidden rounded-xl border border-stone-border bg-white text-left transition-colors hover:border-ink-600/40"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-warm">
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-pine-900 opacity-100 shadow-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>

              <div className="p-5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-cedar-700">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{photo.location}</span>
                </p>
                <h2 className="mt-1.5 font-display text-lg font-semibold text-pine-900">
                  {photo.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">{photo.caption}</p>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      <PhotoLightbox
        images={filteredPhotos.map((p) => p.src)}
        activeIndex={lightboxIndex ?? 0}
        title={activePhoto?.title ?? 'The Highland Timber'}
        open={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(next) => setLightboxIndex(next)}
      />
    </div>
  );
}
