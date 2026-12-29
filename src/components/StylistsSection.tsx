import { useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { STYLISTS, type Stylist } from '../data/salonData';
import { SafeImage } from './SafeImage';
import { triggerRipple } from '../utils/interactions';
import { useReducedMotion, useSectionScrub } from '../hooks/useScrollChoreography';

interface StylistsSectionProps {
  onSelectStylist: (stylist: Stylist) => void;
}

interface TiltState {
  rx: number;
  ry: number;
  active: boolean;
}

const COLUMN_MULTIPLIERS = [34, -40, 26];

function StylistCard({
  stylist,
  wrapperRef,
  isPlaying,
  onToggleReel,
  onSelectStylist,
}: {
  stylist: Stylist;
  wrapperRef: (el: HTMLDivElement | null) => void;
  isPlaying: boolean;
  onToggleReel: () => void;
  onSelectStylist: (stylist: Stylist) => void;
}) {
  const [tilt, setTilt] = useState<TiltState>({ rx: 0, ry: 0, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 7, ry: px * 7, active: true });
  };

  const handlePointerLeave = () => setTilt({ rx: 0, ry: 0, active: false });

  return (
    <div ref={wrapperRef} className="gpu-layer">
      <article
        role="button"
        tabIndex={0}
        aria-pressed={isPlaying}
        onClick={onToggleReel}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleReel();
          }
        }}
        style={{
          transform: tilt.active
            ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
                2,
              )}deg) translateZ(6px)`
            : 'perspective(900px) rotateX(0deg) rotateY(0deg)',
          transition: tilt.active
            ? 'transform 120ms ease-out'
            : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`stylist-card sheen-hover relative rounded-md overflow-hidden border bg-dark-surface-container cursor-pointer transition-colors will-change-transform ${
          isPlaying ? 'stylist-playing border-secondary' : 'border-primary-container'
        }`}
      >
        <div className="relative aspect-[3/4] overflow-hidden bg-dark-surface">
          <SafeImage
            src={stylist.image}
            alt={stylist.imageAlt}
            fallbackLabel={stylist.name}
            loading="lazy"
            className="stylist-img w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          />

          <span
            className={`absolute top-4 right-4 rounded-full px-3.5 py-1.5 font-label text-xs font-semibold uppercase tracking-[0.06em] flex items-center gap-1.5 transition-colors ${
              isPlaying
                ? 'bg-secondary text-on-secondary'
                : 'bg-dark-surface/90 text-on-dark-surface'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{isPlaying ? 'Playing Reel' : 'Motion Reel'}</span>
          </span>

          {/* Subtle specialty caption revealed while reel plays */}
          <div
            className={`absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#24102F]/95 via-[#24102F]/70 to-transparent transition-opacity duration-300 ${
              isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <p className="font-body text-xs md:text-sm text-on-dark-surface leading-relaxed">
              {stylist.specialty}
            </p>
          </div>
        </div>

        <div className="p-5 md:p-6 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-headline font-semibold text-2xl text-on-dark-surface truncate">
              {stylist.name}
            </h3>
            <p className="font-body text-sm text-on-dark-surface-variant truncate">
              {stylist.role}
            </p>
          </div>
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              triggerRipple(e);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectStylist(stylist);
            }}
            className="ripple-btn shrink-0 rounded-full border border-outline-variant px-4 py-2 font-label text-xs font-semibold uppercase tracking-[0.06em] text-on-dark-surface hover:bg-secondary hover:border-secondary transition-colors whitespace-nowrap cursor-pointer"
          >
            Select
          </button>
        </div>
      </article>
    </div>
  );
}

export function StylistsSection({ onSelectStylist }: StylistsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const columnRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useSectionScrub(
    sectionRef,
    ({ through, enter }) => {
      if (reducedRef.current) return;
      if (headerRef.current) {
        headerRef.current.style.transform = `translate3d(0, ${((1 - enter) * 24).toFixed(1)}px, 0)`;
        headerRef.current.style.opacity = Math.min(1, 0.35 + enter * 0.65).toFixed(3);
      }
      for (let i = 0; i < STYLISTS.length; i++) {
        const col = columnRefs.current[i];
        if (!col) continue;
        const offsetY = (through - 0.5) * (COLUMN_MULTIPLIERS[i] ?? 0);
        col.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`;
      }
    },
    0.14,
  );

  const toggleReel = (id: string) => {
    setPlayingId((current) => (current === id ? null : id));
  };

  return (
    <section
      ref={sectionRef}
      id="stylists"
      className="bg-dark-surface text-on-dark-surface py-16 md:py-24 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div
          ref={headerRef}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 md:mb-12 gpu-layer"
        >
          <div className="flex flex-col gap-2">
            <span className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-secondary-container">
              Our Team
            </span>
            <h2 className="font-headline font-semibold text-[clamp(1.85rem,4vw,3rem)] leading-[1.12] tracking-[-0.015em] text-on-dark-surface text-balance">
              Meet the Stylists
            </h2>
          </div>
          <p className="font-body text-sm md:text-base text-on-dark-surface-variant">
            Tilt, hover, or tap any portrait to play their studio motion reel.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:py-6">
          {STYLISTS.map((stylist, idx) => (
            <StylistCard
              key={stylist.id}
              stylist={stylist}
              wrapperRef={(el) => {
                columnRefs.current[idx] = el;
              }}
              isPlaying={playingId === stylist.id}
              onToggleReel={() => toggleReel(stylist.id)}
              onSelectStylist={onSelectStylist}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
