export type Language = 'en' | 'fr';

export type MediaCategory =
  | 'photo'
  | 'video'
  | 'website'
  | 'design'
  | 'portfolio'
  | 'banner'
  | 'other';

export type MediaKind = 'image' | 'video' | 'link';

export interface MediaItem {
  id: string;
  title: string;
  caption: string;
  clientName: string;
  sessionDate: string;
  category: MediaCategory;
  kind: MediaKind;
  url: string;
  projectUrl?: string;
  posterUrl?: string;
  featured: boolean;
  published: boolean;
  fileSizeBytes?: number;
  createdAt: string;
}

export type BookingServiceKey =
  | 'photo'
  | 'event'
  | 'birthday'
  | 'marriage'
  | 'video'
  | 'broadcast'
  | 'design'
  | 'other';

export type BookingStatus = 'pending' | 'confirmed' | 'shooting' | 'editing' | 'delivered';

export interface BookingRecord {
  id: string;
  name: string;
  phone?: string;
  serviceKey: BookingServiceKey;
  serviceLabel: string;
  packageName?: string;
  eventType?: string;
  locationPlace?: string;
  venue?: string;
  extras: string[];
  estimatedTotal: number;
  isFromPrice: boolean;
  depositAmount: number;
  date: string;
  preferredTime?: string;
  details?: string;
  status: BookingStatus;
  createdAt: string;
}

export type ThemePreset =
  | 'royal-blue-gold'
  | 'warm-editorial'
  | 'minimal-white'
  | 'midnight-silver'
  | 'dark-gold';

export interface StudioDatabase {
  media: MediaItem[];
  bookings: BookingRecord[];
  busyDates: string[];
  adminHash?: string;
  themePreset?: ThemePreset;
}
