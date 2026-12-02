import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppBookingMessage,
  calculateBookingQuote,
  extractDomainLabel,
  filterMediaItems,
  formatFCFA,
  getAvailableSettings,
  requiresStudioOrOutdoorSetting,
  sanitizeHttpUrl,
  validateBookingInput,
} from './studioLogic';
import type { MediaItem } from '../types/studio';

test('calculateBookingQuote computes birthday package + extras + 50% deposit', () => {
  const quote = calculateBookingQuote('birthday', 1, ['pre-shoot', 'photo-album']);
  assert.equal(quote.basePrice, 75000);
  assert.equal(quote.extrasTotal, 50000);
  assert.equal(quote.estimatedTotal, 125000);
  assert.equal(quote.depositAmount, 62500);
  assert.equal(quote.isFromPrice, true);
  assert.equal(quote.hasQuotedExtras, false);
});

test('calculateBookingQuote computes marriage package + extras + quoted drone + 50% deposit', () => {
  const quote = calculateBookingQuote('marriage', 1, [
    'pre-wedding-shoot',
    'wedding-photo-album',
    'drone-coverage',
  ]);
  assert.equal(quote.basePrice, 300000);
  assert.equal(quote.extrasTotal, 95000);
  assert.equal(quote.estimatedTotal, 395000);
  assert.equal(quote.depositAmount, 197500);
  assert.equal(quote.isFromPrice, true);
  assert.equal(quote.hasQuotedExtras, true);

  const msg = buildWhatsAppBookingMessage(
    {
      name: 'Nadine & Paul',
      serviceLabel: 'Marriage coverage',
      packageName: 'Elegance',
      venue: 'Bastos, Yaoundé',
      date: '2026-12-20',
    },
    quote,
    'en'
  );
  assert.match(msg, /Marriage coverage/);
  assert.match(msg, /Drone coverage \(Quoted separately\)/);
  assert.match(msg, /395,000 FCFA/);
});

test('calculateBookingQuote returns zero totals for custom design/other inquiries', () => {
  const quote = calculateBookingQuote('design', 0, ['pre-shoot']);
  assert.equal(quote.estimatedTotal, 0);
  assert.equal(quote.depositAmount, 0);
});

test('validateBookingInput rejects past dates and busy dates', () => {
  const busy = ['2026-12-25'];
  const past = validateBookingInput({ name: 'Marie', date: '2026-12-01' }, busy, '2026-12-02');
  assert.equal(past.valid, false);

  const taken = validateBookingInput({ name: 'Marie', date: '2026-12-25' }, busy, '2026-12-02');
  assert.equal(taken.valid, false);
  assert.match(taken.error ?? '', /already booked/i);

  const ok = validateBookingInput({ name: 'Marie', date: '2026-12-28' }, busy, '2026-12-02');
  assert.equal(ok.valid, true);
});

test('requiresStudioOrOutdoorSetting returns true only for photo, video, and broadcast', () => {
  assert.equal(requiresStudioOrOutdoorSetting('photo'), true);
  assert.equal(requiresStudioOrOutdoorSetting('video'), true);
  assert.equal(requiresStudioOrOutdoorSetting('broadcast'), true);
  assert.equal(requiresStudioOrOutdoorSetting('event'), false);
  assert.equal(requiresStudioOrOutdoorSetting('birthday'), false);
  assert.equal(requiresStudioOrOutdoorSetting('marriage'), false);
  assert.equal(requiresStudioOrOutdoorSetting('design'), false);
  assert.equal(requiresStudioOrOutdoorSetting('other'), false);

  assert.deepEqual(getAvailableSettings('photo', 0), [
    'In the studio',
    'Outdoor, at your preferred location',
  ]);
  assert.ok(getAvailableSettings('video', 0).includes('In the studio'));
  assert.ok(getAvailableSettings('broadcast', 0).some((s) => s.startsWith('Outdoor')));

  const outdoorStarterQuote = calculateBookingQuote(
    'photo',
    0,
    [],
    'Outdoor, at your preferred location'
  );
  assert.equal(outdoorStarterQuote.basePrice, 35000);
  assert.equal(outdoorStarterQuote.isFromPrice, true);
});

test('validateBookingInput validates required phone and time when requested', () => {
  const missingPhone = validateBookingInput(
    { name: 'Marie', phone: '123', requirePhone: true, date: '2026-12-28', preferredTime: '10:00', requireTime: true },
    [],
    '2026-12-02'
  );
  assert.equal(missingPhone.valid, false);
  assert.match(missingPhone.error ?? '', /phone/i);

  const missingTime = validateBookingInput(
    { name: 'Marie', phone: '+237 650 241 568', requirePhone: true, date: '2026-12-28', preferredTime: '', requireTime: true },
    [],
    '2026-12-02'
  );
  assert.equal(missingTime.valid, false);
  assert.match(missingTime.error ?? '', /time/i);

  const validFull = validateBookingInput(
    { name: 'Marie', phone: '+237 650 241 568', requirePhone: true, date: '2026-12-28', preferredTime: '14:00', requireTime: true },
    [],
    '2026-12-02'
  );
  assert.equal(validFull.valid, true);
});

test('buildWhatsAppBookingMessage formats French and English outputs with phone and selectedItems', () => {
  const quote = calculateBookingQuote('photo', 1, []);
  const enMsg = buildWhatsAppBookingMessage(
    {
      name: 'Samuel E.',
      phone: '+237 650 241 568',
      serviceLabel: 'Photo shoot',
      packageName: 'Elegance',
      selectedItems: ['Family portraits', 'Fashion & modelling'],
      locationPlace: 'In the studio',
      date: '2026-12-18',
      preferredTime: '11:00',
      details: '2 outfits, gold backdrop',
    },
    quote,
    'en'
  );
  assert.match(enMsg, /Samuel E\./);
  assert.match(enMsg, /\+237 650 241 568/);
  assert.match(enMsg, /Family portraits, Fashion & modelling/);
  assert.match(enMsg, /11:00/);
  assert.match(enMsg, /70,000 FCFA/);

  const frMsg = buildWhatsAppBookingMessage(
    {
      name: 'Samuel E.',
      phone: '650241568',
      serviceLabel: 'Séance photo',
      packageName: 'Élégance',
      selectedItems: ['Portraits de famille'],
      date: '2026-12-18',
      preferredTime: '14:00',
    },
    quote,
    'fr'
  );
  assert.match(frMsg, /Bonjour JT Studios/);
  assert.match(frMsg, /Portraits de famille/);
  assert.match(frMsg, /70 000 FCFA/);
});

test('filterMediaItems filters published state, category, and search query including websites', () => {
  const sample: MediaItem[] = [
    {
      id: '1',
      title: 'Amina Editorial',
      caption: 'Golden hour studio portrait',
      clientName: 'Amina',
      sessionDate: '2026-11-20',
      category: 'photo',
      kind: 'image',
      url: '/a.jpg',
      featured: true,
      published: true,
      createdAt: '2026-11-20T10:00:00Z',
    },
    {
      id: '2',
      title: 'Draft Gala Film',
      caption: 'Color grade v2',
      clientName: 'Bastos Gala',
      sessionDate: '2026-11-22',
      category: 'video',
      kind: 'video',
      url: '/b.mp4',
      featured: false,
      published: false,
      createdAt: '2026-11-22T10:00:00Z',
    },
    {
      id: '3',
      title: 'Kamer Bakery Site',
      caption: 'Custom ordering website',
      clientName: 'Kamer Bakery',
      sessionDate: '2026-12-01',
      category: 'website',
      kind: 'link',
      url: '',
      projectUrl: 'https://kamerbakery.cm',
      featured: false,
      published: true,
      createdAt: '2026-12-01T10:00:00Z',
    },
  ];

  assert.equal(filterMediaItems(sample, 'all', '', true).length, 2);
  assert.equal(filterMediaItems(sample, 'all', '', false).length, 3);
  assert.equal(filterMediaItems(sample, 'website', '', true).length, 1);
  assert.equal(filterMediaItems(sample, 'all', 'kamerbakery.cm', true).length, 1);
  assert.equal(formatFCFA(25000, 'en'), '25,000 FCFA');
});

test('sanitizeHttpUrl accepts http/https and blocks javascript/data schemes', () => {
  assert.equal(sanitizeHttpUrl('https://www.jtstudios.cm/work'), 'https://www.jtstudios.cm/work');
  assert.equal(sanitizeHttpUrl('http://example.com'), 'http://example.com/');
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeHttpUrl('data:text/html,<h1>x</h1>'), undefined);
  assert.equal(sanitizeHttpUrl('not a url'), undefined);
  assert.equal(extractDomainLabel('https://www.kamerbakery.cm/menu'), 'kamerbakery.cm');
});
