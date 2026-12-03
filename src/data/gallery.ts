import type { Locale } from '@/i18n/translations';

export type GalleryCategory = 'architecture' | 'suites' | 'dining-wellness';

export interface GalleryPhoto {
  id: string;
  src: string;
  category: GalleryCategory;
  title: string;
  caption: string;
  location: string;
}

const GALLERY_EN: GalleryPhoto[] = [
  {
    id: 'g-hero',
    src: '/images/hero-exterior.jpg',
    category: 'architecture',
    title: 'Twilight Timber & Slate Exterior',
    caption: 'Main lodge facade, stone courtyard, and cedar siding at 2,140m.',
    location: 'Main Entrance',
  },
  {
    id: 'g-lobby',
    src: '/images/lodge-lobby.jpg',
    category: 'architecture',
    title: 'Main Lodge Lounge',
    caption: 'Vaulted walnut ceiling, stacked river-stone fireplace, and leather seating.',
    location: 'Main Building',
  },
  {
    id: 'g-cedar-suite',
    src: '/images/suite-cedar-hearth.jpg',
    category: 'suites',
    title: 'Cedar Hearth Suite',
    caption: 'Slate stone headboard wall, king leather bed, and forest-facing windows.',
    location: 'East Wing · 2,140m',
  },
  {
    id: 'g-pine-loft',
    src: '/images/suite-pine-canopy.jpg',
    category: 'suites',
    title: 'Pine Canopy Loft',
    caption: 'Horizontal cedar planking, corner wood stove, and timber work desk.',
    location: 'Upper Terrace · 2,155m',
  },
  {
    id: 'g-ridge-villa',
    src: '/images/villa-ridge-panorama.jpg',
    category: 'suites',
    title: 'Ridge Panorama Villa & Hot Tub',
    caption: 'Private slate terrace with outdoor cedar soaking tub facing the valley.',
    location: 'West Escarpment · 2,170m',
  },
  {
    id: 'g-summit-chalet',
    src: '/images/suite-summit-chalet.jpg',
    category: 'suites',
    title: 'Summit Timber Chalet',
    caption: 'Sunken slate lounge, wide sliding balcony doors, and adjoining king bedroom.',
    location: 'Summit Clearing · 2,195m',
  },
  {
    id: 'g-dining',
    src: '/images/dining-hearthstone.jpg',
    category: 'dining-wellness',
    title: 'Wood-Fired Alpine Dining',
    caption: 'Walnut dining tables set with stoneware beside the wood fireplace.',
    location: 'Hearthstone Dining Room',
  },
  {
    id: 'g-spa',
    src: '/images/spa-thermal-springs.jpg',
    category: 'dining-wellness',
    title: 'Cedar & Slate Thermal Springs',
    caption: 'Outdoor 39°C mineral infinity pool bordered by heated cedar decking.',
    location: 'Thermal Pool Deck',
  },
  {
    id: 'g-trail',
    src: '/images/trail-timberline.jpg',
    category: 'architecture',
    title: 'Timberline Ridge Boardwalk',
    caption: 'Timber boardwalk and slate steps heading toward the 2,400m overlook.',
    location: 'Ridge Trail · 2,400m',
  },
];

const GALLERY_ID_OVERRIDES: Record<string, Pick<GalleryPhoto, 'title' | 'caption' | 'location'>> = {
  'g-hero': {
    title: 'Eksterior Lodge Utama',
    caption: 'Fasad kayu cedar, dinding batu alam, dan halaman batu saat senja di 2.140 mdpl.',
    location: 'Area Kedatangan',
  },
  'g-lobby': {
    title: 'Lounge Lobi Utama',
    caption: 'Langit-langit balok walnut, perapian batu dua lantai, dan area duduk kulit.',
    location: 'Gedung Utama',
  },
  'g-cedar-suite': {
    title: 'Cedar Hearth Suite',
    caption: 'Dinding batu slate, tempat tidur king kulit, dan jendela tinggi ke hutan pinus.',
    location: 'Sayap Timur · 2.140 mdpl',
  },
  'g-pine-loft': {
    title: 'Pine Canopy Loft',
    caption: 'Dinding papan cedar horizontal, tungku perapian sudut, dan meja kerja menghadap hutan.',
    location: 'Teras Atas · 2.155 mdpl',
  },
  'g-ridge-villa': {
    title: 'Ridge Panorama Villa & Hot Tub',
    caption: 'Teras batu slate privat dengan bak rendam kayu cedar outdoor menghadap lembah.',
    location: 'Tebing Barat · 2.170 mdpl',
  },
  'g-summit-chalet': {
    title: 'Summit Timber Chalet',
    caption: 'Lounge cekung berlapis slate, pintu balkon geser, dan kamar tidur king di sebelahnya.',
    location: 'Puncak · 2.195 mdpl',
  },
  'g-dining': {
    title: 'Ruang Makan Hearthstone',
    caption: 'Meja makan kayu walnut di samping perapian utama untuk layanan makan malam.',
    location: 'Restoran Hearthstone',
  },
  'g-spa': {
    title: 'Kolam Termal 39°C',
    caption: 'Kolam mineral outdoor bersuhu 39°C dengan dek kayu cedar di tepinya.',
    location: 'Dek Kolam Termal',
  },
  'g-trail': {
    title: 'Jalur Papan Timberline',
    caption: 'Jalur papan kayu dan tangga batu menuju titik pandang 2.400 mdpl.',
    location: 'Jalur Punggung · 2.400 mdpl',
  },
};

export function getLocalizedGallery(locale: Locale): GalleryPhoto[] {
  if (locale === 'en') return GALLERY_EN;
  return GALLERY_EN.map((item) => ({
    ...item,
    ...(GALLERY_ID_OVERRIDES[item.id] ?? {}),
  }));
}
