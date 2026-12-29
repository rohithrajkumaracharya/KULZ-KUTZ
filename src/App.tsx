/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  SALON_INFO,
  SERVICES,
  type HairShade,
  type SalonService,
  type Stylist,
} from './data/salonData';
import { IntroOverlay } from './components/IntroOverlay';
import { HeroSection } from './components/HeroSection';
import { CinematicSalonWalkthrough } from './components/CinematicSalonWalkthrough';
import { ExplodedRitualStage } from './components/ExplodedRitualStage';
import { VelocityMarquee } from './components/VelocityMarquee';
import { ScrollChapterRail } from './components/ScrollChapterRail';
import { ServicesSection } from './components/ServicesSection';
import { ServiceModal } from './components/ServiceModal';
import { TransformationsSection } from './components/TransformationsSection';
import { ColourStudioSection } from './components/ColourStudioSection';
import { StylistsSection } from './components/StylistsSection';
import { OfferSection } from './components/OfferSection';
import { BookingSection, type BookingDraft } from './components/BookingSection';
import { FooterSection } from './components/FooterSection';
import { triggerRipple, useMagneticButton } from './utils/interactions';
import {
  smoothScrollTo,
  useGlobalScrollEngine,
  type SectionId,
} from './hooks/useScrollChoreography';

const FAVS_KEY = 'kurlz_kutz_favorites_v1';
const LAST_BOOKING_KEY = 'kurlz_kutz_last_booking_v1';

const NAV_LINKS: Array<{ id: SectionId; href: string; label: string }> = [
  { id: 'services', href: '#services', label: 'Services' },
  { id: 'transformations', href: '#transformations', label: 'Transformations' },
  { id: 'colour-studio', href: '#colour-studio', label: 'Colour Studio' },
  { id: 'stylists', href: '#stylists', label: 'Stylists' },
  { id: 'visit', href: '#visit', label: 'Visit Us' },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getDefaultServiceValue(service: SalonService): string {
  return service.price === 'Price on Consultation'
    ? service.name
    : `${service.name} (${service.price})`;
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const handleIntroComplete = useCallback(() => setShowIntro(false), []);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const strandPathRef = useRef<SVGPathElement | null>(null);
  const percentLabelRef = useRef<HTMLSpanElement | null>(null);

  const { velocityRef, activeSection } = useGlobalScrollEngine(
    { progressBarRef, strandPathRef, percentLabelRef },
    showIntro,
  );

  const [favorites, setFavorites] = useState<string[]>(() =>
    typeof window !== 'undefined' ? readStorage<string[]>(FAVS_KEY, []) : [],
  );
  const [activeService, setActiveService] = useState<SalonService | null>(null);
  const [lastConfirmed, setLastConfirmed] = useState<BookingDraft | null>(() =>
    typeof window !== 'undefined'
      ? readStorage<BookingDraft | null>(LAST_BOOKING_KEY, null)
      : null,
  );
  const [draft, setDraft] = useState<BookingDraft>(() => ({
    service: getDefaultServiceValue(SERVICES[0]),
    stylist: 'Any Available Stylist',
    date: new Date().toISOString().split('T')[0],
    time: '10:30 AM',
    shadeNote: null,
    offerApplied: false,
  }));

  const headerBookMagnetic = useMagneticButton<HTMLAnchorElement>();

  // Persist favorites
  useEffect(() => {
    try {
      window.localStorage.setItem(FAVS_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage errors
    }
  }, [favorites]);

  const scrollToBooking = () => {
    smoothScrollTo('#booking', -68);
  };

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    smoothScrollTo(href === '#hero' ? 0 : href, href === '#hero' ? 0 : -68);
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectService = (service: SalonService, cardEl: HTMLElement | null) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (!reduced && cardEl && doc.startViewTransition) {
      cardEl.style.viewTransitionName = 'active-service-card';
      doc.startViewTransition(() => {
        cardEl.style.viewTransitionName = '';
        setActiveService(service);
      });
    } else {
      setActiveService(service);
    }
  };

  const handleBookFromModal = (service: SalonService) => {
    setDraft((prev) => ({
      ...prev,
      service: getDefaultServiceValue(service),
    }));
    setActiveService(null);
    scrollToBooking();
  };

  const handleBookSmoothing = () => {
    setDraft((prev) => ({
      ...prev,
      service: 'Keratin Gloss Smoothing Ritual',
    }));
    scrollToBooking();
  };

  const handleBookShade = (shade: HairShade) => {
    setDraft((prev) => ({
      ...prev,
      service: 'Balayage & Global Colour',
      shadeNote: shade.name,
    }));
    scrollToBooking();
  };

  const handleSelectStylist = (stylist: Stylist) => {
    setDraft((prev) => ({
      ...prev,
      stylist: `${stylist.name} (${stylist.shortRole})`,
    }));
    scrollToBooking();
  };

  const handleClaimOffer = () => {
    setDraft((prev) => ({
      ...prev,
      offerApplied: true,
    }));
    scrollToBooking();
  };

  const handleChangeDraft = (next: Partial<BookingDraft>) => {
    setDraft((prev) => ({ ...prev, ...next }));
  };

  const handleConfirmBooking = (booking: BookingDraft) => {
    setLastConfirmed(booking);
    try {
      window.localStorage.setItem(LAST_BOOKING_KEY, JSON.stringify(booking));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    /* overflow-x-clip keeps sticky scroll runways working smoothly */
    <div className="min-h-screen bg-dark-surface text-on-dark-surface font-body overflow-x-clip pb-[64px] md:pb-0">
      {showIntro && <IntroOverlay onComplete={handleIntroComplete} />}
      {/* Scroll-linked top progress bar (zero-re-render GPU scaleX) */}
      <div
        className="fixed top-0 inset-x-0 h-1 z-50 bg-primary-container pointer-events-none"
        aria-hidden="true"
      >
        <div
          ref={progressBarRef}
          className="h-full bg-gradient-to-r from-secondary via-orchid to-secondary-container origin-left gpu-layer"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Continuous Scroll-Drawn Hair Strand */}
      <svg
        className="pointer-events-none fixed inset-y-0 right-1 md:right-7 w-10 md:w-16 h-full z-10 opacity-45"
        viewBox="0 0 80 1000"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M40,0 C74,160 8,320 42,480 C76,640 12,800 40,1000"
          fill="none"
          stroke="#C2479B"
          strokeWidth="1.2"
          strokeOpacity="0.16"
          strokeLinecap="round"
        />
        <path
          ref={strandPathRef}
          d="M40,0 C74,160 8,320 42,480 C76,640 12,800 40,1000"
          fill="none"
          stroke="#C2479B"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray={1090}
          strokeDashoffset={1090}
        />
      </svg>

      {/* Right-edge interactive chapter rail */}
      <ScrollChapterRail activeSection={activeSection} percentLabelRef={percentLabelRef} />

      {/* Sticky 3-Zone Editorial Header */}
      <header className="sticky top-0 z-40 bg-dark-surface/92 backdrop-blur-md border-b border-primary-container">
        <div className="max-w-7xl mx-auto px-5 md:px-8 h-14 md:h-[68px] flex items-center justify-between gap-8">
          <a
            href="#hero"
            onClick={(e) => handleAnchorClick(e, '#hero')}
            className="font-display font-semibold text-xl md:text-2xl text-on-dark-surface tracking-tight whitespace-nowrap shrink-0"
          >
            {SALON_INFO.brand}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => handleAnchorClick(e, link.href)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative font-label text-sm font-semibold transition-colors whitespace-nowrap shrink-0 py-1 ${
                    isActive
                      ? 'text-on-dark-surface'
                      : 'text-on-dark-surface-variant hover:text-on-dark-surface'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-orchid origin-left transition-transform duration-200 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          <a
            ref={headerBookMagnetic.ref}
            onPointerMove={headerBookMagnetic.onPointerMove}
            onPointerLeave={headerBookMagnetic.onPointerLeave}
            onPointerDown={triggerRipple}
            href="#booking"
            onClick={(e) => handleAnchorClick(e, '#booking')}
            className="ripple-btn inline-flex items-center justify-center rounded-full bg-secondary text-on-secondary px-4 md:px-6 py-2 md:py-2.5 font-label text-xs md:text-sm font-semibold uppercase tracking-[0.06em] hover:bg-[#b53790] transition-colors whitespace-nowrap shrink-0"
          >
            Book Now
          </a>
        </div>
      </header>

      <main id="main-content" className="relative z-20">
        <HeroSection />
        <CinematicSalonWalkthrough />
        <VelocityMarquee velocityRef={velocityRef} />
        <ExplodedRitualStage
          onOpenService={(service) => handleSelectService(service, null)}
        />
        <ServicesSection
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onSelectService={handleSelectService}
        />
        <TransformationsSection onBookSmoothing={handleBookSmoothing} />
        <ColourStudioSection onBookShade={handleBookShade} />
        <StylistsSection onSelectStylist={handleSelectStylist} />
        <OfferSection onClaimOffer={handleClaimOffer} />
        <BookingSection
          draft={draft}
          onChangeDraft={handleChangeDraft}
          lastConfirmed={lastConfirmed}
          onConfirm={handleConfirmBooking}
          velocityRef={velocityRef}
        />
        <FooterSection />
      </main>

      {/* Service Detail Modal */}
      <ServiceModal
        service={activeService}
        isLiked={activeService ? favorites.includes(activeService.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setActiveService(null)}
        onBook={handleBookFromModal}
      />

      {/* Sticky Mobile Bottom Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-dark-surface/95 backdrop-blur-sm border-t border-primary-container px-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-label text-xs font-semibold uppercase tracking-[0.06em] text-on-dark-surface truncate">
            {SALON_INFO.brand}
          </p>
          <p className="font-body text-xs text-on-dark-surface-variant tabular-nums truncate">
            {SALON_INFO.hoursShort}
          </p>
        </div>
        <a
          href="#booking"
          onClick={(e) => handleAnchorClick(e, '#booking')}
          onPointerDown={triggerRipple}
          className="ripple-btn rounded-full bg-secondary text-on-secondary px-5 py-2.5 font-label text-xs font-semibold uppercase tracking-[0.06em] whitespace-nowrap shrink-0"
        >
          Book Appointment
        </a>
      </div>
    </div>
  );
}
