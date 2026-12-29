import { useRef } from 'react';
import { CINEMA_IMAGES, SALON_INFO } from '../data/salonData';
import { SafeImage } from './SafeImage';
import {
  smoothScrollTo,
  useReducedMotion,
  useSectionScrub,
} from '../hooks/useScrollChoreography';

interface Scene {
  id: string;
  take: string;
  label: string;
  titleLines: string[];
  caption: string;
  image: string;
  alt: string;
}

const SCENES: Scene[] = [
  {
    id: 'sanctuary',
    take: 'Take 01 — The Sanctuary',
    label: 'The Sanctuary',
    titleLines: ['Kurlz', '& Kutz.'],
    caption: 'Scroll to walk through. The camera never cuts.',
    image: CINEMA_IMAGES.sanctuary,
    alt: 'Kurlz & Kutz twilight salon sanctuary interior',
  },
  {
    id: 'doors',
    take: 'Take 02 — The Studio',
    label: 'The Studio',
    titleLines: ['Every chair', 'opens to calm.'],
    caption: 'Walnut doors, warm backlit arches, tailored unisex care.',
    image: CINEMA_IMAGES.doors,
    alt: 'View through walnut doors into glowing arched styling mirrors',
  },
  {
    id: 'finish',
    take: 'Take 03 — The Finish',
    label: 'The Finish',
    titleLines: ['Precision,', 'colour & shine.'],
    caption: `${SALON_INFO.locationBadge} · Crafted daily, 10 AM – 8 PM.`,
    image: CINEMA_IMAGES.gloss,
    alt: 'Silky dark wavy hair catching orchid studio sheen',
  },
];

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function CinematicSalonWalkthrough() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  const img1Ref = useRef<HTMLDivElement | null>(null);
  const img2Ref = useRef<HTMLDivElement | null>(null);
  const img3Ref = useRef<HTMLDivElement | null>(null);

  const head1Ref = useRef<HTMLDivElement | null>(null);
  const head2Ref = useRef<HTMLDivElement | null>(null);
  const head2TopRef = useRef<HTMLHeadingElement | null>(null);
  const head2BotRef = useRef<HTMLHeadingElement | null>(null);
  const head3Ref = useRef<HTMLDivElement | null>(null);

  const topTakeRef = useRef<HTMLSpanElement | null>(null);
  const bottomTakeRef = useRef<HTMLSpanElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const barDotRef = useRef<HTMLSpanElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);

  useSectionScrub(
    sectionRef,
    ({ sticky }) => {
      if (reduced) return;
      const p = sticky;

      const op1 = 1 - smoothstep(0.28, 0.42, p);
      const op2 = smoothstep(0.26, 0.4, p) * (1 - smoothstep(0.64, 0.78, p));
      const op3 = smoothstep(0.62, 0.76, p);

      if (img1Ref.current) {
        const s = 1.0 + p * 0.4;
        const x = -p * 2.5;
        img1Ref.current.style.opacity = op1.toFixed(3);
        img1Ref.current.style.transform = `scale(${s.toFixed(4)}) translate3d(${x.toFixed(2)}%, 0, 0)`;
      }
      if (img2Ref.current) {
        const s = 0.96 + clamp01((p - 0.15) / 0.65) * 0.42;
        const y = (p - 0.45) * -3.5;
        img2Ref.current.style.opacity = op2.toFixed(3);
        img2Ref.current.style.transform = `scale(${s.toFixed(4)}) translate3d(0, ${y.toFixed(2)}%, 0)`;
      }
      if (img3Ref.current) {
        const s = 1.0 + clamp01((p - 0.55) / 0.45) * 0.18;
        const x = (p - 0.75) * 3.0;
        img3Ref.current.style.opacity = op3.toFixed(3);
        img3Ref.current.style.transform = `scale(${s.toFixed(4)}) translate3d(${x.toFixed(2)}%, 0, 0)`;
      }

      if (head1Ref.current) {
        head1Ref.current.style.opacity = op1.toFixed(3);
        head1Ref.current.style.transform = `translate3d(0, ${((1 - op1) * 30).toFixed(1)}px, 0)`;
      }

      const s2Enter = smoothstep(0.3, 0.46, p);
      const s2Exit = smoothstep(0.6, 0.72, p);
      const sliceGap = (1 - s2Enter) * 24 + s2Exit * 18;
      if (head2Ref.current) head2Ref.current.style.opacity = op2.toFixed(3);
      if (head2TopRef.current) {
        head2TopRef.current.style.transform = `translate3d(${(-sliceGap).toFixed(1)}px, 0, 0)`;
      }
      if (head2BotRef.current) {
        head2BotRef.current.style.transform = `translate3d(${sliceGap.toFixed(1)}px, 0, 0)`;
      }

      if (head3Ref.current) {
        head3Ref.current.style.opacity = op3.toFixed(3);
        head3Ref.current.style.transform = `translate3d(0, ${((1 - op3) * 30).toFixed(1)}px, 0)`;
      }

      const takeLabel = SCENES[p < 0.34 ? 0 : p < 0.68 ? 1 : 2].take;
      if (topTakeRef.current && topTakeRef.current.textContent !== takeLabel) {
        topTakeRef.current.textContent = takeLabel;
      }
      if (bottomTakeRef.current && bottomTakeRef.current.textContent !== takeLabel) {
        bottomTakeRef.current.textContent = takeLabel;
      }
      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${Math.max(0.03, p).toFixed(4)})`;
      }
      if (barDotRef.current) {
        barDotRef.current.style.left = `${(p * 100).toFixed(2)}%`;
      }
      if (pctRef.current) {
        const pct = `${Math.round(p * 100)}%`;
        if (pctRef.current.textContent !== pct) pctRef.current.textContent = pct;
      }
    },
    0.13,
  );

  const jumpToProgress = (target: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const topAbs = window.scrollY + el.getBoundingClientRect().top;
    const span = Math.max(el.offsetHeight - window.innerHeight, 1);
    smoothScrollTo(topAbs + span * target);
  };

  if (reduced) {
    return (
      <section
        aria-label="Inside Kurlz & Kutz"
        className="relative bg-dark-surface py-14 px-5 md:px-8"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {SCENES.map((scene) => (
            <div
              key={scene.id}
              className="relative rounded-md overflow-hidden aspect-[16/10] border border-primary-container"
            >
              <SafeImage
                src={scene.image}
                alt={scene.alt}
                fallbackLabel={scene.label}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16081E]/90 via-[#16081E]/25 to-transparent p-5 flex flex-col justify-end">
                <p className="font-label text-xs uppercase tracking-[0.08em] text-secondary-container">
                  {scene.take}
                </p>
                <p className="font-display font-semibold text-2xl text-on-dark-surface">
                  {scene.titleLines.join(' ')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="walkthrough"
      aria-label="Cinematic salon walkthrough"
      className="relative bg-[#120618] h-[280vh] md:h-[320vh]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#120618] gpu-layer">
        <div ref={img1Ref} className="absolute inset-0 will-change-transform gpu-layer">
          <SafeImage
            src={SCENES[0].image}
            alt={SCENES[0].alt}
            fallbackLabel="The Sanctuary"
            fetchPriority="high"
            className="w-full h-full object-cover"
          />
        </div>

        <div
          ref={img2Ref}
          className="absolute inset-0 opacity-0 will-change-transform gpu-layer"
        >
          <SafeImage
            src={SCENES[1].image}
            alt={SCENES[1].alt}
            fallbackLabel="The Studio"
            className="w-full h-full object-cover"
          />
        </div>

        <div
          ref={img3Ref}
          className="absolute inset-0 opacity-0 will-change-transform gpu-layer"
        >
          <SafeImage
            src={SCENES[2].image}
            alt={SCENES[2].alt}
            fallbackLabel="The Finish"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Measured vignette scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,transparent_22%,rgba(18,6,24,0.8)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#120618]/92 via-[#120618]/45 to-transparent"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 hidden md:flex items-center text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-on-dark-surface/75"
        >
          <span ref={topTakeRef}>{SCENES[0].take}</span>
        </div>

        <div className="relative z-10 h-full max-w-7xl mx-auto px-5 md:px-10 pb-20 md:pb-24 flex flex-col justify-end">
          <div className="relative min-h-[150px] md:min-h-[210px] max-w-3xl">
            <div ref={head1Ref} className="absolute inset-x-0 bottom-0 will-change-transform">
              <p className="font-label text-xs uppercase tracking-[0.14em] text-secondary-container mb-2">
                Vijayanagar 2nd Stage · Mysuru
              </p>
              <h2 className="font-display font-semibold uppercase text-[clamp(2.75rem,8vw,6rem)] leading-[0.94] tracking-[-0.025em] text-pure-white">
                {SCENES[0].titleLines[0]}
                <br />
                {SCENES[0].titleLines[1]}
              </h2>
              <p className="mt-3 font-body text-sm md:text-base text-on-dark-surface-variant">
                {SCENES[0].caption}
              </p>
            </div>

            <div
              ref={head2Ref}
              className="absolute inset-x-0 bottom-0 opacity-0 will-change-transform pointer-events-none"
            >
              <p className="font-label text-xs uppercase tracking-[0.14em] text-secondary-container mb-2">
                Step Through
              </p>
              <div className="relative">
                <h2
                  ref={head2TopRef}
                  aria-hidden="true"
                  className="font-display font-semibold uppercase text-[clamp(2.25rem,6.5vw,5rem)] leading-[0.96] tracking-[-0.025em] text-pure-white will-change-transform"
                  style={{ clipPath: 'inset(0 0 50% 0)' }}
                >
                  {SCENES[1].titleLines[0]}
                  <br />
                  {SCENES[1].titleLines[1]}
                </h2>
                <h2
                  ref={head2BotRef}
                  className="absolute inset-0 font-display font-semibold uppercase text-[clamp(2.25rem,6.5vw,5rem)] leading-[0.96] tracking-[-0.025em] text-pure-white will-change-transform"
                  style={{ clipPath: 'inset(50% 0 0 0)' }}
                >
                  {SCENES[1].titleLines[0]}
                  <br />
                  {SCENES[1].titleLines[1]}
                </h2>
              </div>
              <p className="mt-3 font-body text-sm md:text-base text-on-dark-surface-variant">
                {SCENES[1].caption}
              </p>
            </div>

            <div
              ref={head3Ref}
              className="absolute inset-x-0 bottom-0 opacity-0 will-change-transform pointer-events-none"
            >
              <p className="font-label text-xs uppercase tracking-[0.14em] text-secondary-container mb-2">
                Signature Craft
              </p>
              <h2 className="font-display font-semibold uppercase text-[clamp(2.25rem,6.5vw,5rem)] leading-[0.96] tracking-[-0.025em] text-pure-white">
                {SCENES[2].titleLines[0]}
                <br />
                {SCENES[2].titleLines[1]}
              </h2>
              <p className="mt-3 font-body text-sm md:text-base text-on-dark-surface-variant">
                {SCENES[2].caption}
              </p>
            </div>
          </div>

          <div className="mt-8 md:mt-10 flex items-center gap-4">
            <span
              ref={bottomTakeRef}
              className="font-label text-[11px] font-semibold uppercase tracking-[0.12em] text-on-dark-surface/85 whitespace-nowrap"
            >
              {SCENES[0].take}
            </span>
            <div className="relative h-px flex-1 max-w-md bg-white/25">
              <div
                ref={barFillRef}
                className="h-full bg-orchid origin-left will-change-transform"
                style={{ transform: 'scaleX(0.03)' }}
              />
              <span
                ref={barDotRef}
                aria-hidden="true"
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-secondary-container shadow-[0_0_12px_#C2479B]"
                style={{ left: '0%' }}
              />
              {[0.05, 0.5, 0.92].map((mark, idx) => (
                <button
                  key={SCENES[idx].id}
                  type="button"
                  onClick={() => jumpToProgress(mark)}
                  aria-label={`Jump to ${SCENES[idx].take}`}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full cursor-pointer"
                  style={{ left: `${mark * 100}%` }}
                />
              ))}
            </div>
            <span
              ref={pctRef}
              className="hidden sm:inline font-label text-[11px] font-semibold tabular-nums text-on-dark-surface-variant"
            >
              0%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
