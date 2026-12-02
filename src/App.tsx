import { useCallback, useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { BookingView } from './components/BookingView';
import { DashboardView } from './components/DashboardView';
import { GalleryPage } from './components/GalleryPage';
import { HomePage } from './components/HomePage';
import { type ActiveRoute, Navbar } from './components/Navbar';
import type { Language, MediaItem, ThemePreset } from './types/studio';

function isAdminPath(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase();
  return path === '/admin' || hash === '#admin' || hash === '#/admin';
}

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>(() => (isAdminPath() ? 'admin' : 'home'));
  const [lang, setLang] = useState<Language>('en');
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [busyDates, setBusyDates] = useState<string[]>([]);
  const [themePreset, setThemePreset] = useState<ThemePreset>('royal-blue-gold');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themePreset);
  }, [themePreset]);

  const loadPublicStudio = useCallback(async () => {
    try {
      const res = await fetch('/api/public/studio');
      if (!res.ok) return;
      const json = (await res.json()) as {
        media?: MediaItem[];
        busyDates?: string[];
        themePreset?: ThemePreset;
      };
      setMedia(json.media ?? []);
      setBusyDates(json.busyDates ?? []);
      if (json.themePreset && json.themePreset !== 'warm-editorial') {
        setThemePreset(json.themePreset);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicStudio();
  }, [loadPublicStudio]);

  useEffect(() => {
    const syncFromUrl = () => {
      if (isAdminPath()) {
        setRoute('admin');
      } else {
        setRoute((prev) => (prev === 'admin' ? 'home' : prev));
      }
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  const handleNavigate = (targetRoute: ActiveRoute) => {
    if (targetRoute !== 'admin' && isAdminPath()) {
      window.history.replaceState(null, '', '/');
    }
    setRoute(targetRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isSidebarLayout = themePreset === 'midnight-silver';

  return (
    <div
      className={`min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] ${
        isSidebarLayout ? 'flex flex-col md:flex-row' : 'flex flex-col'
      }`}
    >
      <Navbar
        route={route}
        lang={lang}
        isSidebarLayout={isSidebarLayout}
        onNavigate={handleNavigate}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1">
          {route === 'home' && (
            <HomePage
              lang={lang}
              themePreset={themePreset}
              onGoToBooking={() => handleNavigate('booking')}
              onGoToAbout={() => handleNavigate('about')}
            />
          )}

          {route === 'about' && (
            <AboutPage
              lang={lang}
              onBackHome={() => handleNavigate('home')}
              onGoToBooking={() => handleNavigate('booking')}
              onGoToGallery={() => handleNavigate('gallery')}
            />
          )}

          {route === 'gallery' && (
            <GalleryPage
              media={media}
              loading={loading}
              lang={lang}
              onBackHome={() => handleNavigate('home')}
              onGoToBooking={() => handleNavigate('booking')}
            />
          )}

          {route === 'booking' && (
            <BookingView
              busyDates={busyDates}
              lang={lang}
              onBackHome={() => handleNavigate('home')}
            />
          )}

          {route === 'admin' && (
            <DashboardView
              themePreset={themePreset}
              onThemeChanged={(nextTheme) => setThemePreset(nextTheme)}
              onMediaUpdated={loadPublicStudio}
              onGoToGallery={() => handleNavigate('gallery')}
            />
          )}
        </main>

        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-page)] py-10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6">
            <div>
              <p className="font-display text-sm font-bold tracking-[0.12em] text-[var(--text-primary)]">
                JT<span className="text-[var(--accent)]">.</span>STUDIOS
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Photo · Video · Banners · Websites · Yaoundé
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--text-secondary)]">
              <a
                href="https://www.instagram.com/jt_studio639?gwpx=Ym5iejNkYjdhZ2V1&utm_source=qr"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--accent)]"
              >
                Instagram
              </a>
              <a
                href="https://www.facebook.com/share/1CfedQ93aM/?mibextid=wwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--accent)]"
              >
                Facebook
              </a>
              <a
                href="https://www.tiktok.com/@jt_studio639?_r=1&_t=ZS-9Bs7igQqqav"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--accent)]"
              >
                TikTok
              </a>

              <div className="inline-flex items-center rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`rounded-[var(--radius-btn)] px-2.5 py-1 text-xs font-semibold ${
                    lang === 'en'
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('fr')}
                  className={`rounded-[var(--radius-btn)] px-2.5 py-1 text-xs font-semibold ${
                    lang === 'fr'
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  FR
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
