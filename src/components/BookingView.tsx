import { useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, Clock, Eye, MapPin, MessageSquare, Phone, X } from 'lucide-react';
import type { BookingServiceKey, Language } from '../types/studio';
import {
  BIRTHDAY_FOCUS_OPTIONS,
  BROADCAST_EVENT_TYPES,
  CUSTOM_SERVICES,
  CUSTOM_SERVICE_SCOPES,
  MARRIAGE_CEREMONY_OPTIONS,
  PACKAGE_CATEGORIES,
  PHOTO_SHOOT_STYLES,
  type PackageTabKey,
  STUDIO_FLYERS,
  TIME_PRESETS,
  VIDEO_PRODUCTION_TYPES,
  WHATSAPP_NUMBER,
  WHY_CHOOSE_JT,
  buildWhatsAppBookingMessage,
  calculateBookingQuote,
  formatFCFA,
  getAvailableSettings,
  getTodayIsoDate,
  requiresStudioOrOutdoorSetting,
  validateBookingInput,
} from '../utils/studioLogic';
import { t } from '../utils/i18n';

interface BookingViewProps {
  busyDates: string[];
  lang: Language;
  onBackHome: () => void;
}

function getDefaultSelections(key: BookingServiceKey, planIdx = 0, customLabel = CUSTOM_SERVICES[0]): string[] {
  if (key === 'photo') return [PHOTO_SHOOT_STYLES[0]];
  if (key === 'event') return [PACKAGE_CATEGORIES.event.chips?.[0] ?? 'Baptism & child dedication'];
  if (key === 'birthday') return [BIRTHDAY_FOCUS_OPTIONS[0]];
  if (key === 'marriage') {
    return planIdx === 0
      ? [MARRIAGE_CEREMONY_OPTIONS.essential[0]]
      : [...MARRIAGE_CEREMONY_OPTIONS.full];
  }
  if (key === 'video') return [VIDEO_PRODUCTION_TYPES[0]];
  if (key === 'broadcast') return [BROADCAST_EVENT_TYPES[0]];
  const scopes = CUSTOM_SERVICE_SCOPES[customLabel];
  return scopes && scopes.length > 0 ? [scopes[0]] : [];
}

export function BookingView({ busyDates, lang, onBackHome }: BookingViewProps) {
  const [activeTab, setActiveTab] = useState<PackageTabKey>('photo');
  const [serviceKey, setServiceKey] = useState<BookingServiceKey>('photo');
  const [customServiceLabel, setCustomServiceLabel] = useState<string>(CUSTOM_SERVICES[0]);
  const [planIndex, setPlanIndex] = useState<number>(0);
  const [selectedSubOptions, setSelectedSubOptions] = useState<string[]>(() =>
    getDefaultSelections('photo', 0)
  );
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [activeFlyer, setActiveFlyer] = useState<{ title: string; url: string } | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [locationPlace, setLocationPlace] = useState('In the studio');
  const [venue, setVenue] = useState('');
  const [date, setDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('10:00');
  const [details, setDetails] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedBooking, setSavedBooking] = useState<{
    id: string;
    whatsappUrl: string;
    summaryText: string;
  } | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const todayStr = getTodayIsoDate();
  const activeCategory = PACKAGE_CATEGORIES[activeTab];

  const isPackageService =
    serviceKey === 'photo' ||
    serviceKey === 'event' ||
    serviceKey === 'birthday' ||
    serviceKey === 'marriage';
  const currentPkgCat = isPackageService ? PACKAGE_CATEGORIES[serviceKey] : null;
  const currentPlan = currentPkgCat
    ? currentPkgCat.plans[Math.min(planIndex, currentPkgCat.plans.length - 1)]
    : null;

  const needsSetting = requiresStudioOrOutdoorSetting(serviceKey);
  const availableSettings = useMemo(
    () => getAvailableSettings(serviceKey, planIndex),
    [serviceKey, planIndex]
  );

  const effectiveSetting = needsSetting
    ? availableSettings.includes(locationPlace)
      ? locationPlace
      : availableSettings[0] ?? 'In the studio'
    : undefined;

  const isOutdoorChosen = Boolean(
    effectiveSetting && effectiveSetting.toLowerCase().includes('outdoor')
  );

  const quote = useMemo(
    () => calculateBookingQuote(serviceKey, planIndex, selectedExtras, effectiveSetting),
    [serviceKey, planIndex, selectedExtras, effectiveSetting]
  );

  const serviceLabel = useMemo(() => {
    if (currentPkgCat) return currentPkgCat.label;
    if (serviceKey === 'video') return 'Video shooting & production';
    if (serviceKey === 'broadcast') return 'Live streaming / Broadcasting';
    return customServiceLabel;
  }, [currentPkgCat, serviceKey, customServiceLabel]);

  const livePayload = useMemo(
    () => ({
      name: name.trim() || 'Client',
      phone: phone.trim() || undefined,
      serviceLabel,
      packageName: currentPlan?.name,
      selectedItems: selectedSubOptions,
      eventType: serviceKey === 'event' ? selectedSubOptions[0] : undefined,
      locationPlace: effectiveSetting,
      venue:
        isOutdoorChosen ||
        serviceKey === 'event' ||
        serviceKey === 'birthday' ||
        serviceKey === 'marriage'
          ? venue.trim() || undefined
          : undefined,
      date: date || 'YYYY-MM-DD',
      preferredTime,
      details: details.trim() || undefined,
    }),
    [
      name,
      phone,
      serviceLabel,
      currentPlan,
      selectedSubOptions,
      serviceKey,
      effectiveSetting,
      isOutdoorChosen,
      venue,
      date,
      preferredTime,
      details,
    ]
  );

  const liveWhatsAppPreview = useMemo(
    () => buildWhatsAppBookingMessage(livePayload, quote, lang),
    [livePayload, quote, lang]
  );

  const syncSettingFor = (nextKey: BookingServiceKey, nextPlanIdx: number) => {
    const nextSettings = getAvailableSettings(nextKey, nextPlanIdx);
    if (nextSettings.length > 0 && !nextSettings.includes(locationPlace)) {
      setLocationPlace(nextSettings[0]);
    }
  };

  const handleSelectServiceCategory = (val: string) => {
    setErrorMsg(null);
    setSavedBooking(null);
    if (val === 'photo' || val === 'event' || val === 'birthday' || val === 'marriage') {
      setActiveTab(val);
      setServiceKey(val);
      setPlanIndex(0);
      setSelectedExtras([]);
      setSelectedSubOptions(getDefaultSelections(val, 0));
      syncSettingFor(val, 0);
    } else if (val === 'video' || val === 'broadcast') {
      setServiceKey(val);
      setPlanIndex(0);
      setSelectedExtras([]);
      setSelectedSubOptions(getDefaultSelections(val, 0));
      syncSettingFor(val, 0);
    } else {
      setServiceKey('other');
      setCustomServiceLabel(val);
      setPlanIndex(0);
      setSelectedExtras([]);
      setSelectedSubOptions(getDefaultSelections('other', 0, val));
    }
  };

  const handleSelectPlanTier = (catKey: PackageTabKey, idx: number, shouldScroll = false) => {
    setActiveTab(catKey);
    if (serviceKey !== catKey) {
      setSelectedExtras([]);
      setSelectedSubOptions(getDefaultSelections(catKey, idx));
    } else if (catKey === 'marriage') {
      setSelectedSubOptions(getDefaultSelections('marriage', idx));
    }
    setServiceKey(catKey);
    setPlanIndex(idx);
    syncSettingFor(catKey, idx);
    if (shouldScroll) {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const toggleSubOption = (option: string, singleSelect = false) => {
    if (singleSelect) {
      setSelectedSubOptions([option]);
      return;
    }
    setSelectedSubOptions((prev) => {
      if (prev.includes(option)) {
        return prev.length > 1 ? prev.filter((item) => item !== option) : prev;
      }
      return [...prev, option];
    });
  };

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedBooking(null);

    const validation = validateBookingInput(
      {
        name,
        phone,
        requirePhone: true,
        date,
        preferredTime,
        requireTime: true,
      },
      busyDates,
      todayStr
    );
    if (!validation.valid) {
      setErrorMsg(validation.error ?? 'Please review your booking inputs.');
      return;
    }

    const finalPayload = {
      name: name.trim(),
      phone: phone.trim(),
      serviceKey,
      serviceLabel,
      packageName: currentPlan?.name,
      selectedItems: selectedSubOptions,
      eventType: serviceKey === 'event' ? selectedSubOptions.join(', ') : undefined,
      locationPlace: effectiveSetting,
      venue:
        isOutdoorChosen ||
        serviceKey === 'event' ||
        serviceKey === 'birthday' ||
        serviceKey === 'marriage'
          ? venue.trim() || 'To be confirmed'
          : undefined,
      extras: quote.selectedExtras.map((ex) =>
        ex.quotedSeparately ? `${ex.name} (Quoted separately)` : ex.name
      ),
      estimatedTotal: quote.estimatedTotal,
      isFromPrice: quote.isFromPrice,
      depositAmount: quote.depositAmount,
      date,
      preferredTime,
      details: details.trim() || undefined,
    };

    const waText = buildWhatsAppBookingMessage(finalPayload, quote, lang);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;

    // Open WhatsApp synchronously while user-gesture activation is intact
    const link = document.createElement('a');
    link.href = whatsappUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setSavedBooking({
      id: 'whatsapp-ready',
      whatsappUrl,
      summaryText: waText,
    });

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalPayload),
      });
      const json = (await res.json().catch(() => ({}))) as {
        booking?: { id: string };
        error?: string;
      };
      if (res.status === 400 && json.error) {
        setErrorMsg(json.error);
        return;
      }
      if (json.booking?.id) {
        setSavedBooking({
          id: json.booking.id,
          whatsappUrl,
          summaryText: waText,
        });
      }
    } catch {
      // Keep WhatsApp summary confirmation available even if backend is unreachable
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <button
        type="button"
        onClick={onBackHome}
        className="text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
      >
        {t(lang, 'bookingBack')}
      </button>

      <div className="mt-4 max-w-2xl">
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          {t(lang, 'bookingTitle')}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
          {t(lang, 'bookingIntro')}
        </p>
      </div>

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Package categories"
        className="mt-8 inline-flex flex-wrap gap-1.5 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5"
      >
        {(['photo', 'event', 'birthday', 'marriage'] as const).map((k) => {
          const active = activeTab === k;
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectPlanTier(k, 0)}
              className={`shrink-0 whitespace-nowrap rounded-[var(--radius-btn)] px-4 py-2 text-sm font-semibold transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {PACKAGE_CATEGORIES[k].label}
            </button>
          );
        })}
      </div>

      {/* Package Cards */}
      <p className="mt-5 max-w-2xl text-sm text-[var(--text-secondary)]">{activeCategory.intro}</p>

      {activeCategory.formats && activeCategory.formats.length > 0 && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {activeCategory.formats.map((fmt) => (
            <div
              key={fmt.title}
              className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {fmt.title}
                </h2>
                <span className="font-mono text-sm font-bold text-[var(--accent)] tabular-nums">
                  {fmt.priceLabel}
                </span>
              </div>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{fmt.desc}</p>
              {fmt.note && (
                <p className="mt-2 font-mono text-xs font-medium text-[var(--text-muted)]">
                  {fmt.note}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 grid gap-5 md:grid-cols-3">
        {activeCategory.plans.map((plan, idx) => (
          <article
            key={plan.id}
            className={`flex flex-col justify-between rounded-[var(--radius-card)] border bg-[var(--bg-surface)] p-6 ${
              plan.top ? 'border-[var(--accent)]' : 'border-[var(--border-subtle)]'
            }`}
          >
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">{plan.tag}</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                {plan.name}
              </h2>
              <p className="mt-1 font-mono text-2xl font-semibold text-[var(--accent)] tabular-nums">
                {formatFCFA(plan.price, lang)}
              </p>
              {plan.blurb && (
                <p className="mt-2 text-xs text-[var(--text-secondary)]">{plan.blurb}</p>
              )}

              <ul className="mt-5 space-y-2.5 border-t border-[var(--border-subtle)] pt-4 text-sm text-[var(--text-secondary)]">
                {plan.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleSelectPlanTier(activeTab, idx, true)}
              className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-btn)] bg-[var(--accent)] px-4 text-sm font-bold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              Choose {plan.name}
            </button>
          </article>
        ))}
      </div>

      {/* Comparison Matrix */}
      <div className="mt-8 overflow-x-auto rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <table className="w-full min-w-[540px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-subtle)]">
              <th className="px-5 py-3.5 text-xs font-semibold text-[var(--text-muted)]">
                Specification
              </th>
              {activeCategory.plans.map((pl) => (
                <th
                  key={pl.id}
                  className="px-5 py-3.5 font-display text-sm font-semibold text-[var(--accent)]"
                >
                  {pl.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {activeCategory.compare.map((row) => (
              <tr key={row[0]} className="border-t border-[var(--border-subtle)]">
                <th scope="row" className="px-5 py-3 font-medium text-[var(--text-secondary)]">
                  {row[0]}
                </th>
                <td className="px-5 py-3 font-mono text-xs text-[var(--text-primary)] tabular-nums">
                  {row[1]}
                </td>
                <td className="px-5 py-3 font-mono text-xs text-[var(--text-primary)] tabular-nums">
                  {row[2]}
                </td>
                <td className="px-5 py-3 font-mono text-xs text-[var(--text-primary)] tabular-nums">
                  {row[3]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Category Chips, Optional Additional Services, Payment Terms & Delivery Timeline */}
      {(activeCategory.chips?.length ||
        activeCategory.extras?.length ||
        activeCategory.notes.length > 0 ||
        activeCategory.flyerUrl) && (
        <div className="mt-6 grid gap-5 md:grid-cols-12">
          {activeCategory.extras && activeCategory.extras.length > 0 && (
            <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:col-span-7">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Additional Services (Optional)
              </h3>
              <ul className="mt-4 divide-y divide-[var(--border-subtle)] text-sm">
                {activeCategory.extras.map((ex) => (
                  <li key={ex.id} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                      <span>{ex.name}</span>
                      {ex.isNew && (
                        <span className="rounded-[var(--radius-btn)] border border-[var(--accent)] bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--accent)]">
                          NEW
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 font-mono text-xs font-semibold text-[var(--accent)] tabular-nums">
                      {ex.quotedSeparately
                        ? 'Quoted separately'
                        : `${ex.from ? 'From ' : ''}${formatFCFA(ex.price, lang)}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div
            className={`space-y-4 ${
              activeCategory.extras?.length ? 'md:col-span-5' : 'md:col-span-12'
            }`}
          >
            {activeCategory.chips && activeCategory.chips.length > 0 && (
              <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {activeCategory.chipsTitle || 'Included highlights'}
                </h3>
                {activeCategory.chipsPriceLabel ? (
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    {activeCategory.chips.map((chip) => (
                      <div
                        key={chip}
                        className="flex flex-col justify-between rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
                      >
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {chip}
                        </span>
                        <span className="mt-1.5 font-mono text-xs font-bold text-[var(--accent)] tabular-nums">
                          {activeCategory.chipsPriceLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activeCategory.chips.map((chip) => (
                      <span
                        key={chip}
                        className="rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {activeCategory.notes.length > 0 && (
                <div
                  className={`rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 ${
                    activeCategory.extras?.length || !activeCategory.flyerUrl ? 'md:col-span-2' : ''
                  }`}
                >
                  <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Terms &amp; Delivery
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                    {activeCategory.notes.map((note) => (
                      <li key={note} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeCategory.flyerUrl && (
                <div
                  className={`rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 ${
                    activeCategory.extras?.length ? 'md:col-span-2' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFlyer({
                          title: activeCategory.flyerTitle || `${activeCategory.label} Flyer`,
                          url: activeCategory.flyerUrl!,
                        })
                      }
                      className="group relative h-24 w-16 shrink-0 overflow-hidden rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                      aria-label={`Open full-size ${activeCategory.label} flyer`}
                    >
                      <img
                        src={activeCategory.flyerUrl}
                        alt={activeCategory.flyerTitle || `${activeCategory.label} Flyer`}
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {activeCategory.flyerTitle || `Official ${activeCategory.label} Flyer`}
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Want to double-check every detail? Tap to view the original flyer full size.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveFlyer({
                            title: activeCategory.flyerTitle || `${activeCategory.label} Flyer`,
                            url: activeCategory.flyerUrl!,
                          })
                        }
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View full flyer
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Booking Form & Summary */}
      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="space-y-6 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7"
        >
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              {t(lang, 'bookingFormTitle')}
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Fill in your details, pick your package options below, and confirm directly to send everything on WhatsApp.
            </p>
          </div>

          {/* 1. Name & Phone */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bk-name"
                className="block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Your name *
              </label>
              <input
                id="bk-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Samuel E."
                className="mt-1.5 h-11 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="bk-phone"
                className="block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Phone / WhatsApp number *
              </label>
              <input
                id="bk-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+237 6XX XXX XXX"
                className="mt-1.5 h-11 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          {/* 2. Service Category */}
          <div>
            <label
              htmlFor="bk-service"
              className="block text-xs font-semibold text-[var(--text-secondary)]"
            >
              Service category
            </label>
            <select
              id="bk-service"
              value={
                isPackageService || serviceKey === 'video' || serviceKey === 'broadcast'
                  ? serviceKey
                  : customServiceLabel
              }
              onChange={(e) => handleSelectServiceCategory(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="photo">Photo shoot (Studio &amp; Outdoor)</option>
              <option value="event">Event coverage (Baptism, Graduation, Church, Corporate...)</option>
              <option value="birthday">Birthday coverage</option>
              <option value="marriage">Marriage coverage (Weddings)</option>
              <option value="video">Video shooting &amp; production</option>
              <option value="broadcast">Live streaming / Broadcasting</option>
              {CUSTOM_SERVICES.map((svc) => (
                <option key={svc} value={svc}>
                  {svc}
                </option>
              ))}
            </select>
          </div>

          {/* 2B. Package Tiers + Interactive Flyer Choices Underneath */}
          {currentPkgCat && currentPlan ? (
            <div className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 sm:p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                  Choose your {currentPkgCat.label} package
                </p>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                  {currentPkgCat.plans.map((pl, idx) => {
                    const selected = idx === planIndex;
                    return (
                      <button
                        key={pl.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handleSelectPlanTier(currentPkgCat.key, idx)}
                        className={`flex flex-col items-start rounded-[var(--radius-btn)] border p-3 text-left transition-colors ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <span className="text-[11px] font-medium text-[var(--text-muted)]">
                          {pl.tag}
                        </span>
                        <span className="mt-0.5 font-display text-base font-bold text-[var(--text-primary)]">
                          {pl.name}
                        </span>
                        <span className="mt-1 font-mono text-xs font-bold text-[var(--accent)] tabular-nums">
                          {formatFCFA(pl.price, lang)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Included in selected package */}
              <div className="border-t border-[var(--border-subtle)] pt-3.5">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Included in {currentPlan.name} ({formatFCFA(currentPlan.price, lang)}):
                </p>
                <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {currentPlan.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-[var(--text-secondary)]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Clickable Flyer Sub-Choices Under the Chosen Package */}
              <div className="border-t border-[var(--border-subtle)] pt-3.5">
                {serviceKey === 'photo' && (
                  <>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      What are you taking this {currentPlan.name} shoot for? (Click all that apply)
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {PHOTO_SHOOT_STYLES.map((style) => {
                        const active = selectedSubOptions.includes(style);
                        return (
                          <button
                            key={style}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleSubOption(style)}
                            className={`inline-flex items-center gap-1.5 rounded-[var(--radius-btn)] border px-3 py-1.5 text-xs font-medium transition-colors ${
                              active
                                ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-contrast)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            {active && <Check className="h-3.5 w-3.5" />}
                            <span>{style}</span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {serviceKey === 'event' && (
                  <>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Which event is this {currentPlan.name} package for? (From Event Flyer · Starting from 35,000 FCFA)
                    </p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {(PACKAGE_CATEGORIES.event.chips ?? []).map((ev) => {
                        const active = selectedSubOptions.includes(ev);
                        return (
                          <button
                            key={ev}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleSubOption(ev)}
                            className={`flex items-center justify-between gap-2 rounded-[var(--radius-btn)] border px-3 py-2 text-left text-xs transition-colors ${
                              active
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                                  active
                                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                                    : 'border-[var(--border-strong)]'
                                }`}
                              >
                                {active && <Check className="h-3 w-3" />}
                              </span>
                              <span>{ev}</span>
                            </span>
                            <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--accent)]">
                              35k+
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {serviceKey === 'birthday' && (
                  <>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Select birthday coverage options under {currentPlan.name}:
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {BIRTHDAY_FOCUS_OPTIONS.map((opt) => {
                        const active = selectedSubOptions.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleSubOption(opt)}
                            className={`inline-flex items-center gap-1.5 rounded-[var(--radius-btn)] border px-3 py-1.5 text-xs font-medium transition-colors ${
                              active
                                ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-contrast)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            {active && <Check className="h-3.5 w-3.5" />}
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {serviceKey === 'marriage' && (
                  <>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {planIndex === 0
                        ? 'Choose ceremony covered under Essential (same day):'
                        : `Select ceremonies covered under ${currentPlan.name}:`}
                    </p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {(planIndex === 0
                        ? MARRIAGE_CEREMONY_OPTIONS.essential
                        : MARRIAGE_CEREMONY_OPTIONS.full
                      ).map((ceremony) => {
                        const active = selectedSubOptions.includes(ceremony);
                        return (
                          <button
                            key={ceremony}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleSubOption(ceremony, planIndex === 0)}
                            className={`flex items-center gap-2 rounded-[var(--radius-btn)] border px-3 py-2 text-left text-xs transition-colors ${
                              active
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <span
                              className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                                active
                                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                                  : 'border-[var(--border-strong)]'
                              }`}
                            >
                              {active && <Check className="h-3 w-3" />}
                            </span>
                            <span>{ceremony}</span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* Optional Add-ons for Birthday & Marriage */}
              {(serviceKey === 'birthday' || serviceKey === 'marriage') &&
                currentPkgCat.extras &&
                currentPkgCat.extras.length > 0 && (
                  <div className="border-t border-[var(--border-subtle)] pt-3.5">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Optional additional services (click to include)
                    </p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {currentPkgCat.extras.map((ex) => {
                        const checked = selectedExtras.includes(ex.id);
                        return (
                          <label
                            key={ex.id}
                            className={`flex cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-btn)] border px-3 py-2 text-xs ${
                              checked
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleExtra(ex.id)}
                                className="accent-[var(--accent)]"
                              />
                              <span>{ex.name}</span>
                            </span>
                            <span className="shrink-0 font-mono font-medium text-[var(--accent)] tabular-nums">
                              {ex.quotedSeparately
                                ? 'Quoted'
                                : `${ex.from ? 'from ' : ''}${formatFCFA(ex.price, lang)}`}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
            </div>
          ) : (
            <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Select what you need under {serviceLabel}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {(serviceKey === 'video'
                  ? VIDEO_PRODUCTION_TYPES
                  : serviceKey === 'broadcast'
                    ? BROADCAST_EVENT_TYPES
                    : CUSTOM_SERVICE_SCOPES[customServiceLabel] ?? []
                ).map((item) => {
                  const active = selectedSubOptions.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleSubOption(item)}
                      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-btn)] border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-contrast)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Setting (Studio vs Outdoor — ONLY for Photo shoot, Video shooting, or Broadcasting) */}
          {needsSetting && (
            <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Setting — Are you coming to the studio or shooting outdoor?
                </p>
                {serviceKey === 'photo' && planIndex === 0 && isOutdoorChosen && (
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectPlanTier('photo', 1);
                      setLocationPlace('Outdoor, at your preferred location');
                    }}
                    className="text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    Outdoor starts from 35,000 FCFA · Upgrade to Elegance (70,000 FCFA)
                  </button>
                )}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {availableSettings.map((settingOption) => {
                  const active = effectiveSetting === settingOption;
                  return (
                    <button
                      key={settingOption}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setLocationPlace(settingOption)}
                      className={`flex items-center gap-2.5 rounded-[var(--radius-btn)] border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <MapPin className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                      <span>{settingOption}</span>
                    </button>
                  );
                })}
              </div>

              {isOutdoorChosen && (
                <div>
                  <label
                    htmlFor="bk-outdoor-loc"
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Outdoor location / neighborhood
                  </label>
                  <input
                    id="bk-outdoor-loc"
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Bastos, Golf, Damas, Yaoundé..."
                    className="mt-1.5 h-10 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              )}
            </div>
          )}

          {/* Venue / Town for Event, Birthday & Marriage */}
          {(serviceKey === 'event' || serviceKey === 'birthday' || serviceKey === 'marriage') && (
            <div>
              <label
                htmlFor="bk-venue"
                className="block text-xs font-semibold text-[var(--text-secondary)]"
              >
                {serviceKey === 'marriage'
                  ? 'Ceremony & reception venue / town'
                  : 'Event venue or town'}
              </label>
              <input
                id="bk-venue"
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder={
                  serviceKey === 'marriage'
                    ? 'e.g. Bastos, Yaoundé (Traditional / Civil / Church)'
                    : 'e.g. Damas, Bastos, Yaoundé'
                }
                className="mt-1.5 h-11 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          )}

          {/* 4. Date, Time & Detailed Notes */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bk-date"
                className="block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Preferred date *
              </label>
              <input
                id="bk-date"
                type="date"
                required
                min={todayStr}
                value={date}
                onChange={(e) => {
                  const val = e.target.value;
                  setDate(val);
                  if (busyDates.includes(val)) {
                    setErrorMsg(
                      `We are already booked on ${val}. Please choose another available date.`
                    );
                  } else {
                    setErrorMsg(null);
                  }
                }}
                className="mt-1.5 h-11 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
              {busyDates.length > 0 && (
                <p className="mt-1.5 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  Booked dates: {busyDates.slice(0, 5).join(', ')}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="bk-time"
                className="block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Preferred time *
              </label>
              <div className="relative mt-1.5">
                <input
                  id="bk-time"
                  type="time"
                  required
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="h-11 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                {TIME_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setPreferredTime(preset)}
                    className={`rounded-[var(--radius-btn)] border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                      preferredTime === preset
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-bold text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="bk-details"
              className="block text-xs font-semibold text-[var(--text-secondary)]"
            >
              Detailed notes (tell us everything you want)
            </label>
            <textarea
              id="bk-details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Write everything you want: outfit colors, number of people, style ideas, broadcast links, or special instructions..."
              className="mt-1.5 w-full rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          {/* 5. Live Price Quote + Complete Pre-Confirm WhatsApp Summary */}
          <div
            aria-live="polite"
            className="space-y-3 rounded-[var(--radius-card)] border border-dashed border-[var(--accent)] bg-[var(--bg-elevated)] p-4"
          >
            {quote.estimatedTotal > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {currentPkgCat?.label} · {currentPlan?.name}
                    {quote.selectedExtras.length > 0
                      ? ` + ${quote.selectedExtras.length} ${quote.selectedExtras.length === 1 ? 'extra' : 'extras'}`
                      : ''}
                  </p>
                  <p className="mt-0.5 font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums">
                    {quote.isFromPrice ? 'From ' : ''}
                    {formatFCFA(quote.estimatedTotal, lang)}
                    {quote.hasQuotedExtras ? ' + quoted add-ons' : ''}
                  </p>
                </div>
                {quote.depositAmount > 0 && (
                  <div className="text-right">
                    <p className="text-xs text-[var(--text-muted)]">50% Booking Deposit</p>
                    <p className="font-mono text-sm font-semibold text-[var(--accent)] tabular-nums">
                      {quote.isFromPrice ? 'From ' : ''}
                      {formatFCFA(quote.depositAmount, lang)}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="border-b border-[var(--border-subtle)] pb-3 text-xs text-[var(--text-secondary)]">
                Price for {serviceLabel} will be confirmed directly on WhatsApp based on your selections and notes.
              </p>
            )}

            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                <MessageSquare className="h-3.5 w-3.5" />
                Summary ready to send to JT Studio on WhatsApp:
              </p>
              <pre
                data-testid="whatsapp-preview"
                className="mt-2 whitespace-pre-wrap rounded-[var(--radius-btn)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-sans text-xs leading-relaxed text-[var(--text-secondary)]"
              >
                {liveWhatsAppPreview}
              </pre>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-sm font-medium text-[var(--status-err)]">
              {errorMsg}
            </p>
          )}

          {savedBooking && (
            <div
              role="status"
              className="rounded-[var(--radius-card)] border border-[var(--status-ok)] bg-[var(--bg-elevated)] p-4"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-ok)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {t(lang, 'bookingSavedTitle')}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {t(lang, 'bookingSavedSub')}
                  </p>
                  <a
                    href={savedBooking.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex h-10 items-center gap-2 rounded-[var(--radius-btn)] bg-[#15803D] px-4 text-xs font-bold text-white"
                  >
                    <MessageSquare className="h-4 w-4" />
                    Send Booking Summary on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-btn)] bg-[var(--accent)] px-6 text-sm font-bold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            <MessageSquare className="h-4 w-4" />
            {submitting ? 'Preparing WhatsApp...' : t(lang, 'bookingSubmit')}
          </button>
        </form>

        {/* Booking Process & Direct Phone Info */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
              How Booking Works
            </h3>
            <ol className="mt-4 space-y-4 text-sm text-[var(--text-secondary)]">
              <li className="flex gap-3">
                <span className="font-mono text-xs font-bold text-[var(--accent)]">01</span>
                <span>Select your package tier, preferred date, and optional add-ons.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-bold text-[var(--accent)]">02</span>
                <span>
                  Your request enters our studio schedule and generates a formatted WhatsApp brief.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-bold text-[var(--accent)]">03</span>
                <span>{t(lang, 'bookingDepositNote')}</span>
              </li>
            </ol>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 text-[var(--accent)]" />
              <div>
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Prefer to call directly?
                </h3>
                <div className="mt-2 space-y-1 font-mono text-sm text-[var(--accent)] tabular-nums">
                  <p>650 241 568 (Calls &amp; WhatsApp)</p>
                  <p className="text-[var(--text-secondary)]">651 947 176 (Calls)</p>
                  <p className="text-[var(--text-secondary)]">687 570 495 (Calls)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              Why Choose JT Studio
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
              {WHY_CHOOSE_JT.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* All Official Package & Service Flyers */}
      <section className="mt-12 border-t border-[var(--border-subtle)] pt-10">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Official Studio Flyers
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Tap any flyer below to open and inspect the full details directly.
          </p>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(STUDIO_FLYERS).map(([key, flyer]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveFlyer({ title: flyer.title, url: flyer.url })}
              className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-left transition-colors hover:border-[var(--accent)]"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-[var(--bg-elevated)]">
                <img
                  src={flyer.url}
                  alt={flyer.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {flyer.title}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{flyer.caption}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                  <Eye className="h-3.5 w-3.5" />
                  Open full size
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {activeFlyer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeFlyer.title}
          onClick={() => setActiveFlyer(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-2xl overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-page)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveFlyer(null)}
              aria-label="Close flyer preview"
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-btn)] bg-black/75 text-white hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={activeFlyer.url}
              alt={activeFlyer.title}
              className="max-h-[85vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
