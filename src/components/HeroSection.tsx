import { useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import { SALON_INFO } from '../data/salonData';
import { HeroStrands } from './HeroStrands';
import { triggerRipple, useMagneticButton } from '../utils/interactions';
import { smoothScrollTo, useSectionScrub } from '../hooks/useScrollChoreography';

const HEADLINE_WORDS = ['Kurlz', '&', 'Kutz', 'Unisex', 'Salon'];

export function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);
  const strandsWrapRef = useRef<HTMLDivElement | null>(null);
  const topBarRef = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const bottomBarRef = useRef<HTMLDivElement | null>(null);
  const starRef = useRef<SVGSVGElement | null>(null);

  const pointerYRef = useRef(0);
  const partStrengthRef = useRef(0);
  const scrollPartRef = useRef(0);

  const primaryCtaMagnetic = useMagneticButton<HTMLAnchorElement>();
  const secondaryCtaMagnetic = useMagneticButton<HTMLAnchorElement>();

  // Zero-re-render silky damped hero parting & parallax
  useSectionScrub(heroRef, ({ scrollY }) => {
    const vh = Math.max(window.innerHeight, 600);
    const exit = Math.min(Math.max(scrollY / vh, 0), 1);
    scrollPartRef.current = exit;

    if (strandsWrapRef.current) {
      strandsWrapRef.current.style.transform = `translate3d(0, ${(exit * 14).toFixed(2)}%, 0)`;
    }
    if (topBarRef.current) {
      topBarRef.current.style.opacity = Math.max(0.2, 1 - exit * 1.15).toFixed(3);
      topBarRef.current.style.transform = `translate3d(0, ${(exit * -16).toFixed(1)}px, 0)`;
    }
    if (copyRef.current) {
      copyRef.current.style.opacity = Math.max(0.16, 1 - exit * 0.95).toFixed(3);
      copyRef.current.style.transform = `translate3d(0, ${(exit * -48).toFixed(1)}px, 0) scale(${(
        1 -
        exit * 0.055
      ).toFixed(4)})`;
    }
    if (bottomBarRef.current) {
      bottomBarRef.current.style.opacity = Math.max(0.18, 1 - exit * 1.25).toFixed(3);
    }
    if (starRef.current) {
      starRef.current.style.transform = `rotate(${(exit * 220).toFixed(1)}deg)`;
    }
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    const isCompact = window.innerWidth < 768;
    const scale = isCompact ? 6 : 8;
    pointerYRef.current = -((e.clientY - rect.top) / rect.height - 0.5) * scale;
    partStrengthRef.current = isCompact ? 1.5 : 2.1;
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      onPointerMove={handlePointerMove}
      className="relative min-h-[calc(100svh-68px)] flex flex-col justify-between overflow-hidden bg-dark-surface contain-layout"
    >
      <HeroStrands
        pointerYRef={pointerYRef}
        partStrengthRef={partStrengthRef}
        scrollPartRef={scrollPartRef}
        containerRef={strandsWrapRef}
      />

      <div className="relative z-10 max-w-7xl w-full mx-auto px-5 md:px-8 py-6 md:py-8 flex flex-col justify-between flex-1 gap-8">
        <div
          ref={topBarRef}
          className="flex flex-wrap items-center justify-between gap-3 pt-2 gpu-layer will-change-transform"
        >
          <span className="font-label text-xs md:text-sm tracking-[0.04em] text-on-dark-surface-variant">
            <span className="hidden sm:inline">{SALON_INFO.locationBadge}</span>
            <span className="sm:hidden">{SALON_INFO.shortLocation}</span>
          </span>
          <span className="font-label text-xs md:text-sm font-semibold text-on-dark-surface-variant tabular-nums">
            <span className="hidden sm:inline">{SALON_INFO.ratingText}</span>
            <span className="sm:hidden">{SALON_INFO.ratingShort}</span>
          </span>
        </div>

        <div
          ref={copyRef}
          className="my-auto py-8 md:py-16 max-w-4xl flex flex-col gap-5 md:gap-6 gpu-layer will-change-transform"
        >
          <div className="flex items-center gap-3">
            <svg
              ref={starRef}
              viewBox="0 0 64 64"
              className="w-8 h-8 md:w-9 md:h-9 shrink-0 studio-badge-spin"
              aria-hidden="true"
            >
              <path
                d="M32 6 L37 27 L58 32 L37 37 L32 58 L27 37 L6 32 L27 27 Z"
                fill="#C2479B"
              />
            </svg>
            <p className="font-label text-xs md:text-sm font-semibold uppercase tracking-[0.08em] text-secondary-container">
              Hair &amp; Beauty Salon · All Services Available
            </p>
          </div>

          <h1 className="kinetic-breath font-display font-semibold text-[clamp(2.5rem,6vw,5rem)] leading-[1.05] tracking-[-0.02em] text-on-dark-surface text-balance">
            {HEADLINE_WORDS.map((word, idx) => (
              <span
                key={word}
                className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em] mr-[0.22em]"
              >
                <span className="word-rise" style={{ animationDelay: `${idx * 75}ms` }}>
                  {word}
                </span>
              </span>
            ))}
          </h1>

          <p className="font-body text-base md:text-lg leading-relaxed text-on-dark-surface-variant max-w-2xl text-pretty">
            Scroll down or move your cursor to part the silk strands. Precision cuts, custom
            colour, and skin rituals in the heart of Vijayanagar.
          </p>

          <div className="flex flex-wrap items-center gap-3 md:gap-4 pt-2">
            <a
              ref={primaryCtaMagnetic.ref}
              onPointerMove={primaryCtaMagnetic.onPointerMove}
              onPointerLeave={primaryCtaMagnetic.onPointerLeave}
              onPointerDown={triggerRipple}
              href="#services"
              onClick={(e) => {
                e.preventDefault();
                smoothScrollTo('#services', -64);
              }}
              className="ripple-btn inline-flex items-center justify-center rounded-full bg-secondary text-on-secondary px-6 md:px-8 py-3.5 md:py-4 font-label text-sm font-semibold uppercase tracking-[0.06em] hover:bg-[#b53790] transition-colors whitespace-nowrap shrink-0"
            >
              Explore Services
            </a>
            <a
              ref={secondaryCtaMagnetic.ref}
              onPointerMove={secondaryCtaMagnetic.onPointerMove}
              onPointerLeave={secondaryCtaMagnetic.onPointerLeave}
              onPointerDown={triggerRipple}
              href="#booking"
              onClick={(e) => {
                e.preventDefault();
                smoothScrollTo('#booking', -64);
              }}
              className="ripple-btn inline-flex items-center justify-center rounded-full bg-dark-surface/85 border border-outline-variant text-on-dark-surface px-6 md:px-8 py-3.5 md:py-4 font-label text-sm font-semibold uppercase tracking-[0.06em] hover:bg-primary-container transition-colors whitespace-nowrap shrink-0"
            >
              Book Appointment
            </a>
          </div>
        </div>

        <div
          ref={bottomBarRef}
          className="flex items-center justify-between gap-4 text-on-dark-surface-variant border-t border-primary-container pt-4 md:pt-5 gpu-layer"
        >
          <span className="font-body text-xs md:text-sm truncate">
            <span className="hidden sm:inline">{SALON_INFO.addressShort}</span>
            <span className="sm:hidden">Open Daily · {SALON_INFO.hoursShort}</span>
          </span>
          <a
            href="#walkthrough"
            onClick={(e) => {
              e.preventDefault();
              smoothScrollTo('#walkthrough');
            }}
            aria-label="Scroll to begin walkthrough"
            className="float-cue inline-flex items-center gap-1.5 font-label text-xs font-semibold uppercase tracking-[0.08em] text-secondary-container hover:text-on-dark-surface transition-colors whitespace-nowrap shrink-0"
          >
            <span className="hidden sm:inline">Scroll to begin</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
