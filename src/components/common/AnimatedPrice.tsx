import { AnimatePresence, motion } from 'framer-motion';
import { useCurrency } from '@/context/CurrencyContext';
import { ALPINE_EASE, TIMING } from '@/utils/motion';

interface AnimatedPriceProps {
  amountUsd: number;
  className?: string;
}

export function AnimatedPrice({ amountUsd, className = '' }: AnimatedPriceProps) {
  const { currency, formatPrice } = useCurrency();
  const formatted = formatPrice(amountUsd);

  return (
    <span className={`inline-block tabular-nums ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={`${currency}-${formatted}`}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: TIMING.fast, ease: ALPINE_EASE }}
          className="inline-block"
        >
          {formatted}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
