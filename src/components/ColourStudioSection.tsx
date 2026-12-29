import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { HAIR_SHADES, type HairShade } from '../data/salonData';
import { SafeImage } from './SafeImage';
import { triggerRipple, useMagneticButton } from '../utils/interactions';
import { useReducedMotion, useSectionScrub } from '../hooks/useScrollChoreography';

interface ColourStudioSectionProps {
  onBookShade: (shade: HairShade) => void;
}

const SHADE_GLOWS: Record<string, string> = {
  espresso: 'rgba(36, 16, 47, 0.14)',
  orchid: 'rgba(194, 71, 155, 0.22)',
  champagne: 'rgba(218, 175, 118, 0.28)',
  auburn: 'rgba(168, 72, 46, 0.22)',
};

export function ColourStudioSection({ onBookShade }: ColourStudioSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
  const barRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [lockedIndex, setLockedIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );
  const ctaMagnetic = useMagneticButton<HTMLButtonElement>();

  const reduced = useReducedMotion();
  const scrollTourActive = isDesktop && !reduced && lockedIndex === null;
  const scrollTourRef = useRef(scrollTourActive);
  scrollTourRef.current = scrollTourActive;
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useSectionScrub(
    sectionRef,
    ({ sticky, enter }) => {
      if (portraitWrapRef.current && !reducedRef.current) {
        const y = (1 - enter) * 32;
        const s = 0.96 + Math.min(1, enter) * 0.04;
        portraitWrapRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      }

      if (scrollTourRef.current) {
        const total = HAIR_SHADES.length;
        const scaled = sticky * total;
        const nextIdx = Math.min(total - 1, Math.max(0, Math.floor(scaled)));
        setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));

        for (let i = 0; i < total; i++) {
          const bar = barRefs.current[i];
          if (!bar) continue;
          const fill = Math.min(1, Math.max(0, scaled - i));
          bar.style.transform = `scaleX(${fill.toFixed(4)})`;
        }
      }
    },
    0.16,
  );

  const currentIdx = lockedIndex !== null ? lockedIndex : activeIndex;
  const selectedShade = HAIR_SHADES[currentIdx] ?? HAIR_SHADES[0];

  useEffect(() => {
    if (scrollTourActive) return;
    for (let i = 0; i < HAIR_SHADES.length; i++) {
      const bar = barRefs.current[i];
      if (!bar) continue;
      bar.style.transform = `scaleX(${i === currentIdx ? 1 : 0})`;
    }
  }, [currentIdx, scrollTourActive]);

  const handleSelectShade = (idx: number) => {
    setLockedIndex(idx);
    setActiveIndex(idx);
  };

  return (
    <section
      ref={sectionRef}
      id="colour-studio"
      className={`relative bg-surface text-on-surface ${
        isDesktop && !reduced ? 'lg:min-h-[210vh]' : 'py-16 md:py-20'
      }`}
    >
      <div
        className={
          isDesktop && !reduced
            ? 'lg:sticky lg:top-[68px] lg:min-h-[calc(100vh-68px)] flex items-center py-12 md:py-16 overflow-x-clip'
            : ''
        }
      >
        {/* Ambient shade-matched background aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-[background] duration-500 ease-out"
          style={{
            background: `radial-gradient(ellipse at 30% 50%, ${
              SHADE_GLOWS[selectedShade.id] ?? 'transparent'
            }, transparent 60%)`,
          }}
        />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Layered crossfading portrait stack for zero-flash silky transitions */}
          <div
            ref={portraitWrapRef}
            className="lg:col-span-6 order-2 lg:order-1 gpu-layer"
          >
            <div className="relative w-full max-w-lg mx-auto aspect-[3/4] rounded-md overflow-hidden border border-outline-variant bg-dark-surface shadow-[0_24px_56px_rgba(36,16,47,0.18)]">
              {HAIR_SHADES.map((shade, idx) => {
                const isActive = idx === currentIdx;
                return (
                  <div
                    key={shade.id}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 z-0 pointer-events-none'
                    }`}
                  >
                    <SafeImage
                      src={shade.image}
                      alt={`${shade.name} hair colour preview`}
                      fallbackLabel={shade.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                );
              })}

              {/* Top quiet shade counter */}
              <div className="pointer-events-none absolute top-3.5 left-3.5 z-20 rounded-full bg-dark-surface/80 backdrop-blur-sm px-3.5 py-1.5 font-label text-xs font-semibold tabular-nums text-on-dark-surface">
                {String(currentIdx + 1).padStart(2, '0')} / {String(HAIR_SHADES.length).padStart(2, '0')}
              </div>

              {/* Mobile overlay info bar */}
              <div className="lg:hidden absolute bottom-3 left-3 right-3 z-20 rounded-sm bg-dark-surface/95 p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-headline font-semibold text-xl text-on-dark-surface truncate">
                    {selectedShade.name}
                  </p>
                  <p className="font-body text-xs text-on-dark-surface-variant truncate">
                    {selectedShade.note}
                  </p>
                </div>
                <button
                  type="button"
                  onPointerDown={triggerRipple}
                  onClick={() => onBookShade(selectedShade)}
                  className="ripple-btn rounded-full bg-secondary text-on-secondary px-4 py-2 font-label text-xs font-semibold uppercase tracking-[0.06em] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Book Shade
                </button>
              </div>
            </div>
          </div>

          {/* Right: Heading + Swatch picker + Active summary */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-secondary">
                  Colour Studio
                </span>
                {isDesktop && !reduced && lockedIndex !== null && (
                  <button
                    type="button"
                    onClick={() => setLockedIndex(null)}
                    className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-secondary hover:text-primary transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Resume scroll tour</span>
                  </button>
                )}
              </div>
              <h2 className="font-headline font-semibold text-[clamp(1.85rem,4vw,3rem)] leading-[1.12] tracking-[-0.015em] text-on-surface text-balance">
                Try a Signature Shade
              </h2>
              <p className="font-body text-base md:text-lg leading-relaxed text-on-surface-variant text-pretty max-w-lg">
                {isDesktop && !reduced
                  ? 'Scroll down to cycle through our four gloss finishes, or tap any swatch to lock it in.'
                  : 'Select a tone to preview our custom gloss and balayage finishes under studio light.'}
              </p>
            </div>

            {/* 4-column compact swatches on mobile, 2x2 detailed grid on desktop */}
            <div className="grid grid-cols-4 sm:grid-cols-2 gap-2.5 sm:gap-4">
              {HAIR_SHADES.map((shade, idx) => {
                const active = currentIdx === idx;
                return (
                  <button
                    key={shade.id}
                    type="button"
                    onClick={() => handleSelectShade(idx)}
                    aria-pressed={active}
                    className={`flex flex-col sm:flex-row items-center gap-2 sm:gap-4 p-2.5 sm:p-4 rounded-md bg-surface-container text-center sm:text-left transition-all duration-200 cursor-pointer ${
                      active
                        ? 'border-2 border-secondary shadow-[0_10px_24px_rgba(163,44,129,0.16)] -translate-y-0.5'
                        : 'border border-outline-variant hover:border-primary/50'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-outline-variant shrink-0 transition-transform duration-300 ${
                        active ? 'scale-110' : ''
                      }`}
                      style={{ backgroundColor: shade.swatchColor }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-headline font-semibold text-sm sm:text-lg text-on-surface leading-tight truncate">
                        <span className="hidden sm:inline">{shade.name}</span>
                        <span className="sm:hidden">{shade.shortName}</span>
                      </p>
                      <p className="hidden sm:block font-body text-sm text-on-surface-variant truncate">
                        {shade.shortNote}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Scroll progress track for the 4-shade tour */}
            {isDesktop && !reduced && (
              <div className="hidden lg:flex items-center gap-2" aria-hidden="true">
                {HAIR_SHADES.map((shade, idx) => (
                  <div
                    key={shade.id}
                    className="h-1 flex-1 rounded-full bg-surface-container-high overflow-hidden"
                  >
                    <div
                      ref={(el) => {
                        barRefs.current[idx] = el;
                      }}
                      className="h-full bg-secondary origin-left gpu-layer"
                      style={{ transform: `scaleX(${idx === 0 ? 1 : 0})` }}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Desktop active shade booking bar */}
            <div className="hidden lg:flex rounded-md bg-surface-container border border-outline-variant p-6 items-center justify-between gap-4">
              <div>
                <p className="font-headline font-semibold text-2xl text-on-surface">
                  {selectedShade.name}
                </p>
                <p className="font-body text-sm text-on-surface-variant">{selectedShade.note}</p>
              </div>
              <button
                ref={ctaMagnetic.ref}
                onPointerMove={ctaMagnetic.onPointerMove}
                onPointerLeave={ctaMagnetic.onPointerLeave}
                onPointerDown={triggerRipple}
                type="button"
                onClick={() => onBookShade(selectedShade)}
                className="ripple-btn rounded-full bg-secondary text-on-secondary px-6 py-3 font-label text-sm font-semibold uppercase tracking-[0.06em] hover:bg-[#b53790] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Book This Shade
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
