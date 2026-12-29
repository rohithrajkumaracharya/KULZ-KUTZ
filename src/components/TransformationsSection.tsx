import { useRef, useState } from 'react';
import { GripVertical, RotateCcw } from 'lucide-react';
import { TRANSFORM_IMAGES } from '../data/salonData';
import { SafeImage } from './SafeImage';
import { triggerRipple, useMagneticButton } from '../utils/interactions';
import { useReducedMotion, useSectionScrub } from '../hooks/useScrollChoreography';

interface TransformationsSectionProps {
  onBookSmoothing: () => void;
}

export function TransformationsSection({ onBookSmoothing }: TransformationsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const frameWrapRef = useRef<HTMLDivElement | null>(null);
  const beforeClipRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const pctLabelRef = useRef<HTMLSpanElement | null>(null);
  const rangeInputRef = useRef<HTMLInputElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);

  const [manualValue, setManualValue] = useState<number | null>(null);
  const manualRef = useRef<number | null>(null);
  manualRef.current = manualValue;

  const ctaMagnetic = useMagneticButton<HTMLButtonElement>();
  const reduced = useReducedMotion();

  const applyWipe = (val: number) => {
    const clamped = Math.min(95, Math.max(5, val));
    const afterPct = Math.round(100 - clamped);
    if (beforeClipRef.current) {
      beforeClipRef.current.style.clipPath = `inset(0 ${(100 - clamped).toFixed(2)}% 0 0)`;
    }
    if (handleRef.current) {
      handleRef.current.style.left = `${clamped.toFixed(2)}%`;
    }
    if (barFillRef.current) {
      barFillRef.current.style.transform = `scaleX(${(afterPct / 100).toFixed(4)})`;
    }
    if (pctLabelRef.current) {
      const txt = `${afterPct}% Gloss Finish`;
      if (pctLabelRef.current.textContent !== txt) pctLabelRef.current.textContent = txt;
    }
    if (rangeInputRef.current && manualRef.current === null) {
      rangeInputRef.current.value = String(Math.round(clamped));
    }
  };

  useSectionScrub(
    sectionRef,
    ({ through, sticky }) => {
      if (reduced) {
        applyWipe(manualRef.current ?? 50);
        return;
      }

      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(0, ${((through - 0.5) * 80).toFixed(
          1,
        )}px, 0) scale(${(0.88 + through * 0.24).toFixed(3)})`;
      }
      if (copyRef.current) {
        copyRef.current.style.transform = `translate3d(0, ${((0.5 - through) * 28).toFixed(1)}px, 0)`;
      }
      if (frameWrapRef.current) {
        const s = 0.96 + Math.sin(Math.min(1, Math.max(0, sticky + 0.35)) * Math.PI) * 0.04;
        frameWrapRef.current.style.transform = `translate3d(0, ${((through - 0.5) * 24).toFixed(
          1,
        )}px, 0) scale(${s.toFixed(4)})`;
      }

      if (manualRef.current !== null) {
        applyWipe(manualRef.current);
      } else {
        const scrollVal = 90 - Math.min(Math.max((through - 0.18) / 0.56, 0), 1) * 78;
        applyWipe(scrollVal);
      }
    },
    0.14,
  );

  return (
    <section
      ref={sectionRef}
      id="transformations"
      className="relative bg-dark-surface text-on-dark-surface py-16 md:py-24 overflow-hidden"
    >
      {/* Pure radial gradient instead of heavy animated blur-3xl */}
      <div
        ref={auraRef}
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/2 -mt-[260px] w-[520px] h-[520px] rounded-full will-change-transform gpu-layer"
        style={{
          background:
            'radial-gradient(circle, rgba(194, 71, 155, 0.22) 0%, rgba(194, 71, 155, 0) 68%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div ref={copyRef} className="lg:col-span-5 flex flex-col gap-5 will-change-transform">
          <span className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-secondary-container">
            Real Results
          </span>
          <h2 className="font-headline font-semibold text-[clamp(1.85rem,4vw,3rem)] leading-[1.12] tracking-[-0.015em] text-on-dark-surface text-balance">
            Before &amp; After
          </h2>
          <p className="font-body text-base md:text-lg leading-relaxed text-on-dark-surface-variant text-pretty max-w-md">
            Keep scrolling to watch the keratin gloss finish sweep across the frame, or drag the
            divider yourself to compare every strand.
          </p>

          <div className="flex flex-col gap-2 pt-1 max-w-sm">
            <div className="flex items-center justify-between text-xs font-label font-semibold uppercase tracking-[0.06em] text-on-dark-surface-variant">
              <span>{manualValue !== null ? 'Manual Compare' : 'Scroll Reveal'}</span>
              <span ref={pctLabelRef} className="text-secondary-container tabular-nums">
                50% Gloss Finish
              </span>
            </div>
            <div className="h-1 w-full rounded-full bg-primary-container overflow-hidden">
              <div
                ref={barFillRef}
                className="h-full bg-orchid origin-left will-change-transform"
                style={{ transform: 'scaleX(0.5)' }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              ref={ctaMagnetic.ref}
              onPointerMove={ctaMagnetic.onPointerMove}
              onPointerLeave={ctaMagnetic.onPointerLeave}
              onPointerDown={triggerRipple}
              type="button"
              onClick={onBookSmoothing}
              className="ripple-btn inline-flex items-center justify-center rounded-full bg-secondary text-on-secondary px-7 py-3.5 font-label text-sm font-semibold uppercase tracking-[0.06em] hover:bg-[#b53790] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Smoothing Ritual
            </button>

            {manualValue !== null && !reduced && (
              <button
                type="button"
                onClick={() => setManualValue(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary-container px-4 py-3 font-label text-xs font-semibold uppercase tracking-[0.06em] text-on-dark-surface-variant hover:border-orchid hover:text-on-dark-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sync with scroll</span>
              </button>
            )}
          </div>
        </div>

        <div ref={frameWrapRef} className="lg:col-span-7 will-change-transform">
          <div className="relative w-full max-w-xl mx-auto aspect-[3/4] rounded-md overflow-hidden border border-primary-container select-none touch-none bg-dark-surface-container shadow-[0_24px_64px_rgba(0,0,0,0.35)]">
            <SafeImage
              src={TRANSFORM_IMAGES.after}
              alt="After keratin gloss treatment"
              fallbackLabel="After Gloss Finish"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              ref={beforeClipRef}
              className="absolute inset-0 overflow-hidden will-change-[clip-path]"
              style={{ clipPath: 'inset(0 50% 0 0)' }}
            >
              <SafeImage
                src={TRANSFORM_IMAGES.before}
                alt="Before salon treatment"
                fallbackLabel="Before Treatment"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>

            <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-dark-surface/90 px-4 py-1.5 font-label text-xs font-semibold uppercase tracking-[0.08em] text-on-dark-surface">
              Before
            </span>
            <span className="pointer-events-none absolute top-4 right-4 rounded-full bg-secondary px-4 py-1.5 font-label text-xs font-semibold uppercase tracking-[0.08em] text-on-secondary">
              After
            </span>

            <div
              ref={handleRef}
              className="absolute inset-y-0 -translate-x-1/2 w-0.5 bg-pure-white pointer-events-none flex items-center justify-center will-change-[left]"
              style={{ left: '50%' }}
              aria-hidden="true"
            >
              <div className="w-11 h-11 rounded-full bg-secondary text-on-secondary border-2 border-pure-white flex items-center justify-center shadow-lg">
                <GripVertical className="w-5 h-5" />
              </div>
            </div>

            <input
              ref={rangeInputRef}
              type="range"
              min={5}
              max={95}
              defaultValue={50}
              onChange={(e) => {
                const next = Number(e.target.value);
                setManualValue(next);
                applyWipe(next);
              }}
              aria-label="Before and after comparison slider"
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
