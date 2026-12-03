import { motion } from 'framer-motion';
import { useCurrency } from '@/context/CurrencyContext';
import { ALPINE_EASE } from '@/utils/motion';

interface LocaleTextProps {
  children: string;
  className?: string;
}

export function LocaleText({ children, className = '' }: LocaleTextProps) {
  const { locale } = useCurrency();

  return (
    <motion.span
      key={`${locale}-${children}`}
      initial={{ opacity: 0.2, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: ALPINE_EASE }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.span>
  );
}
