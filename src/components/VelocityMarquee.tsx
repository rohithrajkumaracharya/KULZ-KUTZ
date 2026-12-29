import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useScrollChoreography';

interface VelocityMarqueeProps {
  velocityRef: React.MutableRefObject<number>;
}

const ITEMS = [
  'Precision Haircuts',
  'Balayage & Global Colour',
  'Keratin Gloss Rituals',
  'Yuzu Vitamin Glow Facial',
  'HD Bridal Make Up',
  'Hot-Towel Beard Craft',
  'Relaxing Scalp Massage',
  'Vijayanagar · Mysuru',
];

export function VelocityMarquee({ velocityRef }: VelocityMarqueeProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    let x = 0;
    let rafId = 0;

    const tick = () => {
      const track = trackRef.current;
      if (track) {
        const halfWidth = track.scrollWidth / 2 || 1;
        const boost = velocityRef.current * 5.2;
        x -= 0.75 + boost;

        if (x <= -halfWidth) x += halfWidth;
        if (x > 0) x -= halfWidth;

        track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reduced, velocityRef]);

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden bg-primary-container border-y border-orchid/30 py-4 select-none"
    >
      <div
        ref={trackRef}
        className="flex items-center gap-8 md:gap-12 w-max will-change-transform"
      >
        {[...ITEMS, ...ITEMS].map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8 md:gap-12 shrink-0">
            <span className="font-display italic text-lg md:text-2xl tracking-[-0.01em] text-on-dark-surface/95 whitespace-nowrap">
              {item}
            </span>
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0 text-orchid" fill="currentColor">
              <path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}
