import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ALPINE_EASE, TIMING } from '@/utils/motion';

interface PhotoLightboxProps {
  images: string[];
  activeIndex: number;
  title: string;
  open: boolean;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function PhotoLightbox({
  images,
  activeIndex,
  title,
  open,
  onClose,
  onChangeIndex,
}: PhotoLightboxProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtnRef.current?.focus();

    return () => {
      const prev = previousFocusRef.current;
      if (prev && prev.isConnected) {
        prev.focus();
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % images.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + images.length) % images.length);
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.getAttribute('aria-hidden') !== 'true');
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (e.shiftKey) {
          if (active === first || !dialogRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, activeIndex, images.length, onClose, onChangeIndex]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${title} gallery lightbox`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: TIMING.fast, ease: ALPINE_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-950/92 p-4 backdrop-blur-md sm:p-8"
        >
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="absolute right-5 top-5 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ivory/25 bg-pine-900/80 text-ivory transition-colors hover:bg-cedar-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-5xl flex-col items-center"
          >
            <div className="relative flex w-full items-center justify-center">
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChangeIndex((activeIndex - 1 + images.length) % images.length)}
                  aria-label="Previous photo"
                  className="absolute left-2 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ivory/25 bg-pine-950/75 text-ivory transition-colors hover:bg-cedar-600 sm:left-4"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              )}

              <AnimatePresence mode="wait">
                <motion.img
                  key={images[activeIndex]}
                  src={images[activeIndex]}
                  alt={`${title} — ${activeIndex + 1} of ${images.length}`}
                  initial={{ opacity: 0.25, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: ALPINE_EASE }}
                  className="max-h-[78vh] w-full rounded-2xl object-contain"
                />
              </AnimatePresence>

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChangeIndex((activeIndex + 1) % images.length)}
                  aria-label="Next photo"
                  className="absolute right-2 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ivory/25 bg-pine-950/75 text-ivory transition-colors hover:bg-cedar-600 sm:right-4"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="mt-4 flex items-center gap-3 text-xs font-medium text-ivory/80 tabular-nums">
              <span>{title}</span>
              <span>·</span>
              <span>
                {activeIndex + 1} / {images.length}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
