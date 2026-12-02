import { Camera, Check, Code2 } from 'lucide-react';
import type { Language } from '../types/studio';
import { t } from '../utils/i18n';

interface AboutPageProps {
  lang: Language;
  onBackHome: () => void;
  onGoToBooking: () => void;
  onGoToGallery: () => void;
}

export function AboutPage({
  lang,
  onBackHome,
  onGoToBooking,
  onGoToGallery,
}: AboutPageProps) {
  const jackTasks =
    lang === 'fr'
      ? [
          'Séances photo en studio et en extérieur',
          'Retouche photo et traitement des couleurs',
          'Tournage vidéo d’événements et promos',
          'Montage vidéo, synchronisation audio et films',
        ]
      : [
          'Studio & outdoor photo shoots',
          'Photo editing & color retouching',
          'Video shooting for events & promos',
          'Video editing, sound sync & highlight films',
        ];

  const ghostTasks =
    lang === 'fr'
      ? [
          'Développement et mise en ligne de sites web',
          'Création de portfolios sur mesure pour clients',
          'Création de bannières, flyers et affiches',
          'Création de logos et identité visuelle',
        ]
      : [
          'Website development & deployment',
          'Building custom portfolios for clients',
          'Creating banners, event flyers & posters',
          'Logo design & visual brand identity',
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

      {/* Header */}
      <div className="mt-5 max-w-3xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          YAOUNDÉ · CREATIVE STUDIO
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
          {t(lang, 'aboutTitle')}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
          {t(lang, 'aboutIntro')}
        </p>
      </div>

      {/* Role Split: Jack vs Ghost */}
      <section className="mt-12">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {t(lang, 'aboutWhoTitle')}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{t(lang, 'aboutWhoSub')}</p>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {/* Jack Card */}
          <article className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
            <div>
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--bg-elevated)] font-display text-xl font-bold text-[var(--accent)]">
                  J
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                    {t(lang, 'jackName')}
                  </h3>
                  <p className="text-sm font-medium text-[var(--accent)]">{t(lang, 'jackRole')}</p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {t(lang, 'jackBio')}
              </p>

              <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <Camera className="h-4 w-4 text-[var(--accent)]" />
                  <span>Responsibilities</span>
                </p>
                <ul className="mt-3 space-y-2.5 text-sm text-[var(--text-primary)]">
                  {jackTasks.map((task) => (
                    <li key={task} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>

          {/* Ghost Card */}
          <article className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
            <div>
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--accent-blue-soft)] font-display text-xl font-bold text-[var(--accent-blue)]">
                  G
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                    {t(lang, 'ghostName')}
                  </h3>
                  <p className="text-sm font-medium text-[var(--accent-blue)]">
                    {t(lang, 'ghostRole')}
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {t(lang, 'ghostBio')}
              </p>

              <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <Code2 className="h-4 w-4 text-[var(--accent-blue)]" />
                  <span>Responsibilities</span>
                </p>
                <ul className="mt-3 space-y-2.5 text-sm text-[var(--text-primary)]">
                  {ghostTasks.map((task) => (
                    <li key={task} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Why One Studio Team */}
      <section className="mt-10 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {t(lang, 'aboutWhyTitle')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {t(lang, 'aboutWhyText')}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onGoToBooking}
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-[var(--radius-btn)] bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
            >
              {t(lang, 'navBookCta')}
            </button>
            <button
              type="button"
              onClick={onGoToGallery}
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--border-strong)] bg-transparent px-5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {t(lang, 'navGallery')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
