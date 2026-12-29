import { useRef } from 'react';
import { CINEMA_IMAGES, HAIR_SHADES, SERVICES, type SalonService } from '../data/salonData';
import { SafeImage } from './SafeImage';
import { useReducedMotion, useSectionScrub } from '../hooks/useScrollChoreography';

interface ExplodedRitualStageProps {
  onOpenService: (service: SalonService) => void;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

interface FloatingLayer {
  id: string;
  label: string;
  detail: string;
  image: string;
  targetX: number;
  targetY: number;
  rotateZ: number;
  rotateX: number;
  serviceId: string;
  sizeClass: string;
}

const LAYERS: FloatingLayer[] = [
  {
    id: 'layer-cut',
    label: '01 · Precision Cut',
    detail: 'Structured layering tailored to texture',
    image: SERVICES[0].image,
    targetX: -28,
    targetY: -118,
    rotateZ: -9,
    rotateX: 12,
    serviceId: 'signature-haircut',
    sizeClass: 'w-32 sm:w-40 md:w-48 aspect-[4/3]',
  },
  {
    id: 'layer-colour',
    label: '02 · Orchid Pigment',
    detail: 'Ammonia-free gloss & balayage tone',
    image: HAIR_SHADES[1].image,
    targetX: 28,
    targetY: -110,
    rotateZ: 8,
    rotateX: 10,
    serviceId: 'balayage-colour',
    sizeClass: 'w-28 sm:w-36 md:w-44 aspect-[3/4]',
  },
  {
    id: 'layer-gloss',
    label: '03 · Honey Balayage',
    detail: 'Sunlit dimensional reflection',
    image: HAIR_SHADES[2].image,
    targetX: 0,
    targetY: -18,
    rotateZ: 0,
    rotateX: 6,
    serviceId: 'balayage-colour',
    sizeClass: 'w-32 sm:w-44 md:w-52 aspect-[4/3]',
  },
  {
    id: 'layer-facial',
    label: '04 · Yuzu Hydration',
    detail: 'Vitamin-rich botanical skin glow',
    image: SERVICES[2].image,
    targetX: -26,
    targetY: 112,
    rotateZ: 6,
    rotateX: -8,
    serviceId: 'yuzu-facial',
    sizeClass: 'w-28 sm:w-40 md:w-44 aspect-[4/3]',
  },
  {
    id: 'layer-makeup',
    label: '05 · Copper Finish',
    detail: 'Camera-ready warmth & lustre',
    image: HAIR_SHADES[3].image,
    targetX: 26,
    targetY: 116,
    rotateZ: -7,
    rotateX: -10,
    serviceId: 'hd-makeup',
    sizeClass: 'w-28 sm:w-36 md:w-44 aspect-[3/4]',
  },
];

export function ExplodedRitualStage({ onOpenService }: ExplodedRitualStageProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  const auraRef = useRef<HTMLDivElement | null>(null);
  const topRibbonRef = useRef<HTMLDivElement | null>(null);
  const botRibbonRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const layerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const cap1Ref = useRef<HTMLDivElement | null>(null);
  const cap2Ref = useRef<HTMLDivElement | null>(null);
  const cap3Ref = useRef<HTMLDivElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);

  useSectionScrub(
    sectionRef,
    ({ sticky }) => {
      if (reduced) return;
      const p = sticky;
      const split = smoothstep(0.14, 0.56, p);
      const explode = smoothstep(0.26, 0.78, p);

      if (auraRef.current) {
        auraRef.current.style.opacity = (0.35 + explode * 0.65).toFixed(3);
        auraRef.current.style.transform = `scale(${(0.85 + explode * 0.3).toFixed(3)})`;
      }

      LAYERS.forEach((layer, idx) => {
        const el = layerRefs.current[idx];
        if (!el) return;
        const drift = Math.sin(p * Math.PI * 2 + idx * 1.1) * 7 * explode;
        const tx = layer.targetX * explode;
        const ty = layer.targetY * explode + drift;
        const scale = 0.5 + explode * 0.5;
        const opacity = smoothstep(0.22 + idx * 0.03, 0.48 + idx * 0.03, p);
        const tz = explode * (idx % 2 === 0 ? 45 : 15);

        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = opacity > 0.4 ? 'auto' : 'none';
        el.style.transform = `translate3d(${tx.toFixed(2)}vw, ${ty.toFixed(1)}px, ${tz.toFixed(
          1,
        )}px) scale(${scale.toFixed(4)}) rotateZ(${(layer.rotateZ * explode).toFixed(
          2,
        )}deg) rotateX(${(layer.rotateX * explode).toFixed(2)}deg)`;
      });

      const ribbonOpacity = 1 - smoothstep(0.84, 0.98, p) * 0.35;
      if (topRibbonRef.current) {
        topRibbonRef.current.style.opacity = ribbonOpacity.toFixed(3);
        topRibbonRef.current.style.transform = `translate3d(${(-split * 6).toFixed(2)}%, ${(
          -split * 185
        ).toFixed(1)}px, 0) rotateZ(${(-split * 5.2).toFixed(2)}deg) scale(${(
          1 -
          split * 0.08
        ).toFixed(4)})`;
      }
      if (botRibbonRef.current) {
        botRibbonRef.current.style.opacity = ribbonOpacity.toFixed(3);
        botRibbonRef.current.style.transform = `translate3d(${(split * 6).toFixed(2)}%, ${(
          split * 185
        ).toFixed(1)}px, 0) rotateZ(${(split * 5.2).toFixed(2)}deg) scale(${(
          1 -
          split * 0.08
        ).toFixed(4)})`;
      }

      if (titleRef.current) {
        const titleOp = 1 - smoothstep(0.08, 0.28, p);
        titleRef.current.style.opacity = titleOp.toFixed(3);
        titleRef.current.style.transform = `scale(${(1 + split * 0.14).toFixed(4)})`;
      }

      const c1 = 1 - smoothstep(0.2, 0.36, p);
      const c2 = smoothstep(0.32, 0.5, p) * (1 - smoothstep(0.76, 0.88, p));
      const c3 = smoothstep(0.76, 0.9, p);
      if (cap1Ref.current) {
        cap1Ref.current.style.opacity = c1.toFixed(3);
        cap1Ref.current.style.transform = `translate3d(0, ${((1 - c1) * 14).toFixed(1)}px, 0)`;
      }
      if (cap2Ref.current) {
        cap2Ref.current.style.opacity = c2.toFixed(3);
        cap2Ref.current.style.transform = `translate3d(0, ${((1 - c2) * 14).toFixed(1)}px, 0)`;
      }
      if (cap3Ref.current) {
        cap3Ref.current.style.opacity = c3.toFixed(3);
        cap3Ref.current.style.transform = `translate3d(0, ${((1 - c3) * 14).toFixed(1)}px, 0)`;
      }

      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${Math.max(0.05, p).toFixed(4)})`;
      }
    },
    0.13,
  );

  const handleLayerClick = (serviceId: string) => {
    const found = SERVICES.find((s) => s.id === serviceId);
    if (found) onOpenService(found);
  };

  if (reduced) {
    return (
      <section className="bg-[#16081E] text-on-dark-surface py-16 px-5 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col gap-6">
          <div>
            <p className="font-label text-xs uppercase tracking-[0.12em] text-secondary-container">
              The Layers
            </p>
            <h2 className="font-display font-semibold text-3xl md:text-5xl text-pure-white">
              Inside Every Ritual
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {LAYERS.map((layer) => (
              <button
                key={layer.id}
                type="button"
                onClick={() => handleLayerClick(layer.serviceId)}
                className="text-left rounded-md overflow-hidden border border-primary-container bg-dark-surface-container cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={layer.image}
                    alt={layer.label}
                    fallbackLabel={layer.label}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-3">
                  <p className="font-label text-xs font-semibold text-pure-white">{layer.label}</p>
                  <p className="font-body text-xs text-on-dark-surface-variant mt-0.5">
                    {layer.detail}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="ritual-layers"
      aria-label="Signature ritual exploded layers showcase"
      className="relative bg-[#16081E] text-on-dark-surface h-[240vh]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center gpu-layer">
        {/* Static radial gradient animated solely via GPU opacity + scale */}
        <div
          ref={auraRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(194, 71, 155, 0.3), transparent 70%)',
            opacity: 0.35,
          }}
        />

        <div
          className="relative w-full max-w-6xl mx-auto px-4 flex items-center justify-center"
          style={{ perspective: '1200px' }}
        >
          <div className="relative w-full h-[360px] md:h-[460px] flex items-center justify-center">
            {LAYERS.map((layer, idx) => (
              <button
                key={layer.id}
                ref={(el) => {
                  layerRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => handleLayerClick(layer.serviceId)}
                style={{ opacity: 0, pointerEvents: 'none' }}
                className={`group absolute ${layer.sizeClass} rounded-md overflow-hidden border border-secondary-container/45 bg-dark-surface shadow-[0_20px_48px_rgba(0,0,0,0.6)] will-change-transform gpu-layer cursor-pointer z-20 transition-colors hover:border-orchid`}
              >
                <SafeImage
                  src={layer.image}
                  alt={layer.label}
                  fallbackLabel={layer.label}
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 p-2 sm:p-2.5 bg-gradient-to-t from-[#16081E]/95 via-[#16081E]/65 to-transparent text-left">
                  <p className="font-label text-[10px] sm:text-xs font-semibold text-pure-white truncate">
                    {layer.label}
                  </p>
                </div>
              </button>
            ))}

            <div
              ref={topRibbonRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[220px] sm:h-[300px] md:h-[360px] will-change-transform gpu-layer z-10"
              style={{ clipPath: 'inset(0 0 50% 0)' }}
            >
              <SafeImage
                src={CINEMA_IMAGES.gloss}
                alt=""
                className="w-full h-full object-cover rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
              />
            </div>

            <div
              ref={botRibbonRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[220px] sm:h-[300px] md:h-[360px] will-change-transform gpu-layer z-10"
              style={{ clipPath: 'inset(50% 0 0 0)' }}
            >
              <SafeImage
                src={CINEMA_IMAGES.gloss}
                alt=""
                className="w-full h-full object-cover rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
              />
            </div>

            <div
              ref={titleRef}
              className="pointer-events-none absolute z-30 text-center px-4 will-change-transform"
            >
              <h2 className="font-display font-semibold text-[clamp(2.25rem,6vw,4.75rem)] leading-none tracking-[-0.02em] text-pure-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.8)]">
                Kurlz &amp; Kutz
              </h2>
              <p className="mt-2 font-body text-xs sm:text-sm text-secondary-container">
                Scroll to separate the layers of every ritual
              </p>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-10 md:bottom-14 left-5 md:left-12 right-5 z-30 max-w-sm">
          <div className="relative min-h-[72px]">
            <div ref={cap1Ref} className="absolute inset-x-0 bottom-0 will-change-transform">
              <p className="font-display font-semibold text-2xl md:text-3xl text-pure-white">
                The silk.
              </p>
              <p className="font-body text-xs md:text-sm text-on-dark-surface-variant mt-1">
                Healthy hair begins with moisture, balance, and thoughtful craft.
              </p>
            </div>
            <div
              ref={cap2Ref}
              className="absolute inset-x-0 bottom-0 opacity-0 will-change-transform"
            >
              <p className="font-display font-semibold text-2xl md:text-3xl text-pure-white">
                The layers.
              </p>
              <p className="font-body text-xs md:text-sm text-on-dark-surface-variant mt-1">
                Precision cut, orchid pigment, honey gloss, yuzu glow, and warmth.
              </p>
            </div>
            <div
              ref={cap3Ref}
              className="absolute inset-x-0 bottom-0 opacity-0 will-change-transform"
            >
              <p className="font-display font-semibold text-2xl md:text-3xl text-pure-white">
                The finish.
              </p>
              <p className="font-body text-xs md:text-sm text-on-dark-surface-variant mt-1">
                Tap any floating layer to inspect details and reserve your slot.
              </p>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:flex items-center gap-3 absolute bottom-12 right-12 z-30"
        >
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.12em] text-on-dark-surface-variant">
            Ritual Anatomy
          </span>
          <div className="w-24 h-px bg-white/25 overflow-hidden">
            <div
              ref={barFillRef}
              className="h-full bg-orchid origin-left will-change-transform"
              style={{ transform: 'scaleX(0.05)' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
