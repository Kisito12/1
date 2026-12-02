import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import type {
  BookingRecord,
  BookingStatus,
  MediaCategory,
  MediaItem,
  StudioDatabase,
  ThemePreset,
} from './src/types/studio';
import { getTodayIsoDate, sanitizeHttpUrl, validateBookingInput } from './src/utils/studioLogic';

const PORT = 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const DB_PATH = path.resolve(DATA_DIR, 'studio-db.json');
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const SEED_MEDIA: MediaItem[] = [];

const DEFAULT_THEME: ThemePreset = 'warm-editorial';
const VALID_THEMES = new Set<ThemePreset>([
  'warm-editorial',
  'minimal-white',
  'midnight-silver',
  'dark-gold',
]);

function readDb(): StudioDatabase {
  if (!fs.existsSync(DB_PATH)) {
    const initial: StudioDatabase = {
      media: SEED_MEDIA,
      bookings: [],
      busyDates: [],
      themePreset: DEFAULT_THEME,
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StudioDatabase;
    return {
      media: Array.isArray(parsed.media) ? parsed.media : [],
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      busyDates: Array.isArray(parsed.busyDates) ? parsed.busyDates : [],
      adminHash: typeof parsed.adminHash === 'string' ? parsed.adminHash : undefined,
      themePreset: VALID_THEMES.has(parsed.themePreset as ThemePreset)
        ? (parsed.themePreset as ThemePreset)
        : DEFAULT_THEME,
    };
  } catch {
    return { media: SEED_MEDIA, bookings: [], busyDates: [], themePreset: DEFAULT_THEME };
  }
}

function writeDb(db: StudioDatabase): void {
  const tempPath = `${DB_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_PATH);
}

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptHash(passcode: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(passcode, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function verifyEnvPasscode(candidate: string, envPasscode: string): boolean {
  const a = Buffer.from(candidate, 'utf8');
  const b = Buffer.from(envPasscode, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function signToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ role: 'studio-admin', exp: Date.now() + 1000 * 60 * 60 * 12 }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'studio-admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireStudioAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Studio sign-in required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifyToken(token)) {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  next();
}

const ALLOWED_IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const ALLOWED_VIDEO_EXT = new Set(['.mp4', '.mov', '.webm']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_IMAGE_EXT.has(ext) || ALLOWED_VIDEO_EXT.has(ext) ? ext : '';
    cb(null, `${Date.now()}-${crypto.randomUUID()}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 250 * 1024 * 1024, // 250MB max per photo/video
    files: 12,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    const isImage = ALLOWED_IMAGE_EXT.has(ext) && mime.startsWith('image/');
    const isVideo = ALLOWED_VIDEO_EXT.has(ext) && mime.startsWith('video/');
    if (isImage || isVideo) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file format. Upload JPG, PNG, WebP, MP4, MOV, or WebM files.'));
    }
  },
});

const VALID_CATEGORIES = new Set<MediaCategory>([
  'photo',
  'video',
  'website',
  'design',
  'portfolio',
  'banner',
  'other',
]);
const VALID_BOOKING_STATUSES = new Set<BookingStatus>([
  'pending',
  'confirmed',
  'shooting',
  'editing',
  'delivered',
]);

// Simple in-memory rate limit for admin auth attempts
const authAttempts = new Map<string, { count: number; resetAt: number }>();

function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = authAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    authAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 12) {
    return false;
  }
  entry.count += 1;
  return true;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Serve uploaded files safely from UPLOADS_DIR
  app.use('/uploads', express.static(UPLOADS_DIR, { fallthrough: false }));

  // --- AUTH ROUTES ---
  app.get('/api/auth/status', (_req, res) => {
    const envPass = (process.env.STUDIO_PASSCODE || '').trim();
    const db = readDb();
    res.json({
      configured: Boolean(envPass) || Boolean(db.adminHash),
      envControlled: Boolean(envPass),
    });
  });

  app.post('/api/auth/claim', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkAuthRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes and try again.' });
      return;
    }
    const envPass = (process.env.STUDIO_PASSCODE || '').trim();
    const db = readDb();
    if (envPass || db.adminHash) {
      res.status(409).json({ error: 'Studio passcode is already configured.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 4 || passcode.length > 64) {
      res.status(400).json({ error: 'Passcode must be between 4 and 64 characters.' });
      return;
    }
    db.adminHash = hashPasscode(passcode);
    writeDb(db);
    authAttempts.delete(clientIp);
    res.status(201).json({ token: signToken() });
  });

  app.post('/api/auth/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkAuthRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes and try again.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    const envPass = (process.env.STUDIO_PASSCODE || '').trim();
    const db = readDb();

    let valid = false;
    if (envPass) {
      valid = verifyEnvPasscode(passcode, envPass);
    } else if (db.adminHash) {
      valid = verifyScryptHash(passcode, db.adminHash);
    } else {
      res.status(400).json({ error: 'Studio passcode has not been set up yet.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect studio passcode.' });
      return;
    }
    authAttempts.delete(clientIp);
    res.json({ token: signToken() });
  });

  // --- PUBLIC ROUTES ---
  app.get('/api/public/studio', (_req, res) => {
    const db = readDb();
    const publishedMedia = db.media
      .filter((item) => item.published)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    res.json({
      media: publishedMedia,
      busyDates: db.busyDates.slice().sort(),
      themePreset: db.themePreset ?? DEFAULT_THEME,
    });
  });

  app.post('/api/bookings', (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    const db = readDb();

    const validation = validateBookingInput({ name, date }, db.busyDates, getTodayIsoDate());
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const serviceKey = ['photo', 'event', 'birthday', 'design', 'other'].includes(body.serviceKey)
      ? body.serviceKey
      : 'other';

    const record: BookingRecord = {
      id: `bk-${crypto.randomUUID().slice(0, 8)}`,
      name: name.slice(0, 120),
      phone: typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : undefined,
      serviceKey,
      serviceLabel:
        typeof body.serviceLabel === 'string' ? body.serviceLabel.trim().slice(0, 80) : serviceKey,
      packageName:
        typeof body.packageName === 'string' ? body.packageName.trim().slice(0, 80) : undefined,
      eventType:
        typeof body.eventType === 'string' ? body.eventType.trim().slice(0, 120) : undefined,
      locationPlace:
        typeof body.locationPlace === 'string'
          ? body.locationPlace.trim().slice(0, 120)
          : undefined,
      venue: typeof body.venue === 'string' ? body.venue.trim().slice(0, 160) : undefined,
      extras: Array.isArray(body.extras)
        ? body.extras.filter((x: unknown): x is string => typeof x === 'string').slice(0, 10)
        : [],
      estimatedTotal: Number.isFinite(Number(body.estimatedTotal))
        ? Math.max(0, Math.round(Number(body.estimatedTotal)))
        : 0,
      isFromPrice: Boolean(body.isFromPrice),
      depositAmount: Number.isFinite(Number(body.depositAmount))
        ? Math.max(0, Math.round(Number(body.depositAmount)))
        : 0,
      date,
      preferredTime:
        typeof body.preferredTime === 'string'
          ? body.preferredTime.trim().slice(0, 60)
          : undefined,
      details: typeof body.details === 'string' ? body.details.trim().slice(0, 800) : undefined,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    db.bookings.unshift(record);
    writeDb(db);
    res.status(201).json({ booking: record });
  });

  // --- PROTECTED STUDIO ADMIN ROUTES ---
  app.get('/api/admin/studio', requireStudioAuth, (_req, res) => {
    const db = readDb();
    res.json({
      media: db.media.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      bookings: db.bookings.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      busyDates: db.busyDates.slice().sort(),
      themePreset: db.themePreset ?? DEFAULT_THEME,
    });
  });

  app.patch('/api/admin/theme', requireStudioAuth, (req, res) => {
    const preset = req.body?.themePreset;
    if (typeof preset !== 'string' || !VALID_THEMES.has(preset as ThemePreset)) {
      res.status(400).json({ error: 'Invalid UI theme preset.' });
      return;
    }
    const db = readDb();
    db.themePreset = preset as ThemePreset;
    writeDb(db);
    res.json({ themePreset: db.themePreset });
  });

  app.post('/api/admin/media/upload', requireStudioAuth, (req, res) => {
    upload.array('files', 12)(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err.message || 'Upload failed.' });
        return;
      }

      const files = (req.files as Express.Multer.File[]) || [];
      const rawProjectUrl = typeof req.body?.projectUrl === 'string' ? req.body.projectUrl.trim() : '';
      const safeProjectUrl = rawProjectUrl ? sanitizeHttpUrl(rawProjectUrl) : undefined;

      if (rawProjectUrl && !safeProjectUrl) {
        // Remove any uploaded temp files if URL validation fails
        for (const f of files) {
          if (fs.existsSync(f.path)) fs.unlinkSync(f.path);
        }
        res.status(400).json({ error: 'Project URL must start with http:// or https://.' });
        return;
      }

      if (files.length === 0 && !safeProjectUrl) {
        res.status(400).json({
          error: 'Please select at least one photo/video/design file or enter a valid live project URL.',
        });
        return;
      }

      const rawTitle = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
      const rawCaption = typeof req.body?.caption === 'string' ? req.body.caption.trim() : '';
      const clientName =
        typeof req.body?.clientName === 'string' ? req.body.clientName.trim().slice(0, 100) : '';
      const sessionDate =
        typeof req.body?.sessionDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.body.sessionDate)
          ? req.body.sessionDate
          : getTodayIsoDate();
      const rawCategory = typeof req.body?.category === 'string' ? req.body.category : 'photo';
      const category: MediaCategory = VALID_CATEGORIES.has(rawCategory as MediaCategory)
        ? (rawCategory as MediaCategory)
        : 'photo';
      const published = req.body?.published !== 'false';
      const featured = req.body?.featured === 'true';

      const db = readDb();
      let created: MediaItem[];

      if (files.length === 0 && safeProjectUrl) {
        const fallbackTitle = (() => {
          try {
            return new URL(safeProjectUrl).hostname.replace(/^www\./, '');
          } catch {
            return 'Studio Project';
          }
        })();
        created = [
          {
            id: `media-${crypto.randomUUID().slice(0, 8)}`,
            title: (rawTitle || fallbackTitle).slice(0, 120),
            caption: (
              rawCaption || `${clientName ? `${clientName} — ` : ''}Live digital project.`
            ).slice(0, 400),
            clientName: clientName || 'JT Studios Client',
            sessionDate,
            category: category === 'photo' || category === 'video' ? 'website' : category,
            kind: 'link',
            url: '',
            projectUrl: safeProjectUrl,
            featured,
            published,
            createdAt: new Date().toISOString(),
          },
        ];
      } else {
        created = files.map((file, idx) => {
          const ext = path.extname(file.originalname).toLowerCase();
          const isVideo = ALLOWED_VIDEO_EXT.has(ext) || file.mimetype.startsWith('video/');
          const fallbackTitle = path
            .basename(file.originalname, ext)
            .replace(/[-_]+/g, ' ')
            .trim();
          const itemTitle = rawTitle
            ? files.length > 1
              ? `${rawTitle} (${idx + 1})`
              : rawTitle
            : fallbackTitle || 'Studio Showcase';

          return {
            id: `media-${crypto.randomUUID().slice(0, 8)}`,
            title: itemTitle.slice(0, 120),
            caption: (
              rawCaption || `${clientName ? `${clientName} — ` : ''}Studio deliverable.`
            ).slice(0, 400),
            clientName: clientName || 'JT Studios Client',
            sessionDate,
            category: isVideo && category === 'photo' ? 'video' : category,
            kind: isVideo ? 'video' : 'image',
            url: `/uploads/${file.filename}`,
            projectUrl: safeProjectUrl,
            featured,
            published,
            fileSizeBytes: file.size,
            createdAt: new Date(Date.now() + idx).toISOString(),
          };
        });
      }

      db.media.unshift(...created);
      writeDb(db);
      res.status(201).json({ items: created });
    });
  });

  app.patch('/api/admin/media/:id', requireStudioAuth, (req, res) => {
    const id = req.params.id;
    const db = readDb();
    const target = db.media.find((m) => m.id === id);
    if (!target) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }

    const body = req.body || {};
    if (typeof body.projectUrl === 'string') {
      const trimmed = body.projectUrl.trim();
      if (trimmed) {
        const safe = sanitizeHttpUrl(trimmed);
        if (!safe) {
          res.status(400).json({ error: 'Project URL must start with http:// or https://.' });
          return;
        }
        target.projectUrl = safe;
      } else {
        delete target.projectUrl;
      }
    }
    if (typeof body.title === 'string' && body.title.trim()) {
      target.title = body.title.trim().slice(0, 120);
    }
    if (typeof body.caption === 'string') {
      target.caption = body.caption.trim().slice(0, 400);
    }
    if (typeof body.clientName === 'string') {
      target.clientName = body.clientName.trim().slice(0, 100) || 'JT Studios Client';
    }
    if (typeof body.sessionDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.sessionDate)) {
      target.sessionDate = body.sessionDate;
    }
    if (typeof body.category === 'string' && VALID_CATEGORIES.has(body.category as MediaCategory)) {
      target.category = body.category as MediaCategory;
    }
    if (typeof body.published === 'boolean') {
      target.published = body.published;
    }
    if (typeof body.featured === 'boolean') {
      target.featured = body.featured;
    }

    writeDb(db);
    res.json({ item: target });
  });

  app.delete('/api/admin/media/:id', requireStudioAuth, (req, res) => {
    const id = req.params.id;
    const db = readDb();
    const index = db.media.findIndex((m) => m.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }
    const [removed] = db.media.splice(index, 1);
    writeDb(db);

    if (removed.url.startsWith('/uploads/')) {
      const filename = path.basename(removed.url);
      const resolved = path.resolve(UPLOADS_DIR, filename);
      if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
        fs.unlinkSync(resolved);
      }
    }

    res.json({ deletedId: id });
  });

  app.patch('/api/admin/bookings/:id', requireStudioAuth, (req, res) => {
    const id = req.params.id;
    const status = req.body?.status;
    if (typeof status !== 'string' || !VALID_BOOKING_STATUSES.has(status as BookingStatus)) {
      res.status(400).json({ error: 'Invalid booking status.' });
      return;
    }
    const db = readDb();
    const booking = db.bookings.find((b) => b.id === id);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    booking.status = status as BookingStatus;
    writeDb(db);
    res.json({ booking });
  });

  app.delete('/api/admin/bookings/:id', requireStudioAuth, (req, res) => {
    const id = req.params.id;
    const db = readDb();
    const index = db.bookings.findIndex((b) => b.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    db.bookings.splice(index, 1);
    writeDb(db);
    res.json({ deletedId: id });
  });

  app.post('/api/admin/busy-dates', requireStudioAuth, (req, res) => {
    const date = typeof req.body?.date === 'string' ? req.body.date.trim() : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Date must be YYYY-MM-DD.' });
      return;
    }
    const db = readDb();
    if (!db.busyDates.includes(date)) {
      db.busyDates.push(date);
      db.busyDates.sort();
      writeDb(db);
    }
    res.status(201).json({ busyDates: db.busyDates });
  });

  app.delete('/api/admin/busy-dates/:date', requireStudioAuth, (req, res) => {
    const date = req.params.date;
    const db = readDb();
    db.busyDates = db.busyDates.filter((d) => d !== date);
    writeDb(db);
    res.json({ busyDates: db.busyDates });
  });

  // Vite dev middleware vs production dist
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JT Studios server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
