import { useState } from 'react';
import {
  Camera,
  Check,
  Clock,
  Eye,
  Film,
  Globe,
  Layers,
  Mail,
  MapPin,
  MessageSquare,
  PenTool,
  X,
} from 'lucide-react';
import type { Language, ThemePreset } from '../types/studio';
import {
  ALL_STUDIO_SERVICES,
  CUSTOM_SERVICES,
  STUDIO_FLYERS,
  WHATSAPP_NUMBER,
} from '../utils/studioLogic';
import { t } from '../utils/i18n';

interface HomePageProps {
  lang: Language;
  themePreset: ThemePreset;
  onGoToBooking: () => void;
  onGoToAbout: () => void;
}

export function HomePage({ lang, themePreset, onGoToBooking, onGoToAbout }: HomePageProps) {
  const [contactName, setContactName] = useState('');
  const [contactService, setContactService] = useState('Photo Shoots & Editing');
  const [contactMsg, setContactMsg] = useState('');
  const [contactReadyUrl, setContactReadyUrl] = useState<string | null>(null);
  const [servicesFlyerOpen, setServicesFlyerOpen] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactMsg.trim()) return;
    const prefix =
      lang === 'fr'
        ? `Bonjour JT Studios, je m'appelle ${contactName.trim()}.\nJe suis intéressé(e) par : ${contactService}.\n\n`
        : `Hello JT Studios, my name is ${contactName.trim()}.\nI am interested in: ${contactService}.\n\n`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      prefix + contactMsg.trim()
    )}`;
    setContactReadyUrl(url);
  };

  const services = [
    { icon: Camera, title: t(lang, 'svcPhotoTitle'), desc: t(lang, 'svcPhotoDesc'), owner: 'Jack' },
    { icon: Film, title: t(lang, 'svcVideoTitle'), desc: t(lang, 'svcVideoDesc'), owner: 'Jack' },
    { icon: PenTool, title: t(lang, 'svcLogoTitle'), desc: t(lang, 'svcLogoDesc'), owner: 'Ghost' },
    { icon: Layers, title: t(lang, 'svcFlyerTitle'), desc: t(lang, 'svcFlyerDesc'), owner: 'Ghost' },
    { icon: Globe, title: t(lang, 'svcWebTitle'), desc: t(lang, 'svcWebDesc'), owner: 'Ghost' },
  ];

  const faqs = [
    { q: t(lang, 'faq1Q'), a: t(lang, 'faq1A') },
    { q: t(lang, 'faq2Q'), a: t(lang, 'faq2A') },
    { q: t(lang, 'faq3Q'), a: t(lang, 'faq3A') },
    { q: t(lang, 'faq4Q'), a: t(lang, 'faq4A') },
    { q: t(lang, 'faq5Q'), a: t(lang, 'faq5A') },
  ];

  const isCenteredLayout = themePreset === 'minimal-white';

  return (
    <div id="top">
      {/* Editorial Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 lg:pb-16 lg:pt-16">
        {isCenteredLayout ? (
          <div className="mx-auto max-w-4xl text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              {t(lang, 'heroKicker')}
            </p>
            <h1
              className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[56px]"
              style={{ textWrap: 'balance' }}
            >
              {t(lang, 'heroTitle')}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {t(lang, 'heroLead')}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={onGoToBooking}
                className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-[var(--radius-btn)] bg-[var(--accent)] px-6 text-sm font-bold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                {t(lang, 'heroPrimaryCta')}
              </button>
              <button
                type="button"
                onClick={onGoToAbout}
                className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-[var(--radius-btn)] border border-[var(--border-strong)] bg-transparent px-6 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {t(lang, 'heroSecondaryCta')}
              </button>
            </div>

            <div className="mt-10 grid gap-5 text-left sm:grid-cols-2">
              <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {t(lang, 'jackName')}
                  </h2>
                  <span className="font-mono text-xs font-medium text-[var(--accent)]">
                    Photo &amp; Video
                  </span>
                </div>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{t(lang, 'jackRole')}</p>
              </div>

              <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {t(lang, 'ghostName')}
                  </h2>
                  <span className="font-mono text-xs font-medium text-[var(--accent)]">
                    Web &amp; Design
                  </span>
                </div>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{t(lang, 'ghostRole')}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-between gap-7 lg:col-span-7">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
                  {t(lang, 'heroKicker')}
                </p>
                <h1
                  className="mt-3 font-display text-4xl font-bold leading-[1.06] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[56px]"
                  style={{ textWrap: 'balance' }}
                >
                  {t(lang, 'heroTitle')}
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                  {t(lang, 'heroLead')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onGoToBooking}
                  className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-[var(--radius-btn)] bg-[var(--accent)] px-6 text-sm font-bold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  {t(lang, 'heroPrimaryCta')}
                </button>
                <button
                  type="button"
                  onClick={onGoToAbout}
                  className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-[var(--radius-btn)] border border-[var(--border-strong)] bg-[var(--accent-blue-soft)] px-6 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {t(lang, 'heroSecondaryCta')}
                </button>
              </div>
            </div>

            {/* Sapphire Blue, Gold & Charcoal Specialist Card */}
            <div className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[0_18px_48px_-24px_rgba(37,99,235,0.45)] sm:p-8">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    STUDIO TEAM OVERVIEW
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                    Two Specialists. One Studio.
                  </h2>
                </div>

                <div className="my-6 space-y-5 border-y border-[var(--border-subtle)] py-6">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                        {t(lang, 'jackName')}
                      </h3>
                      <span className="font-mono text-xs font-medium text-[var(--accent)]">
                        Photo &amp; Video
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{t(lang, 'jackRole')}</p>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                        {t(lang, 'ghostName')}
                      </h3>
                      <span className="font-mono text-xs font-medium text-[var(--accent-blue)]">
                        Web &amp; Design
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      {t(lang, 'ghostRole')}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onGoToAbout}
                  className="inline-flex items-center justify-between text-sm font-semibold text-[var(--accent)] hover:underline"
                >
                  <span>See full breakdown on the About page</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Hairline-divided 4-column studio strip */}
        <div className="mt-12 grid grid-cols-2 border-y border-[var(--border-subtle)] py-6 md:grid-cols-4 md:divide-x md:divide-[var(--border-subtle)]">
          <div className="pr-4 md:px-6 md:first:pl-0">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              {t(lang, 'stripPhotoLabel')}
            </p>
            <p className="mt-1.5 font-display text-base font-bold text-[var(--text-primary)]">
              {t(lang, 'stripPhotoValue')}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">Lead · Jack</p>
          </div>
          <div className="pl-4 md:px-6">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              {t(lang, 'stripVideoLabel')}
            </p>
            <p className="mt-1.5 font-display text-base font-bold text-[var(--text-primary)]">
              {t(lang, 'stripVideoValue')}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">Lead · Jack</p>
          </div>
          <div className="mt-4 pr-4 md:mt-0 md:px-6">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              {t(lang, 'stripDesignLabel')}
            </p>
            <p className="mt-1.5 font-display text-base font-bold text-[var(--text-primary)]">
              {t(lang, 'stripDesignValue')}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">Lead · Ghost</p>
          </div>
          <div className="mt-4 pl-4 md:mt-0 md:px-6 md:last:pr-0">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              {t(lang, 'stripWebLabel')}
            </p>
            <p className="mt-1.5 font-display text-base font-bold text-[var(--text-primary)]">
              {t(lang, 'stripWebValue')}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">Lead · Ghost</p>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            {t(lang, 'servicesTitle')}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
            {t(lang, 'servicesIntro')}
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {services.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.title}
                className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              >
                <div>
                  <Icon className="h-5 w-5 text-[var(--accent)]" />
                  <h3 className="mt-4 font-display text-base font-bold text-[var(--text-primary)]">
                    {svc.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {svc.desc}
                  </p>
                </div>
                <p className="mt-4 border-t border-[var(--border-subtle)] pt-3 font-mono text-xs text-[var(--text-muted)]">
                  Lead · {svc.owner}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Complete Studio Services Directory + Services Flyer */}
      <section id="all-services" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              Capture · Create · Edit · Inspire
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {t(lang, 'allServicesTitle')}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
              {t(lang, 'allServicesIntro')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setServicesFlyerOpen(true)}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[var(--radius-btn)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <Eye className="h-4 w-4 text-[var(--accent)]" />
            View Services Flyer
          </button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Photography & Videography Columns + Editing & Specialty */}
          <div className="space-y-6 lg:col-span-8">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="flex items-center gap-2.5">
                  <Camera className="h-5 w-5 text-[var(--accent)]" />
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    Photography Services
                  </h3>
                </div>
                <ul className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-sm text-[var(--text-secondary)]">
                  {ALL_STUDIO_SERVICES.photography.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="flex items-center gap-2.5">
                  <Film className="h-5 w-5 text-[var(--accent)]" />
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    Videography Services
                  </h3>
                </div>
                <ul className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-sm text-[var(--text-secondary)]">
                  {ALL_STUDIO_SERVICES.videography.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Editing Services
              </h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {ALL_STUDIO_SERVICES.editing.map((ed) => (
                  <div
                    key={ed.title}
                    className="rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4"
                  >
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{ed.title}</p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{ed.detail}</p>
                  </div>
                ))}
              </div>

              <h3 className="mt-6 font-display text-base font-bold text-[var(--text-primary)]">
                Aerial, Print, Design &amp; Content Creation
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ALL_STUDIO_SERVICES.specialty.map((sp) => (
                  <div
                    key={sp.title}
                    className="rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
                  >
                    <p className="text-xs font-bold text-[var(--accent)]">{sp.title}</p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{sp.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Official Services Flyer Card */}
          <div className="lg:col-span-4">
            <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <button
                type="button"
                onClick={() => setServicesFlyerOpen(true)}
                className="group relative aspect-[4/5] w-full overflow-hidden bg-[var(--bg-elevated)] text-left"
                aria-label="Open full-size JT Studio Services Flyer"
              >
                <img
                  src={STUDIO_FLYERS.services.url}
                  alt={STUDIO_FLYERS.services.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>
              <div className="space-y-3 p-5">
                <div>
                  <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Official Services Flyer
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Tap to zoom in and view the complete JT Studio services flyer, studio address in
                    Petit Génie Damas, and WhatsApp lines.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setServicesFlyerOpen(true)}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-btn)] bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Full Flyer
                  </button>
                  <button
                    type="button"
                    onClick={onGoToBooking}
                    className="inline-flex h-10 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--border-strong)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {t(lang, 'faqTitle')}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Clear timelines, deposits, and creative workflow before we start shooting or designing.
            </p>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="group rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] open:border-[var(--accent)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                  <span>{item.q}</span>
                  <span className="font-mono text-lg text-[var(--accent)] group-open:hidden">+</span>
                  <span className="hidden font-mono text-lg text-[var(--accent)] group-open:inline">
                    −
                  </span>
                </summary>
                <p className="px-5 pb-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:pb-16">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              {t(lang, 'contactTitle')}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{t(lang, 'contactIntro')}</p>

            <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="c-name"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  {t(lang, 'contactName')}
                </label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Marie N."
                  className="mt-1.5 h-11 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="c-service"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  {t(lang, 'contactNeed')}
                </label>
                <select
                  id="c-service"
                  value={contactService}
                  onChange={(e) => setContactService(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                >
                  <option value="Photo Shoots & Editing">Photo Shoots &amp; Editing</option>
                  <option value="Event / Birthday Coverage">Event / Birthday Coverage</option>
                  <option value="Marriage / Wedding Coverage">Marriage / Wedding Coverage</option>
                  {CUSTOM_SERVICES.map((svc) => (
                    <option key={svc} value={svc}>
                      {svc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="c-msg"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  {t(lang, 'contactMessage')}
                </label>
                <textarea
                  id="c-msg"
                  rows={4}
                  required
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder={t(lang, 'contactMessagePlaceholder')}
                  className="mt-1.5 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded-[var(--radius-btn)] bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  {t(lang, 'contactSend')}
                </button>
                {contactReadyUrl && (
                  <a
                    href={contactReadyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-btn)] border border-[var(--status-ok)] bg-[var(--bg-elevated)] px-4 text-sm font-semibold text-[var(--status-ok)]"
                  >
                    <MessageSquare className="h-4 w-4" />
                    Open WhatsApp Message
                  </a>
                )}
              </div>
            </form>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-start gap-3.5">
                <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    WhatsApp &amp; Calls
                  </p>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block font-mono text-sm font-medium text-[var(--accent)] hover:underline tabular-nums"
                  >
                    +237 650 241 568
                  </a>
                  <p className="mt-1 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                    WhatsApp / Calls: 652 913 854 · 651 947 176 · 687 570 495
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-start gap-3.5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Email</p>
                  <a
                    href="mailto:gemohjacquino639@gmail.com"
                    className="mt-1 block break-all text-sm font-medium text-[var(--accent)] hover:underline"
                  >
                    gemohjacquino639@gmail.com
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Location</p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {t(lang, 'contactLocation')}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-start gap-3.5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Working Hours</p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {t(lang, 'contactHours')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {servicesFlyerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="JT Studio All Services Flyer"
          onClick={() => setServicesFlyerOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-2xl overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-page)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setServicesFlyerOpen(false)}
              aria-label="Close services flyer preview"
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-btn)] bg-black/75 text-white hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={STUDIO_FLYERS.services.url}
              alt={STUDIO_FLYERS.services.title}
              className="max-h-[85vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
