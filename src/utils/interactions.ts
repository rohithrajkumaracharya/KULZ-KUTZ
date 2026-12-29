import { useRef } from 'react';

export function triggerRipple(event: React.PointerEvent<HTMLElement>) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const target = event.currentTarget;
  const rect = target.getBoundingClientRect();
  const wave = document.createElement('span');
  wave.className = 'ripple-wave';
  wave.style.left = `${event.clientX - rect.left}px`;
  wave.style.top = `${event.clientY - rect.top}px`;
  target.appendChild(wave);
  window.setTimeout(() => wave.remove(), 650);
}

export function useMagneticButton<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  const onPointerMove = (e: React.PointerEvent<T>) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover)').matches) return;

    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
    el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  };

  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'translate3d(0, 0, 0)';
  };

  return { ref, onPointerMove, onPointerLeave };
}
