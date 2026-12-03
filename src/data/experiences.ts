import type { Experience, Testimonial } from '@/types/hotel';
import type { Locale } from '@/i18n/translations';

export const EXPERIENCES: Experience[] = [
  {
    id: 'hearthstone-kitchen',
    addonId: 'hearth-tasting-menu',
    title: 'The Hearthstone Dining Room',
    category: 'Dining',
    schedule: 'Daily · 18:00 – 22:30',
    duration: '2.5 hours',
    priceUsd: 120,
    priceNote: 'per guest (tasting menu)',
    summary: 'Seasonal wood-fired dinner served in our walnut dining room next to the stone fireplace.',
    details:
      'Our kitchen prepares a seven-course seasonal menu over seasoned oak and fruitwood embers. Ingredients come from nearby highland farms, paired with cool-climate wines and house herbal infusions. Dietary requests are gladly accommodated with notice.',
    image: '/images/dining-hearthstone.jpg',
  },
  {
    id: 'cedar-thermal-spa',
    addonId: 'private-thermal-dusk',
    title: '39°C Thermal Pool & Cedar Deck',
    category: 'Thermal Pool',
    schedule: 'Daily · 07:00 – 21:00',
    duration: '90 minutes',
    priceUsd: 145,
    priceNote: 'private evening session',
    summary: 'Heated slate infinity pool fed by mineral springs, surrounded by cedar decking and pine views.',
    details:
      'Open daily to all staying guests between morning and evening hours. Guests can also book an exclusive 90-minute dusk session for private use of the main 39°C slate infinity pool, adjacent cedar sauna, and warm herbal drinks.',
    image: '/images/spa-thermal-springs.jpg',
  },
  {
    id: 'highland-ridge-trails',
    addonId: 'guided-ridge-trek',
    title: 'Guided Timberline Ridge Trails',
    category: 'Guided Trails',
    schedule: 'Tue – Sun · 06:30 & 14:30',
    duration: '3.5 hours',
    priceUsd: 85,
    priceNote: 'per guest',
    summary: 'Half-day guided hikes along maintained cedar boardwalks and forest trails up to 2,400 meters.',
    details:
      'Start right from the lodge courtyard on 24 km of well-kept timber boardwalks and stone steps. Local guides lead morning and afternoon walks covering local forest plants, viewpoints above the valley, and a hot tea stop along the ridge.',
    image: '/images/trail-timberline.jpg',
  },
];

const EXPERIENCE_ID_OVERRIDES: Record<
  string,
  Pick<Experience, 'title' | 'category' | 'schedule' | 'duration' | 'priceNote' | 'summary' | 'details'>
> = {
  'hearthstone-kitchen': {
    title: 'Restoran Hearthstone',
    category: 'Kuliner',
    schedule: 'Setiap hari · 18.00 – 22.30',
    duration: '2,5 jam',
    priceNote: 'per tamu (tasting menu)',
    summary: 'Makan malam musiman panggang kayu bakar di ruang makan kayu walnut dengan perapian batu.',
    details:
      'Dapur kami menyajikan 7 hidangan musiman yang dimasak di atas bara kayu ek dan kayu buah. Bahan diambil dari kebun lokal dataran tinggi, tersedia dengan pilihan wine atau seduhan herbal hangat. Kebutuhan alergi maupun menu vegetarian bisa disesuaikan.',
  },
  'cedar-thermal-spa': {
    title: 'Kolam Termal 39°C & Sauna Cedar',
    category: 'Kolam Termal',
    schedule: 'Setiap hari · 07.00 – 21.00',
    duration: '90 menit',
    priceNote: 'sesi senja privat',
    summary: 'Kolam infinity batu slate berair panas mineral alami dengan dek kayu cedar menghadap lembah.',
    details:
      'Tersedia gratis setiap hari untuk seluruh tamu menginap. Anda juga bisa memesan sesi privat 90 menit saat senja untuk penggunaan eksklusif kolam 39°C, sauna cedar, serta minuman herbal hangat.',
  },
  'highland-ridge-trails': {
    title: 'Trekking Jalur Punggung Bukit',
    category: 'Jalur Hutan',
    schedule: 'Sel – Min · 06.30 & 14.30',
    duration: '3,5 jam',
    priceNote: 'per tamu',
    summary: 'Jalan kaki setengah hari bersama pemandu melewati jalur papan kayu dan hutan pinus hingga 2.400 mdpl.',
    details:
      'Rute dimulai langsung dari halaman penginapan menuju 24 km jalur papan cedar dan anak tangga batu yang terawat baik. Pemandu lokal mendampingi rute pagi maupun sore lengkap dengan perhentian minum teh hangat di atas bukit.',
  },
};

export function getLocalizedExperiences(locale: Locale): Experience[] {
  if (locale === 'en') return EXPERIENCES;
  return EXPERIENCES.map((exp) => ({
    ...exp,
    ...(EXPERIENCE_ID_OVERRIDES[exp.id] ?? {}),
  }));
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    guestName: 'Claire & Henrik Lindholm',
    origin: 'Zurich, Switzerland',
    stayLabel: 'Ridge Panorama Villa · 4 Nights',
    quote:
      'Very quiet property and clean rooms. Having the outdoor hot tub warm when we got back from the hike made the evenings effortless.',
  },
  {
    id: 't2',
    guestName: 'Nadia Kusuma',
    origin: 'Jakarta, Indonesia',
    stayLabel: 'Cedar Hearth Suite · 3 Nights',
    quote:
      'Heated floors kept the room comfortable even when it dropped to 5°C outside. Breakfast was great and the 4x4 pickup from the station ran right on time.',
  },
  {
    id: 't3',
    guestName: 'Daniel Mercer',
    origin: 'Melbourne, Australia',
    stayLabel: 'Summit Timber Chalet · 5 Nights',
    quote:
      'Booked the chalet for five of us. Plenty of shared space around the fireplace, solid kitchen setup, and direct access to the morning ridge trail.',
  },
];

const TESTIMONIAL_ID_OVERRIDES: Record<string, Pick<Testimonial, 'stayLabel' | 'quote'>> = {
  t1: {
    stayLabel: 'Ridge Panorama Villa · 4 Malam',
    quote:
      'Tempatnya tenang dan kamarnya sangat bersih. Bak rendam air panas di teras langsung siap dipakai setiap kali kami pulang jalan kaki.',
  },
  t2: {
    stayLabel: 'Cedar Hearth Suite · 3 Malam',
    quote:
      'Pemanas lantai membuat kamar tetap nyaman meski suhu luar turun sampai 5°C. Sarapannya enak dan penjemputan 4x4 dari stasiun tepat waktu.',
  },
  t3: {
    stayLabel: 'Summit Timber Chalet · 5 Malam',
    quote:
      'Kami menginap berlima di chalet. Ruang duduknya lega di depan perapian, fasilitas lengkap, dan jalur trekking tinggal jalan keluar halaman.',
  },
};

export function getLocalizedTestimonials(locale: Locale): Testimonial[] {
  if (locale === 'en') return TESTIMONIALS;
  return TESTIMONIALS.map((item) => ({
    ...item,
    ...(TESTIMONIAL_ID_OVERRIDES[item.id] ?? {}),
  }));
}
