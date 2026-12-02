import type { BookingServiceKey, Language, MediaCategory, MediaItem } from '../types/studio';

export const WHATSAPP_NUMBER = '237650241568';

export interface PackagePlan {
  id: string;
  name: string;
  tag: string;
  price: number;
  blurb?: string;
  places?: string[];
  items: string[];
  top?: boolean;
}

export interface PackageExtra {
  id: string;
  name: string;
  price: number;
  from?: boolean;
  quotedSeparately?: boolean;
  isNew?: boolean;
}

export type PackageTabKey = 'photo' | 'event' | 'birthday' | 'marriage';

export interface PackageFormatOption {
  title: string;
  priceLabel: string;
  note?: string;
  desc: string;
}

export interface PackageCategory {
  key: PackageTabKey;
  label: string;
  intro: string;
  formats?: PackageFormatOption[];
  plans: PackagePlan[];
  compare: string[][];
  chipsTitle?: string;
  chips?: string[];
  chipsPriceLabel?: string;
  extras?: PackageExtra[];
  notes: string[];
  flyerUrl?: string;
  flyerTitle?: string;
}

export const DELIVERY_NOTE =
  'Edited photos and videos are delivered within 7–14 calendar days, depending on the package.';

export const MARRIAGE_DELIVERY_NOTE =
  'Delivery timeline: Final edited photos and videos delivered within 30 calendar days after the last event.';

export const WHY_CHOOSE_JT = [
  'Professional and experienced team',
  'High-quality photos and cinematic videos',
  'Creative and personalized coverage',
  'Fast and reliable delivery',
  'Affordable & premium options',
];

export const STUDIO_FLYERS = {
  photo: {
    title: 'Photo Shoot Packages Flyer',
    url: '/assets/aistudio/e6914d77-45a2-49cb-a6ab-82a8c8fbf006_63bb109c.jpeg',
    caption: 'Studio shoot (from 25,000 FCFA) & Outdoor shoot (from 35,000 FCFA)',
  },
  event: {
    title: 'Event Coverage Packages Flyer',
    url: '/assets/aistudio/aee7927c-6a42-4eba-9666-4b58b3af3047_4553063f.jpeg',
    caption: 'Other event coverage packages starting from 35,000 FCFA',
  },
  marriage: {
    title: 'Marriage Packages Flyer',
    url: '/assets/aistudio/d039e1f7-7f36-4548-872e-7a4a9c103cf6_ba893431.jpeg',
    caption: 'Wedding coverage packages, additional services & payment terms',
  },
  services: {
    title: 'All Studio Services Flyer',
    url: '/assets/aistudio/793ca643-b1d5-4bb4-bb14-d405b3556818_0d152be2.jpeg',
    caption: 'Complete JT Studio Photography, Videography, Editing & Creative Services',
  },
} as const;

export const ALL_STUDIO_SERVICES = {
  photography: [
    'Wedding Photography',
    'Birthday Photoshoot',
    'Graduation Photography',
    'Engagement / Pre-Wedding Shoots',
    'Family & Portrait Photography',
    'Maternity & Newborn Photography',
    'Corporate & Business Photography',
    'Product & Brand Photography',
    'Event Photography (Church, Conferences, Parties, etc.)',
    'Real Estate & Interior Photography',
    'Fashion & Lifestyle Photography',
  ],
  videography: [
    'Wedding Videography & Wedding Films',
    'Birthday Event Coverage',
    'Graduation Ceremony Coverage',
    'Church Events & Conferences',
    'Corporate & Business Videos (Company Profile, Promos, Testimonials)',
    'Music Video Production',
    'Short Films & Documentaries',
    'Product / Brand Advertisement Videos',
    'Real Estate Video Tours',
    'Event Livestreaming (Weddings, Church, etc.)',
  ],
  editing: [
    {
      title: 'Professional Photo Editing',
      detail: 'Retouching, Color Grading, Enhancement',
    },
    {
      title: 'Professional Video Editing',
      detail: 'Cutting, Color Grading, Sound, Effects & Motion Graphics',
    },
  ],
  specialty: [
    { title: 'Drone', detail: 'Aerial Photo & Video' },
    { title: 'Photo Albums & Prints', detail: 'Printed keepsakes & albums' },
    { title: 'Live Streaming', detail: 'Weddings, Church & Events' },
    { title: 'Graphic Design', detail: 'Flyers, Business Cards, Logos & Websites' },
    { title: 'Content Creation', detail: 'Reels, TikTok, YouTube, Social Media' },
  ],
};

export const PACKAGE_CATEGORIES: Record<PackageTabKey, PackageCategory> = {
  photo: {
    key: 'photo',
    label: 'Photo shoot',
    intro:
      'Professional, creative & high-quality photography in our studio or at a location you choose. Studio shoots start from 25,000 FCFA and outdoor shoots from 35,000 FCFA.',
    formats: [
      {
        title: 'Studio Shoot',
        priceLabel: 'From 25,000 FCFA',
        note: '7 Professionally Edited Pictures',
        desc: 'Clean, elegant and professional portraits in our studio.',
      },
      {
        title: 'Outdoor Shoot',
        priceLabel: 'From 35,000 FCFA',
        desc: 'Natural, vibrant and creative portraits at your preferred location.',
      },
    ],
    plans: [
      {
        id: 'photo-essential',
        name: 'Essential',
        tag: 'Studio only',
        price: 25000,
        places: ['In the studio'],
        items: [
          '7 professionally edited pictures',
          'Studio session (indoor)',
          'Up to 1 hour',
          'Digital delivery',
        ],
      },
      {
        id: 'photo-elegance',
        name: 'Elegance',
        tag: 'Studio or outdoor',
        price: 70000,
        places: ['In the studio', 'Outdoor, at my preferred location'],
        items: [
          '20 professionally edited pictures',
          'Up to 2 hours',
          '2 outfit changes',
          'Digital delivery',
        ],
      },
      {
        id: 'photo-signature',
        name: 'Signature',
        tag: 'Premium',
        price: 120000,
        top: true,
        places: ['Studio and outdoor'],
        items: [
          '30 professionally edited pictures',
          'Full session (studio and outdoor)',
          'Up to 3 hours',
          'Multiple outfit changes',
          'Creative concept & direction',
          'Digital delivery',
        ],
      },
    ],
    chipsTitle: 'Ideal for',
    chips: [
      'Personal portraits',
      'Family portraits',
      'Professional profiles (CV, LinkedIn, etc.)',
      'Fashion & modelling',
      'Special occasions & more',
    ],
    compare: [
      ['Price', '25,000 FCFA', '70,000 FCFA', '120,000 FCFA'],
      ['Edited pictures', '7', '20', '30'],
      ['Time', 'Up to 1 hour', 'Up to 2 hours', 'Up to 3 hours'],
      ['Setting', 'Studio only', 'Studio or outdoor', 'Studio and outdoor'],
      ['Outfit changes', '–', '2', 'Multiple'],
      ['Creative concept & direction', '–', '–', 'Included'],
      ['Delivery', 'Digital', 'Digital', 'Digital'],
    ],
    notes: [DELIVERY_NOTE],
    flyerUrl: STUDIO_FLYERS.photo.url,
    flyerTitle: STUDIO_FLYERS.photo.title,
  },
  event: {
    key: 'event',
    label: 'Event coverage',
    intro:
      "Capturing life's special moments, beyond weddings and birthdays. Packages start from 35,000 FCFA.",
    plans: [
      {
        id: 'event-essential',
        name: 'Essential',
        tag: 'Affordable',
        price: 35000,
        items: [
          '1 photographer',
          'Up to 2 hours of coverage',
          'Key event moments',
          '20–30 edited photos',
          'Digital delivery',
        ],
      },
      {
        id: 'event-elegance',
        name: 'Elegance',
        tag: 'Standard',
        price: 75000,
        items: [
          '1 photographer and 1 videographer',
          'Up to 4 hours of coverage',
          'Full event coverage',
          '60–80 edited photos',
          '2–3 minute highlight video',
          'Digital delivery',
        ],
      },
      {
        id: 'event-signature',
        name: 'Signature',
        tag: 'Premium',
        price: 150000,
        top: true,
        items: [
          '2 photographers and 1 videographer',
          'Up to 6 hours of coverage',
          'Extended event coverage',
          '120+ edited photos',
          '5–10 minute cinematic video',
          'Social media teaser (30–60 seconds)',
          'Digital and USB delivery',
        ],
      },
    ],
    chipsTitle: 'Events we cover (packages starting from 35,000 FCFA)',
    chipsPriceLabel: 'From 35,000 FCFA',
    chips: [
      'Baptism & child dedication',
      'Graduation & school events',
      'Church programs & conferences',
      'Corporate events & seminars',
      'Engagement & traditional ceremonies',
      'Baby showers & gender reveals',
      'Concerts & live performances',
      'Funerals & memorial services',
    ],
    compare: [
      ['Price', '35,000 FCFA', '75,000 FCFA', '150,000 FCFA'],
      ['Team', '1 photographer', '1 photo + 1 video', '2 photo + 1 video'],
      ['Coverage', 'Up to 2 hours', 'Up to 4 hours', 'Up to 6 hours'],
      ['Edited photos', '20–30', '60–80', '120+'],
      ['Video', '–', '2–3 min highlight', '5–10 min cinematic'],
      ['Social teaser', '–', '–', '30–60 seconds'],
      ['Delivery', 'Digital', 'Digital', 'Digital & USB'],
    ],
    notes: [DELIVERY_NOTE],
    flyerUrl: STUDIO_FLYERS.event.url,
    flyerTitle: STUDIO_FLYERS.event.title,
  },
  birthday: {
    key: 'birthday',
    label: 'Birthday coverage',
    intro:
      'Capture your birthday celebration and create lasting memories with photography, cinema highlight film, or both.',
    plans: [
      {
        id: 'bday-essential',
        name: 'Essential',
        tag: 'Affordable',
        price: 35000,
        blurb: 'Simple and memorable birthday coverage.',
        items: [
          '1 photographer',
          'Up to 2 hours of birthday coverage',
          'Cake cutting and birthday portraits',
          'Family and friends group pictures',
          '30 professionally edited photos',
          'Digital delivery',
        ],
      },
      {
        id: 'bday-elegance',
        name: 'Elegance',
        tag: 'Standard',
        price: 75000,
        blurb: 'Complete photo and highlight video coverage.',
        items: [
          '1 photographer and 1 videographer',
          'Up to 4 hours of coverage',
          'Preparation and decoration shots',
          'Cake cutting, speeches and celebration',
          '70 professionally edited photos',
          '2–3 minute birthday highlight video',
          'Digital delivery',
        ],
      },
      {
        id: 'bday-signature',
        name: 'Signature',
        tag: 'Premium',
        price: 150000,
        top: true,
        blurb: 'The complete, cinematic birthday experience.',
        items: [
          '1 photographer and 1 videographer',
          'Up to 6 hours of coverage',
          'Pre-birthday portrait session',
          'Full party coverage (arrival, cake, speeches, dancing)',
          '120 professionally edited photos',
          '3–5 minute cinematic birthday highlight',
          '15–25 minute birthday film',
          '30-second social media teaser',
          'Digital and USB delivery',
        ],
      },
    ],
    extras: [
      { id: 'pre-shoot', name: 'Pre-birthday photoshoot', price: 25000 },
      { id: 'extra-photo', name: 'Extra photographer', price: 25000 },
      { id: 'extra-video', name: 'Extra videographer', price: 35000 },
      { id: 'photo-album', name: 'Birthday photo album', price: 25000, from: true },
      { id: 'extra-hour', name: 'Additional coverage hour', price: 10000 },
    ],
    compare: [
      ['Price', '35,000 FCFA', '75,000 FCFA', '150,000 FCFA'],
      ['Team', '1 photographer', '1 photo + 1 video', '1 photo + 1 video'],
      ['Coverage', 'Up to 2 hours', 'Up to 4 hours', 'Up to 6 hours'],
      ['Edited photos', '30', '70', '120'],
      ['Video', '–', '2–3 min highlight', '3–5 min highlight + 15–25 min film'],
      ['Pre-birthday portraits', '–', '–', 'Included'],
      ['Social teaser', '–', '–', '30 seconds'],
      ['Delivery', 'Digital', 'Digital', 'Digital & USB'],
    ],
    notes: [
      'Payment: 50% booking deposit to confirm your date, and 50% balance before or on the event day.',
      DELIVERY_NOTE,
    ],
  },
  marriage: {
    key: 'marriage',
    label: 'Marriage coverage',
    intro:
      'Capturing your love story, creating timeless memories. Full photo, cinema video, and drone options for Traditional, Civil, Church, and Reception celebrations.',
    plans: [
      {
        id: 'marriage-essential',
        name: 'Essential',
        tag: 'Affordable',
        price: 150000,
        blurb: 'Professional coverage at an accessible price. Perfect for intimate weddings and smart couples.',
        items: [
          '1 Photographer & 1 Videographer',
          'Civil or Church wedding and Reception (same day)',
          'Up to 6 hours of coverage',
          '100 professionally edited photos',
          '3-minute wedding highlight video',
          'Digital delivery',
        ],
      },
      {
        id: 'marriage-elegance',
        name: 'Elegance',
        tag: 'Standard',
        price: 300000,
        blurb: 'A more complete coverage of your special day. More coverage, more moments, more memories.',
        items: [
          '1 Photographer & 1 Videographer',
          'Traditional, Civil, Church and Reception coverage',
          'Up to 16 total coverage hours (across agreed event dates)',
          '200 professionally edited photos',
          '5-minute cinematic highlight video',
          '30-minute wedding film',
          'Digital delivery',
        ],
      },
      {
        id: 'marriage-signature',
        name: 'Signature',
        tag: 'Premium',
        price: 550000,
        top: true,
        blurb: 'The complete, cinematic wedding experience. Luxury details for a lifetime of memories.',
        items: [
          '2 Photographers & 2 Videographers',
          'Traditional, Civil, Church and Reception coverage',
          'Up to 24 total coverage hours (across agreed event dates)',
          '400 professionally edited photos',
          '7-minute cinematic highlight video',
          '60-minute full wedding film',
          'Pre-wedding photoshoot (60,000 FCFA)',
          'Social media teaser (30–60 seconds)',
          'Wedding photo album',
          'Digital and USB delivery',
        ],
      },
    ],
    chipsTitle: 'Disciplines included & available',
    chips: [
      'Photography',
      'Videography',
      'Drone coverage (optional)',
      'Professional editing',
    ],
    extras: [
      { id: 'pre-wedding-shoot', name: 'Pre-wedding photoshoot', price: 60000, isNew: true },
      { id: 'marriage-extra-photo', name: 'Extra photographer', price: 35000 },
      { id: 'marriage-extra-video', name: 'Extra videographer', price: 45000 },
      { id: 'wedding-photo-album', name: 'Wedding photo album', price: 35000, from: true },
      { id: 'marriage-extra-hour', name: 'Additional coverage hour', price: 15000 },
      { id: 'drone-coverage', name: 'Drone coverage', price: 0, quotedSeparately: true },
    ],
    compare: [
      ['Price', '150,000 FCFA', '300,000 FCFA', '550,000 FCFA'],
      ['Team', '1 photo + 1 video', '1 photo + 1 video', '2 photo + 2 video'],
      [
        'Ceremonies',
        'Civil or Church + Reception',
        'Traditional, Civil, Church + Reception',
        'Traditional, Civil, Church + Reception',
      ],
      [
        'Coverage',
        'Up to 6 hours (same day)',
        'Up to 16 hours (agreed dates)',
        'Up to 24 hours (agreed dates)',
      ],
      ['Edited photos', '100', '200', '400'],
      ['Highlight video', '3-minute highlight', '5-minute cinematic', '7-minute cinematic'],
      ['Full wedding film', '–', '30-minute wedding film', '60-minute full film'],
      ['Pre-wedding photoshoot', 'Optional (+60,000 FCFA)', 'Optional (+60,000 FCFA)', 'Included'],
      ['Social media teaser', '–', '–', '30–60 seconds'],
      ['Wedding photo album', 'Optional (from 35,000 FCFA)', 'Optional (from 35,000 FCFA)', 'Included'],
      ['Delivery', 'Digital', 'Digital', 'Digital & USB'],
    ],
    notes: [
      'Payment terms: 50% booking deposit to secure your date, and 50% balance before or on the wedding day.',
      MARRIAGE_DELIVERY_NOTE,
    ],
    flyerUrl: STUDIO_FLYERS.marriage.url,
    flyerTitle: STUDIO_FLYERS.marriage.title,
  },
};

export const CUSTOM_SERVICES = [
  'Video editing',
  'Photo editing & retouching',
  'Logo design',
  'Banner & flyer design',
  'Website & client portfolio',
  'The full brand package',
];

export const PHOTO_SHOOT_STYLES = [
  'Personal portraits',
  'Family portraits',
  'Professional profiles (CV, LinkedIn)',
  'Fashion & modelling',
  'Special occasions',
  'Maternity & newborn',
  'Product & brand photography',
];

export const BIRTHDAY_FOCUS_OPTIONS = [
  'Birthday party & cake cutting',
  'Pre-birthday portrait session',
  'Preparation & decoration shots',
  'Family & friends group portraits',
  'Speeches & dancing',
];

export const MARRIAGE_CEREMONY_OPTIONS = {
  essential: ['Civil wedding & Reception (same day)', 'Church wedding & Reception (same day)'],
  full: ['Traditional wedding', 'Civil wedding', 'Church wedding', 'Reception'],
} as const;

export const VIDEO_PRODUCTION_TYPES = [
  'Corporate & business videos',
  'Music video production',
  'Short films & documentaries',
  'Product / brand advertisement videos',
  'Real estate video tours',
  'Content creation (Reels, TikTok, YouTube)',
  'Drone (Aerial photo & video)',
];

export const BROADCAST_EVENT_TYPES = [
  'Wedding livestreaming',
  'Church & conference livestreaming',
  'Corporate / seminar livestreaming',
  'Concert & live show broadcast',
  'Special event broadcast',
];

export const CUSTOM_SERVICE_SCOPES: Record<string, string[]> = {
  'Video editing': [
    'Cutting & pacing',
    'Color grading',
    'Sound & effects',
    'Motion graphics & titles',
    'Social media reels',
  ],
  'Photo editing & retouching': [
    'Portrait retouching',
    'Color grading',
    'Background & lighting enhancement',
    'Product photo cleanup',
  ],
  'Logo design': [
    'New brand logo',
    'Logo refresh / redesign',
    'Brand color & typography guide',
  ],
  'Banner & flyer design': [
    'Event flyer / poster',
    'Promotional banner',
    'Business cards',
    'Social media graphics',
  ],
  'Website & client portfolio': [
    'Business website',
    'Client portfolio site',
    'Booking / landing page',
    'Website redesign',
  ],
  'The full brand package': [
    'Logo & brand identity',
    'Flyers & banners',
    'Website & portfolio',
    'Photo & promo video launch',
  ],
};

export const TIME_PRESETS = ['09:00', '11:00', '14:00', '16:00'] as const;

export function requiresStudioOrOutdoorSetting(serviceKey: BookingServiceKey): boolean {
  return serviceKey === 'photo' || serviceKey === 'video' || serviceKey === 'broadcast';
}

export function getAvailableSettings(serviceKey: BookingServiceKey, planIndex: number): string[] {
  if (serviceKey === 'photo') {
    if (planIndex === 2) {
      return ['Studio and outdoor', 'In the studio', 'Outdoor, at your preferred location'];
    }
    return ['In the studio', 'Outdoor, at your preferred location'];
  }
  if (serviceKey === 'video') {
    return ['In the studio', 'Outdoor, at your preferred location', 'Studio and outdoor'];
  }
  if (serviceKey === 'broadcast') {
    return ['In the studio', 'Outdoor, at your event location'];
  }
  return [];
}

export function formatFCFA(amount: number, lang: Language = 'en'): string {
  const formatted =
    lang === 'fr'
      ? Math.round(amount).toLocaleString('fr-FR').replace(/\u202f/g, ' ')
      : Math.round(amount).toLocaleString('en-US');
  return `${formatted} FCFA`;
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export interface QuoteResult {
  basePrice: number;
  extrasTotal: number;
  estimatedTotal: number;
  depositAmount: number;
  isFromPrice: boolean;
  hasQuotedExtras: boolean;
  selectedExtras: PackageExtra[];
}

export function calculateBookingQuote(
  serviceKey: BookingServiceKey,
  planIndex: number,
  selectedExtraIds: string[],
  settingLabel?: string
): QuoteResult {
  if (
    serviceKey !== 'photo' &&
    serviceKey !== 'event' &&
    serviceKey !== 'birthday' &&
    serviceKey !== 'marriage'
  ) {
    return {
      basePrice: 0,
      extrasTotal: 0,
      estimatedTotal: 0,
      depositAmount: 0,
      isFromPrice: false,
      hasQuotedExtras: false,
      selectedExtras: [],
    };
  }

  const category = PACKAGE_CATEGORIES[serviceKey];
  const safeIndex = Math.max(0, Math.min(planIndex, category.plans.length - 1));
  const plan = category.plans[safeIndex];
  const isOutdoorStarterPhoto =
    serviceKey === 'photo' &&
    safeIndex === 0 &&
    Boolean(settingLabel && settingLabel.toLowerCase().includes('outdoor'));
  const basePrice = isOutdoorStarterPhoto ? 35000 : plan.price;

  const availableExtras = category.extras ?? [];
  const selectedExtras = availableExtras.filter((ex) => selectedExtraIds.includes(ex.id));

  let extrasTotal = 0;
  let isFromPrice = isOutdoorStarterPhoto;
  let hasQuotedExtras = false;
  for (const ex of selectedExtras) {
    if (ex.quotedSeparately) {
      hasQuotedExtras = true;
    } else {
      extrasTotal += ex.price;
      if (ex.from) isFromPrice = true;
    }
  }

  const estimatedTotal = basePrice + extrasTotal;
  const depositAmount =
    serviceKey === 'birthday' || serviceKey === 'marriage'
      ? Math.round(estimatedTotal / 2)
      : 0;

  return {
    basePrice,
    extrasTotal,
    estimatedTotal,
    depositAmount,
    isFromPrice,
    hasQuotedExtras,
    selectedExtras,
  };
}

export interface BookingValidationInput {
  name: string;
  phone?: string;
  requirePhone?: boolean;
  date: string;
  preferredTime?: string;
  requireTime?: boolean;
}

export function validateBookingInput(
  input: BookingValidationInput,
  busyDates: string[],
  todayStr: string
): { valid: boolean; error?: string } {
  if (!input.name || input.name.trim().length < 2) {
    return { valid: false, error: 'Please enter your full name.' };
  }
  if (input.requirePhone) {
    const digits = (input.phone ?? '').replace(/\D/g, '');
    if (digits.length < 8) {
      return { valid: false, error: 'Please enter a valid phone or WhatsApp number.' };
    }
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    return { valid: false, error: 'Please select a valid date.' };
  }
  if (input.date < todayStr) {
    return { valid: false, error: 'Please choose a date from today onwards.' };
  }
  if (busyDates.includes(input.date)) {
    return {
      valid: false,
      error: 'We are already booked on that date. Please choose another date.',
    };
  }
  if (input.requireTime && (!input.preferredTime || !input.preferredTime.trim())) {
    return { valid: false, error: 'Please choose your preferred time.' };
  }
  return { valid: true };
}

export interface WhatsAppPayload {
  name: string;
  phone?: string;
  serviceLabel: string;
  packageName?: string;
  selectedItems?: string[];
  eventType?: string;
  locationPlace?: string;
  venue?: string;
  date: string;
  preferredTime?: string;
  details?: string;
}

export function buildWhatsAppBookingMessage(
  payload: WhatsAppPayload,
  quote: QuoteResult,
  lang: Language = 'en'
): string {
  const isFr = lang === 'fr';
  const lines: string[] = [
    isFr
      ? 'Bonjour JT Studios, je souhaite réserver une séance.'
      : 'Hello JT Studios, I would like to book a session.',
    '',
    `${isFr ? 'Nom' : 'Name'}: ${payload.name.trim()}`,
  ];

  if (payload.phone && payload.phone.trim()) {
    lines.push(`${isFr ? 'Téléphone / WhatsApp' : 'Phone / WhatsApp'}: ${payload.phone.trim()}`);
  }

  lines.push(`${isFr ? 'Service' : 'Service category'}: ${payload.serviceLabel}`);

  if (payload.packageName && quote.basePrice > 0) {
    lines.push(
      `${isFr ? 'Formule' : 'Package'}: ${payload.packageName} (${formatFCFA(quote.basePrice, lang)})`
    );
  }
  if (payload.selectedItems && payload.selectedItems.length > 0) {
    lines.push(
      `${isFr ? 'Choix sélectionnés' : 'Selected options'}: ${payload.selectedItems.join(', ')}`
    );
  }
  if (payload.eventType && !payload.selectedItems?.includes(payload.eventType)) {
    lines.push(`${isFr ? 'Événement' : 'Event'}: ${payload.eventType}`);
  }
  if (payload.locationPlace) {
    lines.push(`${isFr ? 'Cadre' : 'Setting'}: ${payload.locationPlace}`);
  }
  if (payload.venue && payload.venue !== 'To be confirmed') {
    lines.push(`${isFr ? 'Lieu / Ville' : 'Location / Venue'}: ${payload.venue}`);
  }
  if (quote.selectedExtras.length > 0) {
    const extrasText = quote.selectedExtras
      .map((ex) => {
        if (ex.quotedSeparately) {
          return `${ex.name} (${isFr ? 'sur devis' : 'Quoted separately'})`;
        }
        return `${ex.name} (${ex.from ? (isFr ? 'à partir de ' : 'from ') : ''}${formatFCFA(ex.price, lang)})`;
      })
      .join(', ');
    lines.push(`${isFr ? 'Options supplémentaires' : 'Additional services'}: ${extrasText}`);
  }
  if (quote.estimatedTotal > 0) {
    const quotedNote = quote.hasQuotedExtras
      ? isFr
        ? ' (+ options sur devis)'
        : ' (+ quoted add-ons)'
      : '';
    lines.push(
      `${isFr ? 'Total estimé' : 'Estimated total'}: ${quote.isFromPrice ? (isFr ? 'à partir de ' : 'from ') : ''}${formatFCFA(quote.estimatedTotal, lang)}${quotedNote}`
    );
    if (quote.depositAmount > 0) {
      lines.push(
        `${isFr ? 'Acompte (50%)' : '50% Booking deposit'}: ${quote.isFromPrice ? (isFr ? 'à partir de ' : 'from ') : ''}${formatFCFA(quote.depositAmount, lang)}`
      );
    }
  }
  lines.push(`${isFr ? 'Date souhaitée' : 'Preferred date'}: ${payload.date}`);
  if (payload.preferredTime) {
    lines.push(`${isFr ? 'Heure souhaitée' : 'Preferred time'}: ${payload.preferredTime}`);
  }
  if (payload.details && payload.details.trim()) {
    lines.push('', `${isFr ? 'Notes détaillées' : 'Detailed notes'}: ${payload.details.trim()}`);
  }

  return lines.join('\n');
}

export const MEDIA_CATEGORY_LABELS: Record<MediaCategory, string> = {
  photo: 'Photo',
  video: 'Video',
  website: 'Website',
  design: 'Design',
  portfolio: 'Portfolio',
  banner: 'Banner',
  other: 'Other',
};

export function sanitizeHttpUrl(rawUrl?: string): string | undefined {
  if (!rawUrl || typeof rawUrl !== 'string') return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function extractDomainLabel(rawUrl?: string): string {
  const safe = sanitizeHttpUrl(rawUrl);
  if (!safe) return '';
  try {
    return new URL(safe).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function filterMediaItems(
  items: MediaItem[],
  category: MediaCategory | 'all',
  searchQuery: string,
  onlyPublished: boolean
): MediaItem[] {
  const q = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    if (onlyPublished && !item.published) return false;
    if (category !== 'all' && item.category !== category) return false;
    if (q) {
      const hay = `${item.title} ${item.caption} ${item.clientName} ${item.category} ${item.projectUrl ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getTodayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
