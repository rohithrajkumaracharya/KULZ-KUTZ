import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import {
  LAUNCH_OFFER,
  SALON_INFO,
  SERVICES,
  STYLISTS,
  TIME_SLOTS,
} from '../data/salonData';
import { triggerRipple, useMagneticButton } from '../utils/interactions';
import { useReducedMotion, useSectionScrub } from '../hooks/useScrollChoreography';

type VectorState = 'IDLE' | 'ACTIVE' | 'READY' | 'CONFIRMED';

const STATES: VectorState[] = ['IDLE', 'ACTIVE', 'READY', 'CONFIRMED'];

const STATE_COPY: Record<VectorState, string> = {
  IDLE: 'Awaiting Selection',
  ACTIVE: 'Updating Slot...',
  READY: 'Slot Ready · Hover or Click to Test States',
  CONFIRMED: 'Booking Ready · WhatsApp',
};

const BURST_PARTICLES = Array.from({ length: 12 }).map((_, i) => {
  const angle = (i / 12) * Math.PI * 2;
  const dist = 54 + (i % 3) * 26;
  return {
    id: i,
    tx: `${Math.round(Math.cos(angle) * dist)}px`,
    ty: `${Math.round(Math.sin(angle) * dist - 18)}px`,
    rot: `${i * 30}deg`,
    color: i % 3 === 0 ? '#C2479B' : i % 3 === 1 ? '#FFD8EB' : '#24102F',
    delay: `${(i % 4) * 35}ms`,
  };
});

export interface BookingDraft {
  service: string;
  stylist: string;
  date: string;
  time: string;
  shadeNote: string | null;
  offerApplied: boolean;
}

interface BookingSectionProps {
  draft: BookingDraft;
  onChangeDraft: (next: Partial<BookingDraft>) => void;
  lastConfirmed: BookingDraft | null;
  onConfirm: (booking: BookingDraft) => void;
  velocityRef: React.MutableRefObject<number>;
}

function VectorStateWave({
  state,
  velocityRef,
}: {
  state: VectorState;
  velocityRef: React.MutableRefObject<number>;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const wave1Ref = useRef<SVGPathElement | null>(null);
  const wave2Ref = useRef<SVGPathElement | null>(null);
  const nodeRef = useRef<SVGCircleElement | null>(null);
  const stateRef = useRef<VectorState>(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let phase = 0;
    let rafId = 0;
    let inView = true;

    const tick = () => {
      if (!inView) {
        rafId = 0;
        return;
      }
      const s = stateRef.current;
      const scrollBoost = Math.abs(velocityRef.current) * 0.18;
      const speed =
        (s === 'ACTIVE' ? 0.14 : s === 'CONFIRMED' ? 0.1 : 0.045) + scrollBoost;
      const amp =
        (s === 'IDLE' ? 4 : s === 'CONFIRMED' ? 9 : 6.5) +
        Math.abs(velocityRef.current) * 4;
      phase += speed;

      const y1 = 14 + Math.sin(phase) * amp;
      const y2 = 14 + Math.cos(phase * 1.2) * (amp * 0.75);

      wave1Ref.current?.setAttribute(
        'd',
        `M2,14 Q12,${(14 - amp).toFixed(1)} 22,${y1.toFixed(1)} T42,14`,
      );
      wave2Ref.current?.setAttribute(
        'd',
        `M2,18 Q12,${(18 - amp * 0.7).toFixed(1)} 22,${y2.toFixed(1)} T42,18`,
      );
      nodeRef.current?.setAttribute('cy', y1.toFixed(1));

      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? true;
        if (inView && rafId === 0) {
          rafId = requestAnimationFrame(tick);
        }
      },
      { rootMargin: '120px 0px' },
    );

    if (svgRef.current) observer.observe(svgRef.current);
    rafId = requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [velocityRef]);

  const nodeRadius = state === 'CONFIRMED' ? 5 : state === 'ACTIVE' ? 4.2 : 3.5;
  const nodeFill = state === 'CONFIRMED' ? '#FFD8EB' : '#FFFFFF';

  return (
    <svg ref={svgRef} className="w-10 h-7 shrink-0" viewBox="0 0 44 28" aria-hidden="true">
      <path
        ref={wave1Ref}
        d="M2,14 Q12,4 22,14 T42,14"
        fill="none"
        stroke="#C2479B"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        ref={wave2Ref}
        d="M2,18 Q12,8 22,18 T42,18"
        fill="none"
        stroke="#FFD8EB"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle ref={nodeRef} cx="22" cy="14" r={nodeRadius} fill={nodeFill} />
    </svg>
  );
}

export function BookingSection({
  draft,
  onChangeDraft,
  lastConfirmed,
  onConfirm,
  velocityRef,
}: BookingSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const [smState, setSmState] = useState<VectorState>('READY');
  const [formError, setFormError] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const submitMagnetic = useMagneticButton<HTMLButtonElement>();

  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useSectionScrub(
    sectionRef,
    ({ enter }) => {
      if (reducedRef.current) return;
      if (headerRef.current) {
        headerRef.current.style.transform = `translate3d(0, ${((1 - enter) * 26).toFixed(1)}px, 0)`;
        headerRef.current.style.opacity = Math.min(1, 0.35 + enter * 0.65).toFixed(3);
      }
      if (formRef.current) {
        const y = (1 - enter) * 38;
        const s = 0.96 + Math.min(1, enter) * 0.04;
        formRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
      }
    },
    0.14,
  );

  const bookingMessage = useMemo(() => {
    const parts = [
      `Hi ${SALON_INFO.brand}! I'd like to book ${draft.service} with ${draft.stylist} on ${draft.date || 'Today'} at ${draft.time}.`,
    ];
    if (draft.shadeNote) parts.push(`Preferred shade: ${draft.shadeNote}.`);
    if (draft.offerApplied) parts.push(`Offer code: ${LAUNCH_OFFER.code} (20% Off First Visit).`);
    return parts.join(' ');
  }, [draft]);

  const whatsappUrl = useMemo(
    () => `https://wa.me/${SALON_INFO.whatsappNumber}?text=${encodeURIComponent(bookingMessage)}`,
    [bookingMessage],
  );

  const cycleVectorState = () => {
    setSmState((prev) => STATES[(STATES.indexOf(prev) + 1) % STATES.length]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.date) {
      setFormError('Please choose a preferred date before confirming your slot.');
      setSmState('IDLE');
      return;
    }
    setFormError(null);
    setSmState('CONFIRMED');
    setJustSubmitted(true);
    setBurstKey((k) => k + 1);
    onConfirm(draft);
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(bookingMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const activeContextNotes = draft.shadeNote || draft.offerApplied;

  return (
    <section
      ref={sectionRef}
      id="booking"
      className="relative bg-surface text-on-surface py-16 md:py-24 overflow-hidden"
    >
      <div className="max-w-3xl mx-auto px-5 md:px-8">
        <div
          ref={headerRef}
          className="text-center flex flex-col gap-2 mb-8 md:mb-10 gpu-layer"
        >
          <span className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-secondary">
            Instant Booking
          </span>
          <h2 className="font-headline font-semibold text-[clamp(1.85rem,4vw,3rem)] leading-[1.12] tracking-[-0.015em] text-on-surface text-balance">
            Book Your Appointment
          </h2>
          <p className="font-body text-base md:text-lg text-on-surface-variant text-pretty">
            Select your service, stylist, and time. Confirm in one tap on WhatsApp.
          </p>
        </div>

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="relative rounded-md bg-surface-container border border-outline-variant p-6 md:p-8 flex flex-col gap-6 gpu-layer shadow-[0_20px_48px_rgba(36,16,47,0.08)]"
        >
          {/* Optional selected context strip */}
          {activeContextNotes && (
            <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-outline-variant/60 text-sm text-on-surface">
              {draft.shadeNote && (
                <div className="inline-flex items-center gap-2 font-body">
                  <span className="text-on-surface-variant">Colour shade:</span>
                  <span className="font-semibold text-secondary">{draft.shadeNote}</span>
                  <button
                    type="button"
                    aria-label="Clear selected shade"
                    onClick={() => onChangeDraft({ shadeNote: null })}
                    className="text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
              {draft.shadeNote && draft.offerApplied && (
                <span className="text-outline" aria-hidden="true">
                  ·
                </span>
              )}
              {draft.offerApplied && (
                <div className="inline-flex items-center gap-2 font-body">
                  <span className="text-on-surface-variant">Offer applied:</span>
                  <span className="font-semibold text-secondary">{LAUNCH_OFFER.code} (20% off)</span>
                  <button
                    type="button"
                    aria-label="Remove launch offer"
                    onClick={() => onChangeDraft({ offerApplied: false })}
                    className="text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="book-service"
                className="font-label text-xs font-semibold uppercase tracking-[0.06em] text-on-surface-variant"
              >
                1. Service
              </label>
              <select
                id="book-service"
                value={draft.service}
                onFocus={() => setSmState('ACTIVE')}
                onChange={(e) => {
                  onChangeDraft({ service: e.target.value });
                  setSmState('READY');
                  setJustSubmitted(false);
                }}
                className="booking-input rounded-sm border border-outline-variant bg-surface-container-low text-on-surface font-body text-sm md:text-base py-3 px-3"
              >
                {SERVICES.map((s) => {
                  const val =
                    s.price === 'Price on Consultation' ? s.name : `${s.name} (${s.price})`;
                  return (
                    <option key={s.id} value={val}>
                      {s.name}
                      {s.price !== 'Price on Consultation' ? ` (${s.price})` : ''}
                    </option>
                  );
                })}
                <option value="Keratin Gloss Smoothing Ritual">
                  Keratin Gloss Smoothing Ritual
                </option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="book-stylist"
                className="font-label text-xs font-semibold uppercase tracking-[0.06em] text-on-surface-variant"
              >
                2. Stylist
              </label>
              <select
                id="book-stylist"
                value={draft.stylist}
                onFocus={() => setSmState('ACTIVE')}
                onChange={(e) => {
                  onChangeDraft({ stylist: e.target.value });
                  setSmState('READY');
                  setJustSubmitted(false);
                }}
                className="booking-input rounded-sm border border-outline-variant bg-surface-container-low text-on-surface font-body text-sm md:text-base py-3 px-3"
              >
                <option value="Any Available Stylist">Any Available Stylist</option>
                {STYLISTS.map((st) => (
                  <option key={st.id} value={`${st.name} (${st.shortRole})`}>
                    {st.name} — {st.shortRole}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="book-date"
                className="font-label text-xs font-semibold uppercase tracking-[0.06em] text-on-surface-variant"
              >
                3. Preferred Date
              </label>
              <input
                id="book-date"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={draft.date}
                onFocus={() => setSmState('ACTIVE')}
                onChange={(e) => {
                  onChangeDraft({ date: e.target.value });
                  setFormError(null);
                  setSmState('READY');
                  setJustSubmitted(false);
                }}
                className="booking-input rounded-sm border border-outline-variant bg-surface-container-low text-on-surface font-body text-sm md:text-base py-2.5 px-3 tabular-nums"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="book-time"
                className="font-label text-xs font-semibold uppercase tracking-[0.06em] text-on-surface-variant"
              >
                4. Preferred Time
              </label>
              <select
                id="book-time"
                value={draft.time}
                onFocus={() => setSmState('ACTIVE')}
                onChange={(e) => {
                  onChangeDraft({ time: e.target.value });
                  setSmState('READY');
                  setJustSubmitted(false);
                }}
                className="booking-input rounded-sm border border-outline-variant bg-surface-container-low text-on-surface font-body text-sm md:text-base py-3 px-3 tabular-nums"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {formError && (
            <p role="alert" className="font-body text-sm text-secondary font-medium">
              {formError}
            </p>
          )}

          {/* Interactive Vector State Machine (reacts to scroll velocity too!) */}
          <div
            role="button"
            tabIndex={0}
            aria-live="polite"
            data-state={smState}
            onPointerEnter={() => {
              if (smState !== 'CONFIRMED') setSmState('ACTIVE');
            }}
            onPointerLeave={() => {
              if (smState === 'ACTIVE') setSmState('READY');
            }}
            onClick={cycleVectorState}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                cycleVectorState();
              }
            }}
            className="rounded-sm bg-dark-surface text-on-dark-surface px-4 md:px-6 py-3 flex items-center justify-between gap-3 cursor-pointer select-none"
          >
            <div className="flex items-center gap-3 min-w-0">
              <VectorStateWave state={smState} velocityRef={velocityRef} />
              <span className="font-label text-xs font-semibold uppercase tracking-[0.06em] text-secondary-container truncate">
                {STATE_COPY[smState]}
              </span>
            </div>
            <span className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-on-dark-surface-variant tabular-nums shrink-0">
              {smState}
            </span>
          </div>

          <div className="relative">
            {burstKey > 0 && !reduced && (
              <div
                key={burstKey}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 w-0 h-0 z-20"
              >
                {BURST_PARTICLES.map((p) => (
                  <span
                    key={p.id}
                    className="burst-particle absolute block w-2.5 h-2.5 rounded-full"
                    style={
                      {
                        backgroundColor: p.color,
                        '--tx': p.tx,
                        '--ty': p.ty,
                        '--rot': p.rot,
                        animationDelay: p.delay,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}

            <button
              ref={submitMagnetic.ref}
              onPointerMove={submitMagnetic.onPointerMove}
              onPointerLeave={submitMagnetic.onPointerLeave}
              onPointerDown={triggerRipple}
              type="submit"
              className="ripple-btn w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-secondary text-on-secondary px-6 py-4 font-label text-sm font-semibold uppercase tracking-[0.06em] hover:bg-[#b53790] transition-colors cursor-pointer"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              <span>
                <span className="hidden sm:inline">
                  Confirm via WhatsApp ({SALON_INFO.phoneDisplay})
                </span>
                <span className="sm:hidden">Confirm via WhatsApp</span>
              </span>
            </button>
          </div>

          {/* In-page confirmation panel */}
          {justSubmitted && (
            <div
              role="status"
              className="modal-enter rounded-sm bg-surface-container-low border border-secondary/35 p-5 flex flex-col gap-3"
            >
              <p className="font-headline font-semibold text-lg text-on-surface">
                Appointment request prepared
              </p>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                {bookingMessage}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onPointerDown={triggerRipple}
                  className="ripple-btn inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-xs font-semibold uppercase tracking-[0.06em] hover:bg-secondary transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open WhatsApp Chat</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container px-5 py-2.5 font-label text-xs font-semibold uppercase tracking-[0.06em] text-on-surface hover:border-secondary transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy Message'}</span>
                </button>
              </div>
            </div>
          )}

          {!justSubmitted && lastConfirmed && (
            <p className="font-body text-xs text-on-surface-variant text-center tabular-nums">
              Last request saved: {lastConfirmed.service} · {lastConfirmed.date} at{' '}
              {lastConfirmed.time}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
