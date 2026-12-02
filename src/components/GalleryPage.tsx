import { useMemo, useState } from 'react';
import { Calendar, ExternalLink, Globe, Image as ImageIcon, Play, Search } from 'lucide-react';
import type { Language, MediaCategory, MediaItem } from '../types/studio';
import {
  extractDomainLabel,
  filterMediaItems,
  MEDIA_CATEGORY_LABELS,
  sanitizeHttpUrl,
} from '../utils/studioLogic';
import { t } from '../utils/i18n';
import { MediaLightbox } from './MediaLightbox';

interface GalleryPageProps {
  media: MediaItem[];
  loading: boolean;
  lang: Language;
  onBackHome: () => void;
  onGoToBooking: () => void;
}

function MediaCard({ item, onOpen }: { item: MediaItem; onOpen: () => void }) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeUrl = sanitizeHttpUrl(item.projectUrl);
  const domain = extractDomainLabel(safeUrl);
  const categoryLabel = MEDIA_CATEGORY_LABELS[item.category] ?? item.category;

  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--accent)]">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${item.title}`}
        className="flex flex-1 flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-elevated)]">
          {item.kind === 'video' ? (
            <>
              <video
                src={item.posterUrl ? item.url : `${item.url}#t=0.1`}
                poster={item.posterUrl}
                muted
                playsInline
                preload="metadata"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                onMouseEnter={(e) => {
                  e.currentTarget.play().catch(() => {});
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.pause();
                  e.currentTarget.currentTime = 0;
                }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-[var(--radius-btn)] bg-black/80 px-2.5 py-1 font-mono text-xs text-white">
                <Play className="h-3.5 w-3.5 fill-current text-[var(--accent)]" />
                VIDEO
              </span>
            </>
          ) : item.kind === 'link' ? (
            <div className="flex h-full w-full flex-col justify-between bg-[var(--bg-surface)] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] uppercase text-[var(--accent)]">
                  <Globe className="h-3.5 w-3.5" />
                  {categoryLabel}
                </span>
                {domain && (
                  <span className="truncate font-mono text-xs text-[var(--text-muted)]">
                    {domain}
                  </span>
                )}
              </div>
              <div className="pb-1">
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.caption}
                </p>
              </div>
            </div>
          ) : !imgFailed ? (
            <>
              <img
                src={item.url}
                alt={item.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <span className="pointer-events-none absolute left-4 top-4 rounded-[var(--radius-btn)] bg-black/80 px-2.5 py-1 font-mono text-[11px] uppercase text-white">
                {categoryLabel}
              </span>
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[var(--bg-surface)] p-6 text-center">
              <ImageIcon className="h-8 w-8 text-[var(--accent)]" />
              <span className="text-sm font-medium text-[var(--text-secondary)]">{item.title}</span>
            </div>
          )}

          {item.kind !== 'link' && (
            <div className="absolute inset-x-0 bottom-0 p-4">
              <h3 className="font-display text-base font-semibold text-white">{item.title}</h3>
              <p className="mt-1 line-clamp-1 text-xs text-white/80">{item.caption}</p>
            </div>
          )}
        </div>
      </button>

      <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-4 py-3 text-xs text-[var(--text-secondary)]">
        <span className="truncate">
          {item.clientName} · {categoryLabel}
        </span>
        {safeUrl ? (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
          >
            <span>Visit</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        ) : (
          <span className="shrink-0 font-mono text-[var(--text-muted)] tabular-nums">
            {item.sessionDate}
          </span>
        )}
      </div>
    </article>
  );
}

export function GalleryPage({
  media,
  loading,
  lang,
  onBackHome,
  onGoToBooking,
}: GalleryPageProps) {
  const [filter, setFilter] = useState<MediaCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filteredMedia = useMemo(
    () => filterMediaItems(media, filter, search, true),
    [media, filter, search]
  );

  const categories: Array<{ id: MediaCategory | 'all'; label: string }> = [
    { id: 'all', label: t(lang, 'filterAll') },
    { id: 'photo', label: t(lang, 'filterPhoto') },
    { id: 'video', label: t(lang, 'filterVideo') },
    { id: 'website', label: t(lang, 'filterWebsite') },
    { id: 'design', label: t(lang, 'filterDesign') },
    { id: 'portfolio', label: t(lang, 'filterPortfolio') },
    { id: 'banner', label: t(lang, 'filterBanner') },
    { id: 'other', label: t(lang, 'filterOther') },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <button
        type="button"
        onClick={onBackHome}
        className="text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
      >
        {t(lang, 'bookingBack')}
      </button>

      <div className="mt-4 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            {t(lang, 'galleryTitle')}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
            {t(lang, 'galleryIntro')}
          </p>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(lang, 'searchPlaceholder')}
            aria-label={t(lang, 'searchPlaceholder')}
            className="h-10 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter Bar */}
      <div
        role="tablist"
        aria-label="Gallery categories"
        className="mt-6 flex flex-wrap items-center gap-1.5 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 sm:inline-flex"
      >
        {categories.map((cat) => {
          const active = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(cat.id)}
              className={`shrink-0 whitespace-nowrap rounded-[var(--radius-btn)] px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8" data-testid="studio-gallery">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((n) => (
              <div
                key={n}
                className="aspect-[4/3] animate-pulse rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              />
            ))}
          </div>
        ) : filteredMedia.length === 0 ? (
          <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center">
            <Calendar className="mx-auto h-9 w-9 text-[var(--accent)]" />
            <h2 className="mt-4 font-display text-lg font-semibold text-[var(--text-primary)]">
              {t(lang, 'emptyGalleryTitle')}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
              {t(lang, 'emptyGallerySub')}
            </p>
            <button
              type="button"
              onClick={onGoToBooking}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-[var(--radius-btn)] bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
            >
              {t(lang, 'emptyGalleryBtn')}
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMedia.map((item, idx) => (
              <MediaCard key={item.id} item={item} onOpen={() => setLightboxIdx(idx)} />
            ))}
          </div>
        )}
      </div>

      <MediaLightbox
        items={filteredMedia}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onSelect={setLightboxIdx}
      />
    </div>
  );
}
