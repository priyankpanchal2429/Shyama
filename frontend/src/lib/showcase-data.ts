import type {
  AvailableTimeSlotDto,
  CategoryDto,
  GalleryCategory,
  GalleryItemDto,
  NailPortfolioItemDto,
  NailServiceDto,
  PopUpEventDto,
  PublicBusinessSettingsDto,
  PublicProductDto,
} from '@shyama/shared';

function getFutureIstDate(daysAhead: number): string {
  const target = new Date(Date.now() + daysAhead * 86_400_000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(target);
}

export const SHOWCASE_SETTINGS: PublicBusinessSettingsDto = {
  businessName: 'Shyama',
  logoUrl: '/brand/shyama-logo.png',
  whatsappNumber: '+919712121627',
  studioAddress: '14th Road Courtyard Studio, Bandra West, Mumbai',
  contactPhone: '+919712121627',
  timezone: 'Asia/Kolkata',
  currency: 'INR',
  allowInternationalPhones: false,
  socialLinks: {
    instagram: 'https://www.instagram.com/shyama_nails_and_jewels/',
  },
};

export const SHOWCASE_CATEGORIES: CategoryDto[] = [
  { id: 'demo-cat-earrings', name: 'Earrings', slug: 'earrings', sortOrder: 1, isActive: true },
  { id: 'demo-cat-necklaces', name: 'Necklaces', slug: 'necklaces', sortOrder: 2, isActive: true },
  { id: 'demo-cat-bracelets', name: 'Bracelets', slug: 'bracelets', sortOrder: 3, isActive: true },
  { id: 'demo-cat-rings', name: 'Rings', slug: 'rings', sortOrder: 4, isActive: true },
];

export const SHOWCASE_PRODUCTS: PublicProductDto[] = [
  {
    id: 'demo-prod-aura-hoops',
    name: 'Aura Sculpted Hoops',
    slug: 'aura-sculpted-hoops',
    description:
      'Waterproof & sweat-proof anti-tarnish hoops crafted in surgical 316L stainless steel with warm 18K PVD finish for effortless daily wear.',
    collection: 'Anti-Tarnish Jewellery',
    categoryId: 'demo-cat-earrings',
    category: { id: 'demo-cat-earrings', name: 'Earrings', slug: 'earrings' },
    images: ['/images/showcase/aura-hoops.jpg'],
    specifications: {
      Material: '316L Surgical Steel',
      Plating: '18K Warm Gold PVD',
      Resistance: 'Waterproof & Tarnish-free',
      Weight: '4.2g per hoop',
    },
    variants: [
      {
        id: 'demo-var-hoops-18',
        sku: 'SHY-EAR-101',
        label: '18mm · Warm Gold',
        attributes: { Size: '18mm', Finish: 'Warm Gold' },
        priceInr: 1599,
        salePriceInr: 1299,
        isActive: true,
        inStock: true,
        stockStatus: 'in_stock',
      },
      {
        id: 'demo-var-hoops-24',
        sku: 'SHY-EAR-102',
        label: '24mm · Statement Gold',
        attributes: { Size: '24mm', Finish: 'Warm Gold' },
        priceInr: 1799,
        salePriceInr: 1499,
        isActive: true,
        inStock: true,
        stockStatus: 'in_stock',
      },
    ],
    isPublished: true,
    isArchived: false,
    createdAt: '2026-12-01T09:00:00.000Z',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'demo-prod-kashi-chain',
    name: 'Kashi Herringbone Chain',
    slug: 'kashi-herringbone-chain',
    description:
      'Liquid-smooth 18K gold-plated flat herringbone snake chain paired with a detachable medallion clasp for clean neck layering.',
    collection: '18K Gold-Plated Jewellery',
    categoryId: 'demo-cat-necklaces',
    category: { id: 'demo-cat-necklaces', name: 'Necklaces', slug: 'necklaces' },
    images: ['/images/showcase/kashi-chain.jpg'],
    specifications: {
      Base: 'Hypoallergenic Brass & Steel',
      Plating: '18K Gold Micron Finish',
      Clasp: 'Custom Lobster Lock',
    },
    variants: [
      {
        id: 'demo-var-chain-16',
        sku: 'SHY-NEC-201',
        label: '16 in · Collar',
        attributes: { Length: '16 in' },
        priceInr: 2299,
        salePriceInr: 1899,
        isActive: true,
        inStock: true,
        stockStatus: 'in_stock',
      },
      {
        id: 'demo-var-chain-18',
        sku: 'SHY-NEC-202',
        label: '18 in · Mid Layer',
        attributes: { Length: '18 in' },
        priceInr: 2499,
        salePriceInr: 2099,
        isActive: true,
        inStock: true,
        stockStatus: 'low_stock',
      },
    ],
    isPublished: true,
    isArchived: false,
    createdAt: '2026-12-02T09:00:00.000Z',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'demo-prod-pearl-drops',
    name: 'Laya Baroque Pearl Drops',
    slug: 'laya-baroque-pearl-drops',
    description:
      'Hand-selected freshwater baroque pearls suspended from minimalist 18K gold-plated posts — understated elegance from studio to dinner.',
    collection: '18K Gold-Plated Jewellery',
    categoryId: 'demo-cat-earrings',
    category: { id: 'demo-cat-earrings', name: 'Earrings', slug: 'earrings' },
    images: ['/images/showcase/pearl-drops.jpg'],
    specifications: {
      Stone: 'Freshwater Baroque Pearl',
      Plating: '18K Gold-Plated',
      Closure: 'Comfort Push Back',
    },
    variants: [
      {
        id: 'demo-var-pearl-1',
        sku: 'SHY-EAR-301',
        label: 'Single Pair · Ivory Pearl',
        attributes: { Stone: 'Ivory Pearl' },
        priceInr: 2150,
        isActive: true,
        inStock: true,
        stockStatus: 'low_stock',
      },
    ],
    isPublished: true,
    isArchived: false,
    createdAt: '2026-12-03T09:00:00.000Z',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'demo-prod-meera-cuff',
    name: 'Meera Everyday Stacking Cuff',
    slug: 'meera-everyday-stacking-cuff',
    description:
      'Featherlight anti-tarnish open cuff bangle crafted for all-day wrist comfort — water-resistant, nickel-free, and stack-friendly.',
    collection: 'Anti-Tarnish Jewellery',
    categoryId: 'demo-cat-bracelets',
    category: { id: 'demo-cat-bracelets', name: 'Bracelets', slug: 'bracelets' },
    images: ['/images/offers/jewellery-offer.jpg'],
    specifications: {
      Fit: 'Adjustable Open Cuff',
      Material: '316L Stainless Steel',
      Care: 'Shower & perfume safe',
    },
    variants: [
      {
        id: 'demo-var-cuff-s',
        sku: 'SHY-BRC-401',
        label: 'Small / Medium',
        attributes: { Fit: 'S/M' },
        priceInr: 1450,
        isActive: true,
        inStock: true,
        stockStatus: 'in_stock',
      },
      {
        id: 'demo-var-cuff-l',
        sku: 'SHY-BRC-402',
        label: 'Medium / Large',
        attributes: { Fit: 'M/L' },
        priceInr: 1450,
        isActive: true,
        inStock: false,
        stockStatus: 'out_of_stock',
      },
    ],
    isPublished: true,
    isArchived: false,
    createdAt: '2026-12-04T09:00:00.000Z',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
];

export const SHOWCASE_NAIL_SERVICES: NailServiceDto[] = [
  {
    id: 'demo-svc-biab',
    name: 'Russian Manicure + BIAB',
    category: 'Structured Care',
    description:
      'Precision e-file cuticle refinement with strengthening Builder-in-a-Bottle milky pearl overlay for clean, long-lasting natural nails.',
    priceInr: 1650,
    durationMinutes: 75,
    images: ['/images/showcase/russian-biab.jpg'],
    isAvailable: true,
    isPublished: true,
  },
  {
    id: 'demo-svc-french',
    name: 'Gold Micro-French Art Set',
    category: 'Nail Art',
    description:
      'Sheer neutral almond base accented with hand-painted metallic warm gold micro-French tips and delicate freshwater pearl detailing.',
    priceInr: 2400,
    durationMinutes: 90,
    images: ['/images/showcase/gold-french-nails.jpg'],
    isAvailable: true,
    isPublished: true,
  },
  {
    id: 'demo-svc-gelx',
    name: 'Gel-X Custom Extensions',
    category: 'Extensions',
    description:
      'Lightweight full-cover soft gel extensions sculpted to almond or oval length with Korean syrup or glazed chrome finish.',
    priceInr: 2800,
    durationMinutes: 105,
    images: ['/images/offers/nail-studio-offer.jpg'],
    isAvailable: true,
    isPublished: true,
  },
];

export const SHOWCASE_NAIL_PORTFOLIO: NailPortfolioItemDto[] = [
  {
    id: 'demo-port-1',
    title: 'Milky Pearl BIAB',
    category: 'Structured Care',
    imageUrl: '/images/showcase/russian-biab.jpg',
    caption: 'Clean Russian prep + glazed milky almond overlay',
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'demo-port-2',
    title: '24K Micro-French & Pearl',
    category: 'Nail Art',
    imageUrl: '/images/showcase/gold-french-nails.jpg',
    caption: 'Minimalist warm gold tips with micro pearl charms',
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: 'demo-port-3',
    title: 'Soft Cream Botanical Gel',
    category: 'Extensions',
    imageUrl: '/images/offers/nail-studio-offer.jpg',
    caption: 'Sculpted Gel-X extensions in sheer rose cream',
    sortOrder: 3,
    isPublished: true,
  },
];

export function getShowcaseEvents(): PopUpEventDto[] {
  return [
    {
      id: 'demo-event-bandra',
      title: 'Bandra Courtyard Pop-up',
      slug: 'bandra-courtyard-popup',
      startDate: getFutureIstDate(3),
      endDate: getFutureIstDate(4),
      startTime: '11:00',
      endTime: '20:00',
      venue: 'Veranda Courtyard, 14th Road',
      address: 'Bandra West, Mumbai 400050',
      googleMapsUrl: 'https://maps.google.com/?q=Bandra+West+Mumbai',
      images: ['/images/offers/popup-offer.jpg'],
      featuredCollections: ['Anti-Tarnish Jewellery', '18K Gold-Plated Jewellery'],
      status: 'Upcoming',
      isPublished: true,
    },
    {
      id: 'demo-event-juhu',
      title: 'Juhu Terrace Trunk Show',
      slug: 'juhu-terrace-trunk-show',
      startDate: getFutureIstDate(-14),
      endDate: getFutureIstDate(-13),
      startTime: '12:00',
      endTime: '20:00',
      venue: 'Sunlit Studio Loft, Juhu Tara Rd',
      address: 'Juhu, Mumbai 400049',
      googleMapsUrl: 'https://maps.google.com/?q=Juhu+Mumbai',
      images: ['/images/offers/jewellery-offer.jpg'],
      featuredCollections: ['18K Gold-Plated Jewellery'],
      status: 'Completed',
      isPublished: true,
    },
  ];
}

export const SHOWCASE_GALLERY: GalleryItemDto[] = [
  {
    id: 'demo-gal-1',
    title: 'Milky Pearl Manicure',
    category: 'Nail Art',
    imageUrl: '/images/showcase/russian-biab.jpg',
    caption: 'Natural nail strength with Russian BIAB prep',
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'demo-gal-2',
    title: 'Sculpted Gold Hoops',
    category: 'Jewellery',
    imageUrl: '/images/showcase/aura-hoops.jpg',
    caption: 'Waterproof Anti-Tarnish edition',
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: 'demo-gal-3',
    title: 'Gold Micro-French Art',
    category: 'Nail Art',
    imageUrl: '/images/showcase/gold-french-nails.jpg',
    caption: 'Delicate metallic detail & pearls',
    sortOrder: 3,
    isPublished: true,
  },
  {
    id: 'demo-gal-4',
    title: 'Kashi Layering Chain',
    category: 'Jewellery',
    imageUrl: '/images/showcase/kashi-chain.jpg',
    caption: '18K Gold-Plated signature herringbone',
    sortOrder: 4,
    isPublished: true,
  },
  {
    id: 'demo-gal-5',
    title: 'Baroque Pearl Pairings',
    category: 'Studio',
    imageUrl: '/images/showcase/pearl-drops.jpg',
    caption: 'Styled in private studio daylight',
    sortOrder: 5,
    isPublished: true,
  },
  {
    id: 'demo-gal-6',
    title: 'Weekend Courtyard Stall',
    category: 'Pop-up Events',
    imageUrl: '/images/offers/popup-offer.jpg',
    caption: 'Curated jewellery trays & styling bar',
    sortOrder: 6,
    isPublished: true,
  },
];

export function getShowcaseSlots(date: string): AvailableTimeSlotDto[] {
  const windows = [
    ['11:00', '12:15'],
    ['13:30', '14:45'],
    ['16:00', '17:15'],
    ['18:00', '19:15'],
  ] as const;

  return windows.map(([startTime, endTime]) => ({
    startTime,
    endTime,
    startAt: `${date}T${startTime}:00+05:30`,
    endAt: `${date}T${endTime}:00+05:30`,
  }));
}

export function isShowcaseCategory(cat: GalleryCategory, item: GalleryItemDto): boolean {
  return item.category === cat;
}
