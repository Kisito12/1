import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarX2,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Globe,
  Image as ImageIcon,
  Lock,
  LogOut,
  Palette,
  Plus,
  Search,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import type {
  BookingRecord,
  BookingStatus,
  MediaCategory,
  MediaItem,
  ThemePreset,
} from '../types/studio';
import {
  extractDomainLabel,
  filterMediaItems,
  formatBytes,
  formatFCFA,
  getTodayIsoDate,
  MEDIA_CATEGORY_LABELS,
  sanitizeHttpUrl,
} from '../utils/studioLogic';

interface DashboardViewProps {
  themePreset: ThemePreset;
  onThemeChanged: (preset: ThemePreset) => void;
  onMediaUpdated: () => Promise<void>;
  onGoToGallery: () => void;
}

interface StagedFile {
  id: string;
  file: File;
  previewUrl: string;
  isVideo: boolean;
}

type DashboardTab = 'media' | 'bookings' | 'appearance';

const THEME_OPTIONS: Array<{
  id: ThemePreset;
  name: string;
  subtitle: string;
  swatches: [string, string, string];
}> = [
  {
    id: 'warm-editorial',
    name: 'Warm Editorial Cream & Espresso',
    subtitle: 'Ivory paper, espresso serif typography, warm amber buttons, hairline dividers.',
    swatches: ['#FAF7F2', '#1C1917', '#B45309'],
  },
  {
    id: 'minimal-white',
    name: 'Crisp Minimalist White & Slate',
    subtitle: 'Centered architectural layout, gallery white canvas, cobalt pill CTA.',
    swatches: ['#FFFFFF', '#0F172A', '#2563EB'],
  },
  {
    id: 'midnight-silver',
    name: 'Modern Studio Midnight & Silver',
    subtitle: 'Left vertical side-rail navigation on deep midnight slate with cyan accents.',
    swatches: ['#0B1120', '#F8FAFC', '#38BDF8'],
  },
  {
    id: 'dark-gold',
    name: 'Studio Noir & Gold',
    subtitle: 'Obsidian studio surfaces paired with burnished gold highlights.',
    swatches: ['#09090B', '#F4F4F5', '#D4A73A'],
  },
];

export function DashboardView({
  themePreset,
  onThemeChanged,
  onMediaUpdated,
  onGoToGallery,
}: DashboardViewProps) {
  // In-memory session token (never persisted to localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    configured: boolean;
    envControlled: boolean;
  }>({ loading: true, configured: true, envControlled: false });

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard workspace state
  const [activeTab, setActiveTab] = useState<DashboardTab>('media');
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [busyDates, setBusyDates] = useState<string[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);

  // Upload state
  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadClient, setUploadClient] = useState('');
  const [uploadCategory, setUploadCategory] = useState<MediaCategory>('photo');
  const [uploadProjectUrl, setUploadProjectUrl] = useState('');
  const [uploadDate, setUploadDate] = useState(getTodayIsoDate());
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadPublished, setUploadPublished] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadFeedback, setUploadFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Library filter & editing modal
  const [mediaFilter, setMediaFilter] = useState<MediaCategory | 'all'>('all');
  const [mediaSearch, setMediaSearch] = useState('');
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Busy date input
  const [newBusyDate, setNewBusyDate] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((data: { configured: boolean; envControlled: boolean }) => {
        if (!active) return;
        setAuthStatus({
          loading: false,
          configured: Boolean(data.configured),
          envControlled: Boolean(data.envControlled),
        });
      })
      .catch(() => {
        if (active) setAuthStatus({ loading: false, configured: true, envControlled: false });
      });
    return () => {
      active = false;
    };
  }, []);

  const loadAdminData = useCallback(async (authToken: string) => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/admin/studio', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const json = (await res.json()) as {
        media: MediaItem[];
        bookings: BookingRecord[];
        busyDates: string[];
      };
      setMedia(json.media ?? []);
      setBookings(json.bookings ?? []);
      setBusyDates(json.busyDates ?? []);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadAdminData(token);
    }
  }, [token, loadAdminData]);

  useEffect(() => {
    return () => {
      stagedFiles.forEach((sf) => URL.revokeObjectURL(sf.previewUrl));
    };
  }, [stagedFiles]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!authStatus.configured) {
      if (passcode.trim().length < 4) {
        setAuthError('Choose a passcode with at least 4 characters.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setAuthError('Passcodes do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = authStatus.configured ? '/api/auth/login' : '/api/auth/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Authentication failed.');
        return;
      }
      setToken(json.token);
      setPasscode('');
      setConfirmPasscode('');
      setAuthStatus((prev) => ({ ...prev, configured: true }));
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const addFilesToStage = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadFeedback(null);

    const incoming = Array.from(fileList).slice(0, 12);
    const nextStaged: StagedFile[] = incoming.map((file) => ({
      id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      isVideo: file.type.startsWith('video/') || /\.(mp4|mov|webm)$/i.test(file.name),
    }));

    setStagedFiles((prev) => {
      const combined = [...prev, ...nextStaged].slice(0, 12);
      if (prev.length === 0 && nextStaged[0]?.isVideo && uploadCategory === 'photo') {
        setUploadCategory('video');
      }
      return combined;
    });
  };

  const removeStagedFile = (id: string) => {
    setStagedFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const trimmedUrl = uploadProjectUrl.trim();
    if (trimmedUrl && !sanitizeHttpUrl(trimmedUrl)) {
      setUploadFeedback({
        type: 'error',
        text: 'Live URL must start with http:// or https://.',
      });
      return;
    }
    if (stagedFiles.length === 0 && !trimmedUrl) {
      setUploadFeedback({
        type: 'error',
        text: 'Select files to upload or enter a live website / portfolio URL.',
      });
      return;
    }

    const formData = new FormData();
    stagedFiles.forEach((sf) => formData.append('files', sf.file));
    formData.append('title', uploadTitle.trim());
    formData.append('clientName', uploadClient.trim());
    formData.append('category', uploadCategory);
    formData.append('projectUrl', trimmedUrl);
    formData.append('sessionDate', uploadDate);
    formData.append('caption', uploadCaption.trim());
    formData.append('published', String(uploadPublished));

    setUploading(true);
    setUploadProgress(0);
    setUploadFeedback(null);

    try {
      const uploadedItems = await new Promise<MediaItem[]>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/admin/media/upload');
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);

        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            setUploadProgress(Math.round((ev.loaded / ev.total) * 100));
          }
        };

        xhr.onload = () => {
          try {
            const parsed = JSON.parse(xhr.responseText) as {
              items?: MediaItem[];
              error?: string;
            };
            if (xhr.status >= 200 && xhr.status < 300 && parsed.items) {
              resolve(parsed.items);
            } else {
              reject(new Error(parsed.error || 'Upload failed.'));
            }
          } catch {
            reject(new Error('Unexpected server response during upload.'));
          }
        };

        xhr.onerror = () => reject(new Error('Network error during upload.'));
        xhr.send(formData);
      });

      setMedia((prev) => [...uploadedItems, ...prev]);
      stagedFiles.forEach((sf) => URL.revokeObjectURL(sf.previewUrl));
      setStagedFiles([]);
      setUploadTitle('');
      setUploadCaption('');
      setUploadClient('');
      setUploadProjectUrl('');
      setUploadProgress(100);
      setUploadFeedback({
        type: 'success',
        text: `Saved ${uploadedItems.length} ${
          uploadedItems.length === 1 ? 'item' : 'items'
        } to your studio library.`,
      });
      await onMediaUpdated();
    } catch (err) {
      setUploadFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Save failed.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleTogglePublished = async (item: MediaItem) => {
    if (!token) return;
    const res = await fetch(`/api/admin/media/${item.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ published: !item.published }),
    });
    if (res.ok) {
      const json = (await res.json()) as { item: MediaItem };
      setMedia((prev) => prev.map((m) => (m.id === item.id ? json.item : m)));
      await onMediaUpdated();
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingItem) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/admin/media/${editingItem.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editingItem.title,
          clientName: editingItem.clientName,
          category: editingItem.category,
          projectUrl: editingItem.projectUrl ?? '',
          sessionDate: editingItem.sessionDate,
          caption: editingItem.caption,
          published: editingItem.published,
          featured: editingItem.featured,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { item: MediaItem };
        setMedia((prev) => prev.map((m) => (m.id === editingItem.id ? json.item : m)));
        setEditingItem(null);
        await onMediaUpdated();
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteMedia = async (item: MediaItem) => {
    if (!token) return;
    const res = await fetch(`/api/admin/media/${item.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setMedia((prev) => prev.filter((m) => m.id !== item.id));
      await onMediaUpdated();
    }
  };

  const handleBookingStatusChange = async (id: string, status: BookingStatus) => {
    if (!token) return;
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setBookings((prev) => prev.filter((b) => b.id !== id));
    }
  };

  const handleAddBusyDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newBusyDate) return;
    const res = await fetch('/api/admin/busy-dates', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ date: newBusyDate }),
    });
    if (res.ok) {
      const json = (await res.json()) as { busyDates: string[] };
      setBusyDates(json.busyDates);
      setNewBusyDate('');
      await onMediaUpdated();
    }
  };

  const handleRemoveBusyDate = async (dateStr: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/busy-dates/${dateStr}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const json = (await res.json()) as { busyDates: string[] };
      setBusyDates(json.busyDates);
      await onMediaUpdated();
    }
  };

  const handleSelectTheme = async (preset: ThemePreset) => {
    if (!token) return;
    setSavingTheme(true);
    try {
      const res = await fetch('/api/admin/theme', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ themePreset: preset }),
      });
      if (res.ok) {
        onThemeChanged(preset);
      }
    } finally {
      setSavingTheme(false);
    }
  };

  const filteredMedia = useMemo(
    () => filterMediaItems(media, mediaFilter, mediaSearch, false),
    [media, mediaFilter, mediaSearch]
  );

  const stats = useMemo(() => {
    const photos = media.filter((m) => m.category === 'photo').length;
    const videos = media.filter((m) => m.category === 'video').length;
    const webAndDesign = media.filter((m) =>
      ['website', 'design', 'portfolio', 'banner', 'other'].includes(m.category)
    ).length;
    const publishedCount = media.filter((m) => m.published).length;
    const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
    return { photos, videos, webAndDesign, publishedCount, pendingBookings };
  }, [media, bookings]);

  // --- SIGN-IN / FIRST-RUN SETUP SCREEN ---
  if (!token) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-14">
        <div className="w-full rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
                {authStatus.loading
                  ? 'Checking Admin Access'
                  : authStatus.configured
                    ? 'Restricted Admin Dashboard'
                    : 'Set Up Admin Passcode'}
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                {authStatus.configured
                  ? 'Admins only. Sign in to add photos, videos, websites, designs, portfolios, and banners.'
                  : 'Create your private admin passcode to restrict dashboard access.'}
              </p>
            </div>
          </div>

          {!authStatus.loading && (
            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="studio-pass"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  {authStatus.configured ? 'Admin passcode' : 'Choose passcode (min 4 chars)'}
                </label>
                <input
                  id="studio-pass"
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter admin passcode"
                  autoComplete="current-password"
                  className="mt-1.5 h-11 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              {!authStatus.configured && (
                <div>
                  <label
                    htmlFor="studio-pass-confirm"
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Confirm passcode
                  </label>
                  <input
                    id="studio-pass-confirm"
                    type="password"
                    required
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Re-enter passcode"
                    autoComplete="new-password"
                    className="mt-1.5 h-11 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              )}

              {authError && (
                <p role="alert" className="text-sm font-medium text-[var(--status-err)]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-btn)] bg-[var(--accent)] px-4 text-sm font-bold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
              >
                {authSubmitting
                  ? 'Verifying...'
                  : authStatus.configured
                    ? 'Unlock Dashboard'
                    : 'Save Passcode & Open Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED STUDIO WORKSPACE ---
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Top Breadcrumb & Workspace Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            JT Studios / Restricted Admin Dashboard
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            Studio Content &amp; Booking Manager
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onGoToGallery}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <Eye className="h-4 w-4" />
            View Live Gallery
          </button>
          <button
            type="button"
            onClick={() => setToken(null)}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--status-err)] hover:text-[var(--status-err)]"
          >
            <LogOut className="h-4 w-4" />
            Lock Dashboard
          </button>
        </div>
      </div>

      {/* Studio Metrics Row */}
      <div className="grid grid-cols-2 gap-4 border-b border-[var(--border-subtle)] py-5 sm:grid-cols-5">
        <div>
          <p className="text-xs text-[var(--text-muted)]">Photos</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
            {stats.photos}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--text-muted)]">Videos</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
            {stats.videos}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--text-muted)]">Web, Designs &amp; Banners</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
            {stats.webAndDesign}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--text-muted)]">Live on Site</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--accent)] tabular-nums">
            {stats.publishedCount}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--text-muted)]">Pending Bookings</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
            {stats.pendingBookings}
          </p>
        </div>
      </div>

      {/* Workspace Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="mt-6 inline-flex flex-wrap gap-1.5 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'media'}
          onClick={() => setActiveTab('media')}
          className={`shrink-0 whitespace-nowrap rounded-[var(--radius-btn)] px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === 'media'
              ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          Upload &amp; Library ({media.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'bookings'}
          onClick={() => setActiveTab('bookings')}
          className={`shrink-0 whitespace-nowrap rounded-[var(--radius-btn)] px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === 'bookings'
              ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          Bookings &amp; Busy Dates ({bookings.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'appearance'}
          onClick={() => setActiveTab('appearance')}
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-btn)] px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === 'appearance'
              ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Palette className="h-4 w-4" />
          <span>Website UI Theme</span>
        </button>
      </div>

      {activeTab === 'media' ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Post-Editing & Project Upload Form */}
          <section className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Add Studio Work
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Add photos, videos, websites worked on, designs, portfolios, banners, or other
              deliverables.
            </p>

            <form onSubmit={handleUploadSubmit} className="mt-5 space-y-4">
              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  addFilesToStage(e.dataTransfer.files);
                }}
                className={`rounded-[var(--radius-card)] border border-dashed p-5 text-center transition-colors ${
                  isDragging
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                <UploadCloud className="mx-auto h-7 w-7 text-[var(--accent)]" />
                <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                  Drop photos, videos, banners, or screenshots
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  JPG, PNG, WebP, MP4, MOV, WebM · Optional when adding a live website URL
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
                  aria-label="Choose edited photo or video files"
                  onChange={(e) => {
                    addFilesToStage(e.target.files);
                    e.target.value = '';
                  }}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Select Files
                </button>
              </div>

              {/* Staged File Previews */}
              {stagedFiles.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--text-secondary)]">
                    Ready to upload ({stagedFiles.length})
                  </p>
                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {stagedFiles.map((sf) => (
                      <div
                        key={sf.id}
                        className="flex items-center justify-between gap-3 rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {sf.isVideo ? (
                            <video
                              src={sf.previewUrl}
                              muted
                              className="h-11 w-14 shrink-0 rounded bg-black object-cover"
                            />
                          ) : (
                            <img
                              src={sf.previewUrl}
                              alt={sf.file.name}
                              className="h-11 w-14 shrink-0 rounded object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                              {sf.file.name}
                            </p>
                            <p className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                              {sf.isVideo ? 'Video' : 'Photo'} · {formatBytes(sf.file.size)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeStagedFile(sf.id)}
                          aria-label={`Remove ${sf.file.name}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--status-err)]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="up-title"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Session / Project Title
                </label>
                <input
                  id="up-title"
                  type="text"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g. Studio Session Portrait"
                  className="mt-1.5 h-10 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="up-category"
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Work Category
                  </label>
                  <select
                    id="up-category"
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value as MediaCategory)}
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    <option value="photo">Photos</option>
                    <option value="video">Videos</option>
                    <option value="website">Websites Worked On</option>
                    <option value="design">Designs &amp; Logos</option>
                    <option value="portfolio">Client Portfolios</option>
                    <option value="banner">Banners &amp; Flyers</option>
                    <option value="other">Other Work</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="up-client"
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Client / Brand Name
                  </label>
                  <input
                    id="up-client"
                    type="text"
                    value={uploadClient}
                    onChange={(e) => setUploadClient(e.target.value)}
                    placeholder="e.g. Amina K. or Kamer Store"
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="up-url"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Live Website / Portfolio URL{' '}
                  <span className="font-normal text-[var(--text-muted)]">
                    (for websites, portfolios, or project links)
                  </span>
                </label>
                <input
                  id="up-url"
                  type="url"
                  value={uploadProjectUrl}
                  onChange={(e) => setUploadProjectUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="mt-1.5 h-10 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="up-date"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Completion / Session Date
                </label>
                <input
                  id="up-date"
                  type="date"
                  value={uploadDate}
                  onChange={(e) => setUploadDate(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="up-caption"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Caption / Notes (optional)
                </label>
                <textarea
                  id="up-caption"
                  rows={2}
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                  placeholder="Shot on 85mm f/1.4, or built custom e-commerce site..."
                  className="mt-1.5 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={uploadPublished}
                  onChange={(e) => setUploadPublished(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                <span>Publish immediately to public gallery</span>
              </label>

              {uploading && (
                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                    <span>Uploading edited files...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                    <div
                      className="h-full bg-[var(--accent)] transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {uploadFeedback && (
                <div
                  role="status"
                  className={`flex items-center gap-2 rounded-[var(--radius-btn)] border px-3 py-2.5 text-xs ${
                    uploadFeedback.type === 'success'
                      ? 'border-[var(--status-ok)] bg-[var(--bg-elevated)] text-[var(--status-ok)]'
                      : 'border-[var(--status-err)] bg-[var(--bg-elevated)] text-[var(--status-err)]'
                  }`}
                >
                  {uploadFeedback.type === 'success' && (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  )}
                  <span>{uploadFeedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading}
                className="inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-btn)] bg-[var(--accent)] px-4 text-sm font-bold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
              >
                {uploading ? 'Saving...' : 'Upload & Save to Studio'}
              </button>
            </form>
          </section>

          {/* Media Library Manager */}
          <section className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Studio Media Library
              </h2>

              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="search"
                  value={mediaSearch}
                  onChange={(e) => setMediaSearch(e.target.value)}
                  placeholder="Search media..."
                  aria-label="Search studio media"
                  className="h-9 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'All'],
                  ['photo', 'Photos'],
                  ['video', 'Videos'],
                  ['website', 'Websites'],
                  ['design', 'Designs'],
                  ['portfolio', 'Portfolios'],
                  ['banner', 'Banners'],
                  ['other', 'Other'],
                ] as const
              ).map(([cat, label]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setMediaFilter(cat)}
                  className={`rounded-[var(--radius-btn)] px-3 py-1.5 text-xs font-medium transition-colors ${
                    mediaFilter === cat
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {loadingData ? (
              <div className="mt-6 space-y-3">
                {[0, 1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-20 animate-pulse rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  />
                ))}
              </div>
            ) : filteredMedia.length === 0 ? (
              <div className="mt-6 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-10 text-center">
                <p className="text-sm text-[var(--text-secondary)]">
                  No studio items found for this filter.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3" data-testid="admin-media-list">
                {filteredMedia.map((item) => {
                  const safeUrl = sanitizeHttpUrl(item.projectUrl);
                  const domain = extractDomainLabel(safeUrl);
                  const categoryLabel = MEDIA_CATEGORY_LABELS[item.category] ?? item.category;
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="relative flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                          {item.kind === 'video' ? (
                            <video
                              src={item.url}
                              poster={item.posterUrl}
                              muted
                              preload="metadata"
                              className="h-full w-full object-cover"
                            />
                          ) : item.kind === 'link' ? (
                            <Globe className="h-6 w-6 text-[var(--accent)]" />
                          ) : (
                            <img
                              src={item.url}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            {item.kind === 'video' ? (
                              <Film className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                            ) : item.kind === 'link' ? (
                              <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                            ) : (
                              <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                            )}
                            <h3 className="truncate text-sm font-semibold text-[var(--text-primary)]">
                              {item.title}
                            </h3>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                            {item.clientName} · {categoryLabel} ·{' '}
                            <span className="font-mono tabular-nums">{item.sessionDate}</span>
                            {item.fileSizeBytes ? ` · ${formatBytes(item.fileSizeBytes)}` : ''}
                            {domain ? ` · ${domain}` : ''}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-3">
                            <p
                              className={`text-xs font-medium ${
                                item.published ? 'text-[var(--status-ok)]' : 'text-[var(--text-muted)]'
                              }`}
                            >
                              {item.published ? 'Published on site' : 'Hidden draft'}
                            </p>
                            {safeUrl && (
                              <a
                                href={safeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                              >
                                <span>Open Link</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTogglePublished(item)}
                          aria-label={
                            item.published ? `Hide ${item.title}` : `Publish ${item.title}`
                          }
                          title={item.published ? 'Hide from public site' : 'Publish to public site'}
                          className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          {item.published ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              <span>Hide</span>
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              <span>Publish</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingItem({ ...item })}
                          aria-label={`Edit ${item.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteMedia(item)}
                          aria-label={`Delete ${item.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--status-err)] hover:text-[var(--status-err)]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : activeTab === 'bookings' ? (
        /* Bookings & Busy Dates Tab */
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <section className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-8">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Client Session Requests
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Bookings submitted via the booking form appear here automatically.
            </p>

            {bookings.length === 0 ? (
              <div className="mt-6 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-10 text-center">
                <p className="text-sm text-[var(--text-secondary)]">
                  No booking requests yet. Requests sent from the Packages &amp; Booking page will
                  appear here.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {bookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="flex flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                          {bk.name}
                        </h3>
                        <span className="font-mono text-xs font-medium text-[var(--accent)] tabular-nums">
                          {bk.date}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {bk.serviceLabel}
                        {bk.packageName ? ` · ${bk.packageName}` : ''}
                        {bk.venue || bk.locationPlace
                          ? ` · ${bk.venue || bk.locationPlace}`
                          : ''}
                      </p>
                      {bk.estimatedTotal > 0 && (
                        <p className="font-mono text-xs text-[var(--text-primary)] tabular-nums">
                          Total: {formatFCFA(bk.estimatedTotal, 'en')}
                          {bk.depositAmount > 0
                            ? ` · Deposit: ${formatFCFA(bk.depositAmount, 'en')}`
                            : ''}
                        </p>
                      )}
                      {bk.details && (
                        <p className="text-xs text-[var(--text-muted)]">{bk.details}</p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <select
                        aria-label={`Status for ${bk.name}`}
                        value={bk.status}
                        onChange={(e) =>
                          handleBookingStatusChange(bk.id, e.target.value as BookingStatus)
                        }
                        className="h-9 rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shooting">Shooting</option>
                        <option value="editing">Editing</option>
                        <option value="delivered">Delivered</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleDeleteBooking(bk.id)}
                        aria-label={`Delete booking for ${bk.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--status-err)] hover:text-[var(--status-err)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Busy Dates Manager */}
          <section className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-4">
            <div className="flex items-center gap-2">
              <CalendarX2 className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Booked Dates
              </h2>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Block dates when the studio is unavailable. Clients cannot submit bookings on blocked
              dates.
            </p>

            <form onSubmit={handleAddBusyDate} className="mt-4 flex gap-2">
              <input
                type="date"
                required
                min={getTodayIsoDate()}
                value={newBusyDate}
                onChange={(e) => setNewBusyDate(e.target.value)}
                aria-label="Select date to block"
                className="h-10 flex-1 rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-10 shrink-0 items-center rounded-[var(--radius-btn)] bg-[var(--accent)] px-3.5 text-xs font-bold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
              >
                Block Date
              </button>
            </form>

            <div className="mt-5 space-y-2">
              {busyDates.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No blocked dates currently set.</p>
              ) : (
                busyDates.map((d) => (
                  <div
                    key={d}
                    className="flex items-center justify-between rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
                  >
                    <span className="font-mono text-xs text-[var(--text-primary)] tabular-nums">
                      {d}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveBusyDate(d)}
                      aria-label={`Unblock date ${d}`}
                      className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--status-err)]"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      ) : (
        /* Website UI Theme Switcher */
        <section className="mt-8 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Choose Active Website UI Theme
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Switch the public website design anytime. Visitors immediately see your selected
              theme.
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {THEME_OPTIONS.map((opt) => {
              const active = themePreset === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={savingTheme}
                  onClick={() => handleSelectTheme(opt.id)}
                  className={`flex flex-col justify-between rounded-[var(--radius-card)] border p-5 text-left transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {opt.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="h-5 w-5 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      {active && (
                        <span className="font-mono text-xs font-semibold uppercase text-[var(--accent)]">
                          Active
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-[var(--text-primary)]">
                      {opt.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {opt.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Edit Media Details Modal */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${editingItem.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingItem(null);
          }}
        >
          <div className="w-full max-w-md rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Edit Item Details
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                aria-label="Close edit dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-btn)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="ed-title"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Title
                </label>
                <input
                  id="ed-title"
                  type="text"
                  required
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  className="mt-1 h-10 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ed-client"
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Client
                  </label>
                  <input
                    id="ed-client"
                    type="text"
                    value={editingItem.clientName}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, clientName: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ed-cat"
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Category
                  </label>
                  <select
                    id="ed-cat"
                    value={editingItem.category}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        category: e.target.value as MediaCategory,
                      })
                    }
                    className="mt-1 h-10 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    <option value="photo">Photos</option>
                    <option value="video">Videos</option>
                    <option value="website">Websites Worked On</option>
                    <option value="design">Designs &amp; Logos</option>
                    <option value="portfolio">Client Portfolios</option>
                    <option value="banner">Banners &amp; Flyers</option>
                    <option value="other">Other Work</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ed-url"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Live Website / Portfolio URL (optional)
                </label>
                <input
                  id="ed-url"
                  type="url"
                  value={editingItem.projectUrl ?? ''}
                  onChange={(e) => setEditingItem({ ...editingItem, projectUrl: e.target.value })}
                  placeholder="https://example.com"
                  className="mt-1 h-10 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ed-date"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Session / Completion Date
                </label>
                <input
                  id="ed-date"
                  type="date"
                  value={editingItem.sessionDate}
                  onChange={(e) => setEditingItem({ ...editingItem, sessionDate: e.target.value })}
                  className="mt-1 h-10 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ed-cap"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Caption
                </label>
                <textarea
                  id="ed-cap"
                  rows={2}
                  value={editingItem.caption}
                  onChange={(e) => setEditingItem({ ...editingItem, caption: e.target.value })}
                  className="mt-1 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={editingItem.published}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, published: e.target.checked })
                  }
                  className="accent-[var(--accent)]"
                />
                <span>Published on public gallery</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="h-10 rounded-[var(--radius-btn)] border border-[var(--border-subtle)] px-4 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="h-10 rounded-[var(--radius-btn)] bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
