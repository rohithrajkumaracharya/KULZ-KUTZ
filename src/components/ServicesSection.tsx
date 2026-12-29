import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { SERVICES, type SalonService } from '../data/salonData';
import { SafeImage } from './SafeImage';
import { triggerRipple } from '../utils/interactions';
import {
  smoothScrollTo,
  useReducedMotion,
  useSectionScrub,
} from '../hooks/useScrollChoreography';

interface ServicesSectionProps {
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectService: (service: SalonService, cardEl: HTMLElement | null) => void;
}

type FilterKey = 'All' | 'Hair' | 'Bridal & Makeup' | 'Skin' | 'Grooming' | 'Saved';

const FILTERS: FilterKey[] = ['All', 'Hair', 'Bridal & Makeup', 'Skin', 'Grooming', 'Saved'];

export function ServicesSection({
  favorites,
  onToggleFavorite,
  onSelectService,
}: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const trackViewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const countRef = useRef<HTMLSpanElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const maxShiftRef = useRef(0);

  const [activeFilter, setActiveFilter] = useState<FilterKey>('All');
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );

  const reduced = useReducedMotion();

  const visibleServices = useMemo(() => {
    if (activeFilter === 'All') return SERVICES;
    if (activeFilter === 'Saved') return SERVICES.filter((s) => favorites.includes(s.id));
    return SERVICES.filter((s) => s.category === activeFilter);
  }, [activeFilter, favorites]);

  const useScrollRunway =
    isDesktop && !reduced && activeFilter === 'All' && visibleServices.length > 3;

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const measure = () => {
      const vp = trackViewportRef.current;
      const tr = trackRef.current;
      if (!vp || !tr) return;
      maxShiftRef.current = Math.max(0, tr.scrollWidth - vp.clientWidth + 24);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [visibleServices, useScrollRunway]);

  useSectionScrub(
    sectionRef,
    ({ sticky, enter }) => {
      if (reduced) return;

      if (headerRef.current) {
        headerRef.current.style.transform = `translate3d(0, ${((1 - enter) * 24).toFixed(1)}px, 0)`;
        headerRef.current.style.opacity = Math.min(1, 0.35 + enter * 0.65).toFixed(3);
      }

      if (useScrollRunway && trackRef.current) {
        const tx = -sticky * maxShiftRef.current;
        trackRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;

        const count = visibleServices.length;
        for (let i = 0; i < count; i++) {
          const card = cardRefs.current[i];
          if (!card) continue;
          const wave = Math.sin(sticky * Math.PI * 2 + i * 0.9);
          card.style.transform = `translate3d(0, ${(wave * 10).toFixed(1)}px, 0) rotate(${(
            wave * 0.9
          ).toFixed(2)}deg)`;
        }

        if (countRef.current) {
          const currentNum = Math.min(count, Math.max(1, Math.round(sticky * (count - 1)) + 1));
          const label = `${String(currentNum).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
          if (countRef.current.textContent !== label) countRef.current.textContent = label;
        }
        if (barFillRef.current) {
          barFillRef.current.style.transform = `scaleX(${Math.max(0.12, sticky).toFixed(4)})`;
        }
      } else if (trackRef.current) {
        trackRef.current.style.transform = '';
      }
    },
    0.13,
  );

  const scrollTrack = (direction: -1 | 1) => {
    if (useScrollRunway && sectionRef.current) {
      const rect = sectionRef.current.getBoundingClientRect();
      const totalRunway = Math.max(rect.height - window.innerHeight, 1);
      smoothScrollTo(window.scrollY + totalRunway * 0.45 * direction);
      return;
    }

    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * 344,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      className={`bg-surface text-on-surface relative ${
        useScrollRunway ? 'lg:min-h-[205vh]' : 'py-16 md:py-20'
      }`}
    >
      <div
        className={
          useScrollRunway
            ? 'lg:sticky lg:top-[68px] lg:min-h-[calc(100vh-68px)] flex flex-col justify-center py-12 md:py-16 overflow-x-clip gpu-layer'
            : 'overflow-hidden'
        }
      >
        <div
          ref={headerRef}
          className="max-w-7xl w-full mx-auto px-5 md:px-8 mb-8 flex flex-col gap-5 will-change-transform"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-secondary">
                Curated Menu
              </span>
              <h2 className="font-headline font-semibold text-[clamp(1.85rem,4vw,3rem)] leading-[1.12] tracking-[-0.015em] text-on-surface text-balance">
                Services &amp; Rituals
              </h2>
            </div>

            <div className="flex items-end gap-4">
              <p className="font-body text-sm md:text-base text-on-surface-variant max-w-md text-pretty">
                {useScrollRunway
                  ? 'Keep scrolling to glide through our signature salon rituals, or tap any card for details.'
                  : 'Click any service card to inspect full duration, transparent pricing, and book directly.'}
              </p>
              <div className="hidden md:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollTrack(-1)}
                  aria-label="Scroll services left"
                  className="w-10 h-10 rounded-full border border-outline-variant bg-surface-container text-on-surface flex items-center justify-center hover:border-secondary hover:text-secondary transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack(1)}
                  aria-label="Scroll services right"
                  className="w-10 h-10 rounded-full border border-outline-variant bg-surface-container text-on-surface flex items-center justify-center hover:border-secondary hover:text-secondary transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter salon services"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
            >
              {FILTERS.map((filter) => {
                const isActive = activeFilter === filter;
                const label =
                  filter === 'Saved' && favorites.length > 0
                    ? `Saved (${favorites.length})`
                    : filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-4 py-2 rounded-full font-label text-xs font-semibold tracking-[0.04em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container text-on-surface-variant border border-outline-variant hover:text-on-surface hover:border-primary/40'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {useScrollRunway && (
              <div className="hidden lg:flex items-center gap-3 shrink-0" aria-hidden="true">
                <span
                  ref={countRef}
                  className="font-label text-xs font-semibold uppercase tracking-[0.06em] text-on-surface-variant tabular-nums"
                >
                  01 / {String(visibleServices.length).padStart(2, '0')}
                </span>
                <div className="w-28 h-1 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    ref={barFillRef}
                    className="h-full bg-secondary origin-left will-change-transform"
                    style={{ transform: 'scaleX(0.12)' }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div ref={trackViewportRef} className="max-w-7xl w-full mx-auto px-5 md:px-8">
          {visibleServices.length === 0 ? (
            <div className="rounded-md bg-surface-container border border-outline-variant p-10 text-center flex flex-col items-center gap-3">
              <Heart className="w-8 h-8 text-secondary/70" aria-hidden="true" />
              <p className="font-headline text-xl text-on-surface">No saved rituals yet</p>
              <p className="font-body text-sm text-on-surface-variant max-w-sm">
                Tap the heart icon on any service card to keep your favorite cuts, colour, and skin
                treatments handy for your next visit.
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter('All')}
                className="mt-2 rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-xs font-semibold uppercase tracking-[0.06em] hover:bg-secondary transition-colors cursor-pointer"
              >
                Browse All Services
              </button>
            </div>
          ) : (
            <div
              ref={trackRef}
              className={`flex gap-4 md:gap-6 pb-4 ${
                useScrollRunway
                  ? 'w-max will-change-transform gpu-layer'
                  : 'overflow-x-auto snap-x snap-mandatory no-scrollbar'
              }`}
            >
              {visibleServices.map((service, idx) => {
                const isLiked = favorites.includes(service.id);
                return (
                  <article
                    key={service.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    data-service-id={service.id}
                    className="service-card sheen-hover relative group snap-start shrink-0 w-[288px] sm:w-[340px] lg:w-[360px] rounded-md bg-surface-container border border-outline-variant overflow-hidden flex flex-col will-change-transform gpu-layer hover:shadow-[0_18px_40px_rgba(36,16,47,0.16)]"
                  >
                    <div className="relative overflow-hidden h-48 sm:h-56 bg-dark-surface">
                      <SafeImage
                        src={service.image}
                        alt={service.imageAlt}
                        fallbackLabel={service.shortTitle}
                        loading="lazy"
                        className={`w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
                          service.objectPosition === 'top' ? 'object-top' : 'object-center'
                        }`}
                      />
                      <span className="pointer-events-none absolute top-3 left-3 font-label text-xs font-semibold tabular-nums text-on-dark-surface bg-dark-surface/75 backdrop-blur-sm px-2.5 py-1 rounded-full">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        aria-label={
                          isLiked
                            ? `Remove ${service.shortTitle} from saved`
                            : `Save ${service.shortTitle}`
                        }
                        aria-pressed={isLiked}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(service.id);
                        }}
                        className={`fav-toggle-btn absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center border border-outline-variant/80 cursor-pointer ${
                          isLiked
                            ? 'is-liked bg-secondary text-on-secondary border-secondary'
                            : 'bg-dark-surface/80 text-on-dark-surface hover:bg-dark-surface'
                        }`}
                      >
                        <Heart
                          className="w-4 h-4"
                          fill={isLiked ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div className="p-5 md:p-6 flex flex-col gap-4 flex-1 justify-between">
                      <div className="flex flex-col gap-1.5">
                        <p className="font-label text-xs text-on-surface-variant">
                          {service.category}
                        </p>
                        <h3 className="font-headline font-semibold text-2xl leading-tight text-on-surface">
                          {service.shortTitle}
                        </h3>
                        <p className="font-body text-sm text-secondary font-semibold tabular-nums">
                          {service.price} · {service.duration}
                        </p>
                        <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                          {service.shortDesc}
                        </p>
                      </div>

                      <button
                        type="button"
                        onPointerDown={triggerRipple}
                        onClick={(e) => {
                          const card = e.currentTarget.closest('article');
                          onSelectService(service, card);
                        }}
                        className="ripple-btn w-full rounded-full bg-primary text-on-primary px-4 py-3 font-label text-xs md:text-sm font-semibold uppercase tracking-[0.06em] hover:bg-secondary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        View &amp; Book
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
