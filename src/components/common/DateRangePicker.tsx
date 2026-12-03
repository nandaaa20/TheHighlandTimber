import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  isValid,
  parseISO,
  startOfMonth,
  startOfToday,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { enUS, id as idLocale } from 'date-fns/locale';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { calculateNights, hasOccupiedNightBetween } from '@/utils/booking';
import { ALPINE_EASE, TIMING } from '@/utils/motion';

interface DateRangePickerProps {
  checkIn: string;
  checkOut: string;
  onChange: (next: { checkIn: string; checkOut: string }) => void;
  compact?: boolean;
  occupiedNights?: Set<string>;
}

export function DateRangePicker({
  checkIn,
  checkOut,
  onChange,
  compact = false,
  occupiedNights,
}: DateRangePickerProps) {
  const { locale, t } = useCurrency();
  const dateFnsLocale = locale === 'id' ? idLocale : enUS;
  const today = startOfToday();

  const startDate = useMemo(() => {
    const parsed = parseISO(checkIn);
    return isValid(parsed) ? parsed : addDays(today, 7);
  }, [checkIn, today]);

  const endDate = useMemo(() => {
    const parsed = parseISO(checkOut);
    return isValid(parsed) ? parsed : addDays(startDate, 3);
  }, [checkOut, startDate]);

  const [open, setOpen] = useState(false);
  const [selectingField, setSelectingField] = useState<'checkIn' | 'checkOut'>('checkIn');
  const [viewMonth, setViewMonth] = useState<Date>(() => startOfMonth(startDate));
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [monthDir, setMonthDir] = useState<1 | -1>(1);

  const containerRef = useRef<HTMLDivElement>(null);
  const checkInTriggerRef = useRef<HTMLButtonElement>(null);
  const checkOutTriggerRef = useRef<HTMLButtonElement>(null);
  const dayButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pendingFocusIsoRef = useRef<string | null>(null);
  const nights = calculateNights(checkIn, checkOut);

  const restoreTriggerFocus = useCallback(() => {
    const trigger =
      selectingField === 'checkOut' ? checkOutTriggerRef.current : checkInTriggerRef.current;
    trigger?.focus();
  }, [selectingField]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        restoreTriggerFocus();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, restoreTriggerFocus]);

  useEffect(() => {
    if (!open || !pendingFocusIsoRef.current) return;
    const iso = pendingFocusIsoRef.current;
    const frame = requestAnimationFrame(() => {
      const btn = dayButtonRefs.current.get(iso);
      if (btn && !btn.disabled) {
        btn.focus();
        pendingFocusIsoRef.current = null;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [open, viewMonth]);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(viewMonth);
    const monthEnd = endOfMonth(viewMonth);
    return eachDayOfInterval({
      start: startOfWeek(monthStart, { weekStartsOn: 1 }),
      end: endOfWeek(monthEnd, { weekStartsOn: 1 }),
    });
  }, [viewMonth]);

  const weekdayLabels = useMemo(() => {
    const baseMonday = startOfWeek(today, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) =>
      format(addDays(baseMonday, i), 'EEEEEE', { locale: dateFnsLocale }),
    );
  }, [dateFnsLocale, today]);

  const canGoPrevMonth = isAfter(startOfMonth(viewMonth), startOfMonth(today));

  const openFor = (field: 'checkIn' | 'checkOut') => {
    setSelectingField(field);
    setViewMonth(startOfMonth(field === 'checkOut' ? endDate : startDate));
    setOpen(true);
  };

  const isDayDisabled = (day: Date): boolean => {
    if (isBefore(day, today)) return true;
    if (!occupiedNights || occupiedNights.size === 0) return false;
    const dayIso = format(day, 'yyyy-MM-dd');

    if (selectingField === 'checkIn') {
      return occupiedNights.has(dayIso);
    }

    const startIso = format(startDate, 'yyyy-MM-dd');
    if (isAfter(day, startDate)) {
      return hasOccupiedNightBetween(startIso, dayIso, occupiedNights);
    }

    return occupiedNights.has(dayIso);
  };

  const handleDayClick = (day: Date) => {
    if (isDayDisabled(day)) return;
    const dayIso = format(day, 'yyyy-MM-dd');

    if (selectingField === 'checkIn') {
      let nextOut = !isAfter(endDate, day) ? format(addDays(day, 1), 'yyyy-MM-dd') : checkOut;
      if (occupiedNights && hasOccupiedNightBetween(dayIso, nextOut, occupiedNights)) {
        nextOut = format(addDays(day, 1), 'yyyy-MM-dd');
      }
      onChange({ checkIn: dayIso, checkOut: nextOut });
      setSelectingField('checkOut');
      return;
    }

    if (!isAfter(day, startDate)) {
      onChange({ checkIn: dayIso, checkOut: format(addDays(day, 1), 'yyyy-MM-dd') });
      setSelectingField('checkOut');
      return;
    }

    onChange({ checkIn, checkOut: dayIso });
    setHoverDate(null);
    setOpen(false);
    restoreTriggerFocus();
  };

  const handleDayKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, day: Date) => {
    const deltaMap: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const delta = deltaMap[e.key];
    if (delta === undefined) return;

    e.preventDefault();

    let candidate = addDays(day, delta);
    for (let step = 0; step < 31; step++) {
      if (isBefore(candidate, today)) return;
      if (!isDayDisabled(candidate)) {
        const candidateIso = format(candidate, 'yyyy-MM-dd');
        if (!isSameMonth(candidate, viewMonth)) {
          if (isBefore(candidate, startOfMonth(viewMonth)) && !canGoPrevMonth) return;
          setMonthDir(isAfter(candidate, viewMonth) ? 1 : -1);
          pendingFocusIsoRef.current = candidateIso;
          setViewMonth(startOfMonth(candidate));
          return;
        }
        dayButtonRefs.current.get(candidateIso)?.focus();
        return;
      }
      candidate = addDays(candidate, delta);
    }
  };

  const isPresetBlocked = (count: number): boolean => {
    if (!occupiedNights || occupiedNights.size === 0) return false;
    const base = isBefore(startDate, today) ? today : startDate;
    const baseIso = format(base, 'yyyy-MM-dd');
    const outIso = format(addDays(base, count), 'yyyy-MM-dd');
    return hasOccupiedNightBetween(baseIso, outIso, occupiedNights);
  };

  const applyPresetNights = (count: number) => {
    if (isPresetBlocked(count)) return;
    const base = isBefore(startDate, today) ? today : startDate;
    onChange({
      checkIn: format(base, 'yyyy-MM-dd'),
      checkOut: format(addDays(base, count), 'yyyy-MM-dd'),
    });
    setOpen(false);
    restoreTriggerFocus();
  };

  const previewEnd =
    selectingField === 'checkOut' &&
    hoverDate &&
    isAfter(hoverDate, startDate) &&
    !isDayDisabled(hoverDate)
      ? hoverDate
      : endDate;

  const formatDisplayDate = (date: Date) =>
    format(date, 'dd MMM yyyy', { locale: dateFnsLocale });

  return (
    <div ref={containerRef} className="relative">
      <div className="grid grid-cols-2 gap-3">
        <button
          ref={checkInTriggerRef}
          type="button"
          onClick={() => openFor('checkIn')}
          aria-label={t.home.checkIn}
          aria-expanded={open && selectingField === 'checkIn'}
          className={`flex cursor-pointer flex-col items-start rounded-lg border bg-white px-3.5 text-left transition-colors ${
            compact ? 'py-2' : 'py-2.5'
          } ${
            open && selectingField === 'checkIn'
              ? 'border-cedar-600 ring-2 ring-cedar-600/20'
              : 'border-stone-border hover:border-cedar-600'
          }`}
        >
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-600">
            <Calendar className="h-3.5 w-3.5 text-cedar-600" aria-hidden="true" />
            <span>{t.home.checkIn}</span>
          </span>
          <span className="mt-0.5 text-sm font-semibold text-pine-900 tabular-nums">
            {formatDisplayDate(startDate)}
          </span>
        </button>

        <button
          ref={checkOutTriggerRef}
          type="button"
          onClick={() => openFor('checkOut')}
          aria-label={t.home.checkOut}
          aria-expanded={open && selectingField === 'checkOut'}
          className={`flex cursor-pointer flex-col items-start rounded-lg border bg-white px-3.5 text-left transition-colors ${
            compact ? 'py-2' : 'py-2.5'
          } ${
            open && selectingField === 'checkOut'
              ? 'border-cedar-600 ring-2 ring-cedar-600/20'
              : 'border-stone-border hover:border-cedar-600'
          }`}
        >
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-600">
            <Calendar className="h-3.5 w-3.5 text-cedar-600" aria-hidden="true" />
            <span>{t.home.checkOut}</span>
          </span>
          <span className="mt-0.5 text-sm font-semibold text-pine-900 tabular-nums">
            {formatDisplayDate(endDate)}
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: TIMING.fast, ease: ALPINE_EASE }}
            role="dialog"
            aria-label={locale === 'id' ? 'Pilih tanggal menginap' : 'Select stay dates'}
            className="absolute left-1/2 top-full z-50 mt-2 w-[min(calc(100vw-2rem),360px)] max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-xl border border-stone-border bg-white p-4 text-ink-900 shadow-lg sm:left-0 sm:translate-x-0"
          >
            <div className="flex items-center justify-between border-b border-stone-border pb-3">
              <span className="text-xs font-semibold text-cedar-700">
                {selectingField === 'checkIn'
                  ? locale === 'id'
                    ? 'Pilih tanggal check-in'
                    : 'Select check-in date'
                  : locale === 'id'
                    ? 'Pilih tanggal check-out'
                    : 'Select check-out date'}
              </span>
              <span className="rounded-md bg-pine-900 px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                {nights} {nights === 1 ? t.booking.nightSingular : t.booking.nightPlural}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {[2, 3, 5].map((preset) => {
                const presetDisabled = isPresetBlocked(preset);
                return (
                  <button
                    key={preset}
                    type="button"
                    disabled={presetDisabled}
                    onClick={() => applyPresetNights(preset)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors tabular-nums ${
                      presetDisabled
                        ? 'cursor-not-allowed border-stone-border bg-stone-warm/60 text-ink-600/45 line-through'
                        : nights === preset
                          ? 'cursor-pointer border-pine-900 bg-pine-900 text-white'
                          : 'cursor-pointer border-stone-border bg-white text-ink-700 hover:border-cedar-600 hover:text-pine-900'
                    }`}
                  >
                    {preset} {preset === 1 ? t.booking.nightSingular : t.booking.nightPlural}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                disabled={!canGoPrevMonth}
                onClick={() => {
                  setMonthDir(-1);
                  setViewMonth((prev) => subMonths(prev, 1));
                }}
                aria-label={locale === 'id' ? 'Bulan sebelumnya' : 'Previous month'}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-stone-border bg-white text-pine-900 transition-colors hover:border-cedar-600 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <p className="font-display text-sm font-semibold capitalize text-pine-900">
                {format(viewMonth, 'MMMM yyyy', { locale: dateFnsLocale })}
              </p>

              <button
                type="button"
                onClick={() => {
                  setMonthDir(1);
                  setViewMonth((prev) => addMonths(prev, 1));
                }}
                aria-label={locale === 'id' ? 'Bulan berikutnya' : 'Next month'}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-stone-border bg-white text-pine-900 transition-colors hover:border-cedar-600"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wider text-ink-600">
              {weekdayLabels.map((label, i) => (
                <span key={`${label}-${i}`} className="py-1">
                  {label}
                </span>
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={format(viewMonth, 'yyyy-MM')}
                initial={{ opacity: 0, x: monthDir * 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: monthDir * -12 }}
                transition={{ duration: 0.15, ease: ALPINE_EASE }}
                className="mt-1 grid grid-cols-7 gap-y-1"
              >
                {calendarDays.map((day) => {
                  const dayIso = format(day, 'yyyy-MM-dd');
                  const outsideMonth = !isSameMonth(day, viewMonth);
                  const isBookedNight = Boolean(occupiedNights?.has(dayIso));
                  const disabled = isDayDisabled(day);
                  const isStart = isSameDay(day, startDate);
                  const isEnd = isSameDay(day, previewEnd);
                  const isInRange = isAfter(day, startDate) && isBefore(day, previewEnd);
                  const dayAriaLabel = format(
                    day,
                    locale === 'id' ? 'EEEE, d MMMM yyyy' : 'EEEE, MMMM d, yyyy',
                    { locale: dateFnsLocale },
                  );

                  return (
                    <button
                      key={day.toISOString()}
                      ref={(el) => {
                        if (el) {
                          dayButtonRefs.current.set(dayIso, el);
                        } else {
                          dayButtonRefs.current.delete(dayIso);
                        }
                      }}
                      type="button"
                      disabled={disabled}
                      title={isBookedNight ? (locale === 'id' ? 'Terisi' : 'Booked') : undefined}
                      onMouseEnter={() => {
                        if (!disabled && selectingField === 'checkOut') setHoverDate(day);
                      }}
                      onMouseLeave={() => setHoverDate(null)}
                      onClick={() => handleDayClick(day)}
                      onKeyDown={(e) => handleDayKeyDown(e, day)}
                      aria-label={dayAriaLabel}
                      aria-pressed={isStart || isEnd}
                      className={`relative flex h-9 w-full items-center justify-center text-xs font-medium transition-colors tabular-nums ${
                        disabled
                          ? isBookedNight
                            ? 'cursor-not-allowed bg-cedar-100/70 text-cedar-700/65 line-through'
                            : 'cursor-not-allowed text-ink-600/35 line-through'
                          : 'cursor-pointer'
                      } ${outsideMonth && !isStart && !isEnd ? 'opacity-40' : ''} ${
                        isStart || isEnd
                          ? 'rounded-lg bg-pine-900 font-semibold text-white'
                          : isInRange
                            ? 'bg-cedar-100 text-pine-900'
                            : !disabled
                              ? 'rounded-lg text-pine-900 hover:bg-stone-warm'
                              : ''
                      }`}
                    >
                      {format(day, 'd')}
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {occupiedNights && occupiedNights.size > 0 && (
              <div className="mt-3 flex items-center justify-between border-t border-stone-border pt-2.5 text-[11px] text-ink-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-sm bg-cedar-100 ring-1 ring-cedar-600/30" />
                  <span>{locale === 'id' ? 'Sudah terisi' : 'Booked night'}</span>
                </span>
                <span>{locale === 'id' ? 'Check-out hari sama diizinkan' : 'Same-day turnaround ok'}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
