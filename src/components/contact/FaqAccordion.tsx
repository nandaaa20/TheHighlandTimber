import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { ALPINE_EASE } from '@/utils/motion';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_DATA: Record<'en' | 'id', FaqItem[]> = {
  en: [
    {
      id: 'checkin-out',
      question: 'What are the standard check-in and check-out times?',
      answer:
        'Check-in starts at 15:00 and check-out is at 12:00. Early arrivals can leave luggage at reception and wait in the main lodge lounge.',
    },
    {
      id: 'cancellation',
      question: 'How do cancellation and date rescheduling work?',
      answer:
        'You can cancel for free or change dates up to 7 days before arrival directly on the My Stays page. Totals and Long-Stay discounts update automatically.',
    },
    {
      id: 'winter-access',
      question: 'Do we need a 4x4 vehicle to reach 2,140m Highland Ridge Pass?',
      answer:
        'A private heated 4x4 pickup from the valley rail station can be added during booking. Guests driving themselves need winter tires or chains between November and April.',
    },
    {
      id: 'thermal-springs',
      question: 'When are the Cedar & Stone Thermal Springs open?',
      answer:
        'The 39°C outdoor mineral pool and cedar sauna are open daily from 07:00 to 21:00 for all staying guests. Private 90-minute evening slots are also available as an add-on.',
    },
    {
      id: 'altitude-packing',
      question: 'What should we pack for the 2,140m mountain climate?',
      answer:
        'Night temperatures stay between 4°C and 11°C year-round. Bring layered warm clothes and a windproof jacket; heavy blankets, slippers, and hiking boots are provided in every cabin.',
    },
    {
      id: 'dining-dietary',
      question: 'Can The Hearthstone Kitchen accommodate vegetarian or allergy diets?',
      answer:
        'Yes. List any dietary preferences or food allergies in your booking notes or message us ahead of arrival so our kitchen can adjust your menu.',
    },
  ],
  id: [
    {
      id: 'checkin-out',
      question: 'Jam berapa waktu check-in dan check-out standar?',
      answer:
        'Check-in dimulai pukul 15.00 dan check-out pukul 12.00. Tamu yang tiba lebih awal bisa menitipkan koper dan menunggu di lounge lobi utama.',
    },
    {
      id: 'cancellation',
      question: 'Bagaimana kebijakan pembatalan dan ubah tanggal (reschedule)?',
      answer:
        'Pembatalan gratis dan ubah tanggal tersedia hingga 7 hari sebelum check-in langsung di halaman Reservasi Saya. Total biaya dan diskon otomatis dihitung ulang.',
    },
    {
      id: 'winter-access',
      question: 'Apakah kendaraan 4x4 diperlukan untuk menuju ketinggian 2.140 mdpl?',
      answer:
        'Antar-jemput SUV 4x4 berpemanas dari stasiun lembah bisa ditambahkan saat reservasi. Tamu yang menyetir sendiri perlu ban musim dingin pada November hingga April.',
    },
    {
      id: 'thermal-springs',
      question: 'Kapan jam operasional Pemandian Termal Cedar & Stone?',
      answer:
        'Kolam mineral 39°C dan sauna cedar buka setiap hari pukul 07.00–21.00 untuk seluruh tamu menginap. Sesi privat 90 menit saat malam juga tersedia sebagai layanan tambahan.',
    },
    {
      id: 'altitude-packing',
      question: 'Apa saja yang perlu disiapkan untuk suhu pegunungan 2.140 mdpl?',
      answer:
        'Suhu malam berkisar 4°C hingga 11°C sepanjang tahun. Bawalah pakaian hangat berlapis dan jaket angin; selimut wol, sandal, dan sepatu trekking sudah tersedia di setiap kabin.',
    },
    {
      id: 'dining-dietary',
      question: 'Apakah dapur Hearthstone melayani menu vegetarian atau alergi khusus?',
      answer:
        'Ya. Cantumkan catatan diet atau alergi makanan di kolom catatan saat memesan atau hubungi tim kami sebelum kedatangan.',
    },
  ],
};

export function FaqAccordion() {
  const { locale } = useCurrency();
  const [openId, setOpenId] = useState<string>('checkin-out');
  const items = FAQ_DATA[locale];

  return (
    <section
      aria-labelledby="faq-heading"
      className="mt-16 border-t border-stone-border pt-14"
    >
      <div className="max-w-2xl">
        <h2 id="faq-heading" className="font-display text-2xl font-semibold text-pine-900 sm:text-3xl">
          {locale === 'id' ? 'Pertanyaan Umum & Kebijakan' : 'House Policies & FAQ'}
        </h2>
        <p className="mt-2 text-sm text-ink-600">
          {locale === 'id'
            ? 'Informasi penting sebelum menginap.'
            : 'Practical info before your stay.'}
        </p>
      </div>

      <div className="mt-8 divide-y divide-stone-border border-y border-stone-border">
        {items.map((item) => {
          const isOpen = openId === item.id;
          const panelId = `faq-panel-${item.id}`;
          return (
            <div key={item.id} className="py-4">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId((prev) => (prev === item.id ? '' : item.id))}
                className="flex w-full cursor-pointer items-center justify-between gap-4 py-1 text-left"
              >
                <span className="font-display text-base font-medium text-pine-900 sm:text-lg">
                  {item.question}
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-cedar-600 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: ALPINE_EASE }}
                    className="overflow-hidden"
                  >
                    <p className="pb-2 pt-2 text-sm leading-relaxed text-ink-700">
                      {item.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
