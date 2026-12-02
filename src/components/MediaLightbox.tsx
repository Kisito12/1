import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Globe, X } from 'lucide-react';
import type { MediaItem } from '../types/studio';
import {
  extractDomainLabel,
  MEDIA_CATEGORY_LABELS,
  sanitizeHttpUrl,
} from '../utils/studioLogic';

interface MediaLightboxProps {
  items: MediaItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelect: (index: number) => void;
}

export function MediaLightbox({ items, activeIndex, onClose, onSelect }: MediaLightboxProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onSelect((activeIndex - 1 + items.length) % items.length);
      if (e.key === 'ArrowRight') onSelect((activeIndex + 1) % items.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, items.length, onClose, onSelect]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const item = items[activeIndex];
  const safeUrl = sanitizeHttpUrl(item.projectUrl);
  const domain = extractDomainLabel(safeUrl);
  const categoryLabel = MEDIA_CATEGORY_LABELS[item.category] ?? item.category;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close media viewer"
        className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
      >
        <X className="h-5 w-5" />
      </button>

      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => onSelect((activeIndex - 1 + items.length) % items.length)}
            aria-label="Previous media item"
            className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => onSelect((activeIndex + 1) % items.length)}
            aria-label="Next media item"
            className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col items-center gap-4 px-10">
        {item.kind === 'video' ? (
          <video
            key={item.url}
            src={item.url}
            poster={item.posterUrl}
            controls
            autoPlay
            playsInline
            className="max-h-[72vh] w-auto rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-black"
          />
        ) : item.kind === 'link' ? (
          <div className="flex w-full max-w-2xl flex-col items-center justify-center rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]">
              <Globe className="h-7 w-7" />
            </div>
            <p className="mt-4 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
              {categoryLabel}
            </p>
            {domain && <p className="mt-1 font-mono text-sm text-[var(--text-muted)]">{domain}</p>}
            {safeUrl && (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-[var(--radius-btn)] bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
              >
                <span>Open Live Project</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        ) : (
          <img
            src={item.url}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="max-h-[72vh] w-auto rounded-[var(--radius-card)] border border-[var(--border-subtle)] object-contain"
          />
        )}

        <div className="w-full max-w-2xl text-center">
          <h3 className="font-display text-lg font-semibold text-white">{item.title}</h3>
          <p className="mt-1 text-sm text-white/75">{item.caption}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-white/60 tabular-nums">
            <span>
              {item.clientName} · {categoryLabel.toUpperCase()} · {item.sessionDate}
            </span>
            {safeUrl && item.kind !== 'link' && (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-sans font-semibold text-amber-400 hover:underline"
              >
                <span>Open Live Link</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
