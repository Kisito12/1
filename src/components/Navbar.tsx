import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { Language } from '../types/studio';
import { t } from '../utils/i18n';

export type ActiveRoute = 'home' | 'about' | 'gallery' | 'booking' | 'admin';

interface NavbarProps {
  route: ActiveRoute;
  lang: Language;
  isSidebarLayout?: boolean;
  onNavigate: (route: ActiveRoute) => void;
}

export function Navbar({ route, lang, isSidebarLayout = false, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (targetRoute: ActiveRoute) => {
    setMobileOpen(false);
    onNavigate(targetRoute);
  };

  const navItems: Array<{ id: ActiveRoute; label: string }> = [
    { id: 'home', label: t(lang, 'navHome') },
    { id: 'about', label: t(lang, 'navAbout') },
    { id: 'gallery', label: t(lang, 'navGallery') },
    { id: 'booking', label: t(lang, 'navPackages') },
  ];

  if (isSidebarLayout) {
    return (
      <>
        {/* Desktop left rail */}
        <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:flex">
          <div>
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="shrink-0 whitespace-nowrap font-display text-lg font-extrabold tracking-[0.14em] text-[var(--text-primary)] transition-colors hover:text-[var(--accent)]"
            >
              JT<span className="text-[var(--accent)]">.</span>STUDIOS
            </button>

            <nav aria-label="Primary navigation" className="mt-10 flex flex-col gap-1.5">
              {navItems.map((item) => {
                const isActive = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavClick(item.id)}
                    className={`rounded-[var(--radius-btn)] border-l-2 px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {route === 'admin' ? (
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="inline-flex h-10 w-full items-center justify-center rounded-[var(--radius-btn)] border border-[var(--border-strong)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {t(lang, 'navBackPublic')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNavClick('booking')}
              className="inline-flex h-10 w-full items-center justify-center rounded-[var(--radius-btn)] border border-[var(--accent)] bg-transparent px-4 text-sm font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
            >
              {t(lang, 'navBookCta')}
            </button>
          )}
        </aside>

        {/* Mobile top header */}
        <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md md:hidden">
          <div className="flex h-16 items-center justify-between px-4">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="font-display text-lg font-extrabold tracking-[0.14em] text-[var(--text-primary)]"
            >
              JT<span className="text-[var(--accent)]">.</span>STUDIOS
            </button>
            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
          {mobileOpen && (
            <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-4">
              <div className="flex flex-col gap-2">
                {navItems.map((item) => {
                  const isActive = route === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => handleNavClick(item.id)}
                      className={`flex h-11 items-center rounded-[var(--radius-btn)] px-3 text-left text-sm font-medium ${
                        isActive
                          ? 'bg-[var(--bg-surface)] text-[var(--accent)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => handleNavClick('booking')}
                  className="mt-2 flex h-11 items-center justify-center rounded-[var(--radius-btn)] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)]"
                >
                  {t(lang, 'navBookCta')}
                </button>
              </div>
            </div>
          )}
        </header>
      </>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="shrink-0 whitespace-nowrap font-display text-lg font-extrabold tracking-[0.12em] text-[var(--text-primary)] transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          JT<span className="text-[var(--accent)]">.</span>STUDIOS
        </button>

        {/* Zone 2: 4 concise single-line public page links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => {
            const isActive = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-[var(--accent)] text-[var(--accent)] hover:text-[var(--accent)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="flex shrink-0 items-center gap-3">
          {route === 'admin' ? (
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="hidden shrink-0 whitespace-nowrap rounded-[var(--radius-btn)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] md:inline-flex"
            >
              {t(lang, 'navBackPublic')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNavClick('booking')}
              className="hidden shrink-0 whitespace-nowrap rounded-[var(--radius-btn)] bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] md:inline-flex"
            >
              {t(lang, 'navBookCta')}
            </button>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex h-11 items-center rounded-[var(--radius-btn)] px-3 text-left text-sm font-medium hover:bg-[var(--bg-surface)] ${
                    isActive
                      ? 'bg-[var(--bg-surface)] text-[var(--accent)] hover:text-[var(--accent)]'
                      : 'text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNavClick('booking')}
              className="mt-2 flex h-11 items-center justify-center rounded-[var(--radius-btn)] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)]"
            >
              {t(lang, 'navBookCta')}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
