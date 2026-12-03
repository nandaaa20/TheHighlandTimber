import type { BookingAddon, Room } from '@/types/hotel';
import type { Locale } from '@/i18n/translations';

export const ROOMS: Room[] = [
  {
    id: 'cedar-hearth-suite',
    slug: 'cedar-hearth-suite',
    name: 'Cedar Hearth Suite',
    category: 'suite',
    tagline: 'River-stone headboard wall, king leather bed, reading corner, and pine forest view.',
    description:
      'A 68 m² suite finished in dark walnut beams and natural stacked slate. Includes a leather-framed king bed, velvet lounge chair by tall forest windows, heated oak floors, and a quiet desk area.',
    sizeSqm: 68,
    maxGuests: 2,
    bedConfig: '1 King Bed',
    view: 'Pine Forest',
    elevation: '2,140m Wing',
    pricePerNightUsd: 420,
    units: 5,
    featured: true,
    image: '/images/suite-cedar-hearth.jpg',
    gallery: [
      '/images/suite-cedar-hearth.jpg',
      '/images/dining-hearthstone.jpg',
      '/images/spa-thermal-springs.jpg',
    ],
    amenities: [
      'Stacked slate accent wall',
      'Heated oak floors & wool rug',
      'Fireside armchair & side table',
      'Cedar wardrobe with bathrobes',
      'Pour-over coffee & espresso setup',
      'Thermal pool access included',
    ],
    highlights: ['Daily breakfast included', 'Evening housekeeping & firewood service'],
  },
  {
    id: 'pine-canopy-loft',
    slug: 'pine-canopy-loft',
    name: 'Pine Canopy Loft',
    category: 'loft',
    tagline: 'Cedar-lined loft with a corner wood stove, work desk, and wide forest windows.',
    description:
      'An 82 m² upper-terrace loft clad in horizontal red cedar planks. Features a king bed, corner cast-iron wood stove on slate stone, and a solid wood desk positioned right in front of the main ridge window.',
    sizeSqm: 82,
    maxGuests: 3,
    bedConfig: '1 King Bed + Lounge Daybed',
    view: 'East Pine Ridge',
    elevation: '2,155m Terrace',
    pricePerNightUsd: 540,
    units: 4,
    featured: true,
    image: '/images/suite-pine-canopy.jpg',
    gallery: [
      '/images/suite-pine-canopy.jpg',
      '/images/hero-exterior.jpg',
      '/images/lodge-lobby.jpg',
    ],
    amenities: [
      'Horizontal red-cedar wall paneling',
      'Corner cast-iron wood stove',
      'Solid timber work desk',
      'Heated oak floors & wool throws',
      'Walk-in rain shower',
      'Boot warmer & gear storage',
    ],
    highlights: ['Guided morning trail walk included', 'Afternoon tea service on request'],
  },
  {
    id: 'ridge-panorama-villa',
    slug: 'ridge-panorama-villa',
    name: 'Ridge Panorama Villa',
    category: 'villa',
    tagline: 'Two-bedroom residence with a private outdoor cedar hot tub and slate terrace.',
    description:
      'Set on a quiet edge of the property with 135 m² of indoor space. Includes two king en-suite bedrooms, a vaulted living room with a stone fireplace, and an outdoor terrace with a heated cedar soaking tub.',
    sizeSqm: 135,
    maxGuests: 4,
    bedConfig: '2 King Bedrooms',
    view: 'Western Valley & Ridge',
    elevation: '2,170m Escarpment',
    pricePerNightUsd: 860,
    units: 2,
    featured: true,
    image: '/images/villa-ridge-panorama.jpg',
    gallery: [
      '/images/villa-ridge-panorama.jpg',
      '/images/spa-thermal-springs.jpg',
      '/images/suite-cedar-hearth.jpg',
    ],
    amenities: [
      'Private terrace & cedar hot tub',
      'Two en-suite king bedrooms',
      'Vaulted living salon',
      'Double-sided stone fireplace',
      'Wine fridge & mini-bar',
      'Direct trailhead access',
    ],
    highlights: ['In-villa chef dinner available', 'Priority booking for dusk spa slots'],
  },
  {
    id: 'summit-timber-chalet',
    slug: 'summit-timber-chalet',
    name: 'Summit Timber Chalet',
    category: 'chalet',
    tagline: 'Two-bedroom flagship chalet with sunken fireplace lounge and wrap-around balcony.',
    description:
      'Our largest standalone residence at 210 m², located at the highest point of the grounds. Features a sunken slate living room beside a long gas-and-wood hearth, sliding glass doors to a wide pine-view balcony, and two private king bedrooms.',
    sizeSqm: 210,
    maxGuests: 6,
    bedConfig: '2 King Bedrooms + Lounge Sofa',
    view: '360° Pine Ridge',
    elevation: '2,195m Summit',
    pricePerNightUsd: 1280,
    units: 1,
    featured: false,
    image: '/images/suite-summit-chalet.jpg',
    gallery: [
      '/images/suite-summit-chalet.jpg',
      '/images/lodge-lobby.jpg',
      '/images/suite-pine-canopy.jpg',
    ],
    amenities: [
      'Sunken lounge & river-stone hearth',
      'Full-height sliding balcony doors',
      'Six-seat dining area & bar counter',
      'Private mountain balcony',
      'Heated 4x4 station transfer included',
      'Dedicated host & firewood service',
    ],
    highlights: ['Round-trip 4x4 valley transfer included', 'Private sommelier tasting option'],
  },
];

const ROOM_ID_OVERRIDES: Record<
  string,
  Pick<Room, 'tagline' | 'description' | 'bedConfig' | 'view' | 'elevation' | 'amenities' | 'highlights'>
> = {
  'cedar-hearth-suite': {
    tagline: 'Dinding batu slate, tempat tidur king kulit, sudut baca, dan pemandangan hutan pinus.',
    description:
      'Suite seluas 68 m² dengan balok kayu walnut dan susunan batu sungai alami. Dilengkapi tempat tidur king, kursi santai di dekat jendela tinggi, lantai kayu berpemanas, serta meja kerja terpisah.',
    bedConfig: '1 Tempat Tidur King',
    view: 'Hutan Pinus',
    elevation: 'Sayap 2.140 mdpl',
    amenities: [
      'Dinding aksen batu slate',
      'Lantai kayu berpemanas & karpet wol',
      'Kursi baca & meja samping',
      'Lemari cedar lengkap dengan jubah mandi',
      'Set kopi pour-over & espresso',
      'Sudah termasuk akses kolam termal',
    ],
    highlights: ['Sudah termasuk sarapan pagi', 'Layanan pembersihan kamar sore & kayu bakar'],
  },
  'pine-canopy-loft': {
    tagline: 'Loft kayu cedar dengan tungku perapian sudut, meja kerja, dan jendela lebar.',
    description:
      'Loft seluas 82 m² di lantai teras atas dengan panel dinding kayu cedar horizontal. Dilengkapi tempat tidur king, tungku perapian besi di sudut ruangan, dan meja kerja menghadap hutan pinus.',
    bedConfig: '1 Tempat Tidur King + Lounge',
    view: 'Punggung Pinus Timur',
    elevation: 'Teras 2.155 mdpl',
    amenities: [
      'Dinding papan kayu cedar horizontal',
      'Tungku perapian besi di sudut',
      'Meja kerja kayu solid',
      'Lantai oak berpemanas & selimut wol',
      'Rain shower air hangat',
      'Pengering sepatu & lemari perlengkapan',
    ],
    highlights: ['Termasuk jalan pagi berpemandu', 'Teh hangat sore atas permintaan'],
  },
  'ridge-panorama-villa': {
    tagline: 'Vila dua kamar dengan bak rendam kayu cedar outdoor dan teras batu privat.',
    description:
      'Berada di sisi tenang penginapan dengan luas 135 m². Memiliki dua kamar tidur king dengan kamar mandi dalam, ruang keluarga berplafon tinggi dan perapian batu, serta teras outdoor dengan bak rendam air panas.',
    bedConfig: '2 Kamar Tidur King',
    view: 'Lembah & Bukit Barat',
    elevation: 'Tebing 2.170 mdpl',
    amenities: [
      'Teras privat & bak rendam kayu cedar',
      'Dua kamar tidur king en-suite',
      'Ruang keluarga berplafon tinggi',
      'Perapian batu dua sisi',
      'Pendingin wine & mini-bar',
      'Akses langsung ke jalur hutan',
    ],
    highlights: ['Bisa pesan makan malam chef di vila', 'Prioritas slot kolam senja privat'],
  },
  'summit-timber-chalet': {
    tagline: 'Chalet dua kamar terbesar dengan lounge cekung perapian dan balkon luas.',
    description:
      'Unit terluas kami sebesar 210 m² di titik tertinggi kawasan penginapan. Memiliki ruang duduk cekung berlapis batu slate dengan perapian panjang, pintu kaca geser menuju balkon hutan pinus, serta dua kamar king privat.',
    bedConfig: '2 Kamar King + Sofa Ruang Keluarga',
    view: 'Punggung Pinus 360°',
    elevation: 'Puncak 2.195 mdpl',
    amenities: [
      'Lounge cekung & perapian batu',
      'Pintu kaca geser ke balkon',
      'Meja makan 6 orang & minibar',
      'Balkon pegunungan privat',
      'Sudah termasuk antar-jemput 4x4',
      'Layanan host & isi ulang kayu bakar',
    ],
    highlights: ['Gratis antar-jemput 4x4 pulang pergi', 'Opsi mencicipi wine privat'],
  },
};

export function getLocalizedRooms(locale: Locale): Room[] {
  if (locale === 'en') return ROOMS;
  return ROOMS.map((room) => ({
    ...room,
    ...(ROOM_ID_OVERRIDES[room.id] ?? {}),
  }));
}

export const BOOKING_ADDONS: BookingAddon[] = [
  {
    id: 'private-thermal-dusk',
    name: 'Private Dusk Thermal Sanctuary',
    description: '90-minute evening access to the 39°C outdoor slate pool reserved solely for your group.',
    priceUsd: 145,
    billingType: 'per_stay',
  },
  {
    id: 'hearth-tasting-menu',
    name: 'Seven-Course Hearthstone Tasting',
    description: 'Seasonal wood-fired dinner served at The Hearthstone Kitchen with optional wine pairing.',
    priceUsd: 120,
    billingType: 'per_guest',
  },
  {
    id: 'guided-ridge-trek',
    name: 'Guided Golden-Hour Ridge Trek',
    description: 'Half-day guided hike up to the 2,400m boardwalk ridge, including warm drinks and snacks.',
    priceUsd: 85,
    billingType: 'per_guest',
  },
  {
    id: 'private-4x4-transfer',
    name: 'Private 4x4 Highland Transfer',
    description: 'Chauffeured heated SUV pickup and drop-off between the valley station and the lodge.',
    priceUsd: 160,
    billingType: 'per_stay',
  },
];

const ADDON_ID_OVERRIDES: Record<string, Pick<BookingAddon, 'name' | 'description'>> = {
  'private-thermal-dusk': {
    name: 'Sesi Termal Senja Privat',
    description: 'Akses privat 90 menit pada malam hari ke kolam batu slate 39°C khusus untuk tamu Anda.',
  },
  'hearth-tasting-menu': {
    name: 'Tasting Menu 7 Hidangan Hearthstone',
    description: 'Makan malam 7 sajian berbahan musiman yang dimasak dengan kayu bakar di restoran utama.',
  },
  'guided-ridge-trek': {
    name: 'Trekking Senja Punggung Bukit Berpemandu',
    description: 'Pendakian setengah hari menuju jalur papan 2.400 mdpl, termasuk minuman hangat dan camilan.',
  },
  'private-4x4-transfer': {
    name: 'Antar-Jemput SUV 4x4 Privat',
    description: 'Layanan antar-jemput SUV berpemanas dengan sopir dari dan ke stasiun lembah.',
  },
};

export function getLocalizedAddons(locale: Locale): BookingAddon[] {
  if (locale === 'en') return BOOKING_ADDONS;
  return BOOKING_ADDONS.map((addon) => ({
    ...addon,
    ...(ADDON_ID_OVERRIDES[addon.id] ?? {}),
  }));
}
