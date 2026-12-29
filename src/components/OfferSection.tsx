import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { LAUNCH_OFFER } from '../data/salonData';
import { triggerRipple, useMagneticButton } from '../utils/interactions';
import { useReducedMotion, useSectionScrub } from '../hooks/useScrollChoreography';

interface OfferSectionProps {
  onClaimOffer: () => void;
}

const OFFER_STORAGE_KEY = 'kurlz_kutz_offer_deadline_v1';

function getOrCreateDeadline(): number {
  const fallback = Date.now() + 14 * 24 * 60 * 60 * 1000;
  try {
    const raw = window.localStorage.getItem(OFFER_STORAGE_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > Date.now() + 60_000) {
        return parsed;
      }
    }
    window.localStorage.setItem(OFFER_STORAGE_KEY, String(fallback));
  } catch {
    // Ignore storage unavailability
  }
  return fallback;
}

function splitTime(ms: number) {
  const safe = Math.max(0, ms);
  return {
    days: String(Math.floor(safe / 86_400_000)).padStart(2, '0'),
    hours: String(Math.floor((safe % 86_400_000) / 3_600_000)).padStart(2, '0'),
    mins: String(Math.floor((safe % 3_600_000) / 60_000)).padStart(2, '0'),
    secs: String(Math.floor((safe % 60_000) / 1_000)).padStart(2, '0'),
  };
}

export function OfferSection({ onClaimOffer }: OfferSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const blockRefs = useRef<Array<HTMLDivElement | null>>([]);
  const deadline = useMemo(() => getOrCreateDeadline(), []);
  const [timeLeft, setTimeLeft] = useState(() => splitTime(deadline - Date.now()));
  const [copiedCode, setCopiedCode] = useState(false);
  const ctaMagnetic = useMagneticButton<HTMLButtonElement>();

  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useSectionScrub(
    sectionRef,
    ({ through, enter }) => {
      if (reducedRef.current) return;
      if (spotlightRef.current) {
        const shiftPct = (through - 0.5) * 70;
        spotlightRef.current.style.transform = `translate3d(${shiftPct.toFixed(2)}%, 0, 0)`;
      }
      if (contentRef.current) {
        const s = 0.94 + Math.min(1, enter) * 0.06;
        const y = (1 - enter) * 24;
        contentRef.current.style.transform = `scale(${s.toFixed(3)}) translate3d(0, ${y.toFixed(1)}px, 0)`;
      }
      for (let i = 0; i < 4; i++) {
        const block = blockRefs.current[i];
        if (!block) continue;
        const by = Math.max(0, 1 - enter * 1.15 + i * 0.08) * 18;
        block.style.transform = `translate3d(0, ${by.toFixed(1)}px, 0)`;
      }
    },
    0.14,
  );

  const formattedEndDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(deadline));
    } catch {
      return 'Limited Time';
    }
  }, [deadline]);

  useEffect(() => {
    const tick = () => setTimeLeft(splitTime(deadline - Date.now()));
    tick();
    if (reduced) return;
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [deadline, reduced]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(LAUNCH_OFFER.code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  const blocks = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hrs', value: timeLeft.hours },
    { label: 'Min', value: timeLeft.mins },
    { label: 'Sec', value: timeLeft.secs },
  ];

  return (
    <section
      ref={sectionRef}
      id="offer"
      className="relative bg-primary-container text-on-primary-container py-16 md:py-24 overflow-hidden"
    >
      {/* Scroll-sweeping spotlight beam (GPU translate3d, zero gradient repaints) */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -inset-x-1/4 gpu-layer"
        style={{
          background:
            'radial-gradient(ellipse 35% 90% at 50% 50%, rgba(194, 71, 155, 0.30), transparent 72%)',
        }}
      />

      <div
        ref={contentRef}
        className="relative z-10 max-w-5xl mx-auto px-5 md:px-8 flex flex-col lg:flex-row items-center justify-between gap-8 text-center lg:text-left gpu-layer"
      >
        <div className="flex flex-col gap-2 items-center lg:items-start">
          <span className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-secondary-container">
            {LAUNCH_OFFER.kicker}
          </span>
          <h2 className="font-headline font-semibold text-[clamp(1.85rem,3.6vw,2.75rem)] leading-[1.12] tracking-[-0.015em] text-on-dark-surface text-balance">
            {LAUNCH_OFFER.title}
          </h2>
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 font-body text-sm md:text-base text-on-dark-surface-variant">
            <span>Ends on {formattedEndDate}</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 font-label font-semibold text-secondary-container hover:text-pure-white transition-colors cursor-pointer"
            >
              <span>Code {LAUNCH_OFFER.code}</span>
              {copiedCode ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {copiedCode && <span className="text-xs">(Copied)</span>}
            </button>
          </div>
        </div>

        <div
          className="grid grid-cols-4 gap-2 sm:gap-3 tabular-nums shrink-0 w-full max-w-sm lg:w-auto"
          aria-live="off"
        >
          {blocks.map((block, idx) => (
            <div
              key={block.label}
              ref={(el) => {
                blockRefs.current[idx] = el;
              }}
              className="lg:w-20 rounded-sm bg-dark-surface px-2 py-3 sm:p-4 border border-outline-variant/60 text-center gpu-layer shadow-[0_8px_24px_rgba(0,0,0,0.22)]"
            >
              <span className="block font-headline font-semibold text-2xl sm:text-3xl leading-none text-on-dark-surface">
                {block.value}
              </span>
              <span className="mt-1.5 block font-label text-xs font-semibold uppercase tracking-[0.08em] text-on-dark-surface-variant">
                {block.label}
              </span>
            </div>
          ))}
        </div>

        <button
          ref={ctaMagnetic.ref}
          onPointerMove={ctaMagnetic.onPointerMove}
          onPointerLeave={ctaMagnetic.onPointerLeave}
          onPointerDown={triggerRipple}
          type="button"
          onClick={onClaimOffer}
          className="shimmer-cta ripple-btn rounded-full bg-secondary text-on-secondary px-8 py-4 font-label text-sm font-semibold uppercase tracking-[0.06em] hover:bg-[#b53790] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Claim Offer &amp; Book
        </button>
      </div>
    </section>
  );
}
