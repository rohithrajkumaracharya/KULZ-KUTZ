import { useEffect, useRef, useState, type RefObject } from 'react';
import Lenis from 'lenis';

const SECTION_IDS = [
  'hero',
  'walkthrough',
  'ritual-layers',
  'services',
  'transformations',
  'colour-studio',
  'stylists',
  'offer',
  'booking',
  'visit',
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

let sharedLenis: Lenis | null = null;

export function smoothScrollTo(target: string | number | HTMLElement, offset = 0) {
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (sharedLenis && !reduced) {
    sharedLenis.scrollTo(target, {
      offset,
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
    return;
  }

  const el =
    typeof target === 'string'
      ? document.querySelector<HTMLElement>(target)
      : target;
  if (el) {
    const top = Math.max(0, window.scrollY + el.getBoundingClientRect().top + offset);
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  }
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export interface GlobalScrollRefs {
  progressBarRef: RefObject<HTMLDivElement | null>;
  strandPathRef: RefObject<SVGPathElement | null>;
  percentLabelRef: RefObject<HTMLSpanElement | null>;
}

/**
 * Single centralized scroll engine powered by Lenis + damped RAF.
 * Directly updates progress bar, scroll-drawn SVG hair strand, and percentage readout
 * WITHOUT causing React re-renders on scroll frames.
 */
export function useGlobalScrollEngine(refs: GlobalScrollRefs, introActive: boolean) {
  const [activeSection, setActiveSection] = useState<SectionId>('hero');
  const velocityRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const activeSectionRef = useRef<SectionId>('hero');

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    let rafId = 0;
    let lastScrollY = window.scrollY;
    let strandLen = 1090;

    if (refs.strandPathRef.current) {
      try {
        strandLen = refs.strandPathRef.current.getTotalLength();
        refs.strandPathRef.current.style.strokeDasharray = String(strandLen);
        refs.strandPathRef.current.style.strokeDashoffset = String(strandLen);
      } catch {
        strandLen = 1090;
      }
    }

    if (!reduced) {
      lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 0.92,
        touchMultiplier: 1.0,
        syncTouch: false,
      });
      sharedLenis = lenis;
    }

    const computeActiveSection = () => {
      const probeY = window.innerHeight * 0.36;
      let current: SectionId = 'hero';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = id;
        }
      }
      if (current !== activeSectionRef.current) {
        activeSectionRef.current = current;
        setActiveSection(current);
      }
    };

    const tick = (time: number) => {
      lenis?.raf(time);

      const scrollY = window.scrollY;
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const targetProgress = Math.min(Math.max(scrollY / maxScroll, 0), 1);

      const delta = scrollY - lastScrollY;
      lastScrollY = scrollY;

      const targetVel = Math.max(-1, Math.min(1, delta / 40));
      velocityRef.current = velocityRef.current * 0.86 + targetVel * 0.14;
      if (Math.abs(velocityRef.current) < 0.001) {
        velocityRef.current = 0;
      }

      // Exponential smoothing on global progress bar & strand
      const p =
        smoothProgressRef.current +
        (targetProgress - smoothProgressRef.current) * (reduced ? 1 : 0.18);
      smoothProgressRef.current = Math.abs(targetProgress - p) < 0.0004 ? targetProgress : p;

      if (refs.progressBarRef.current) {
        refs.progressBarRef.current.style.transform = `scaleX(${smoothProgressRef.current.toFixed(4)})`;
      }
      if (refs.strandPathRef.current) {
        const offset = strandLen * (1 - smoothProgressRef.current);
        refs.strandPathRef.current.style.strokeDashoffset = offset.toFixed(1);
      }
      if (refs.percentLabelRef.current) {
        const pctText = `${Math.round(smoothProgressRef.current * 100)}%`;
        if (refs.percentLabelRef.current.textContent !== pctText) {
          refs.percentLabelRef.current.textContent = pctText;
        }
      }

      computeActiveSection();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (lenis) {
        lenis.destroy();
        if (sharedLenis === lenis) sharedLenis = null;
      }
    };
  }, [refs.progressBarRef, refs.strandPathRef, refs.percentLabelRef]);

  // Pause/resume Lenis while the intro curtain is closed so scrolling can't drift behind it
  useEffect(() => {
    if (!sharedLenis) return;
    if (introActive) {
      sharedLenis.stop();
    } else {
      sharedLenis.start();
    }
  }, [introActive]);

  return { activeSection, velocityRef };
}

export interface ScrubMetrics {
  /** 0 when top hits viewport bottom -> 1 when bottom leaves viewport top */
  through: number;
  /** 0 when top hits viewport top -> 1 when bottom hits viewport bottom */
  sticky: number;
  /** 0 before entering -> 1 once inside viewport */
  enter: number;
  /** Current scrollY */
  scrollY: number;
  /** True when section is close to/inside viewport */
  nearView: boolean;
}

/**
 * Zero-re-render, damped-lerp scroll subscriber for buttery 60–120fps DOM animations.
 * Automatically pauses work when the section is far from the viewport.
 */
export function useSectionScrub(
  ref: RefObject<HTMLElement | null>,
  onFrame: (metrics: ScrubMetrics) => void,
  damping = 0.14,
) {
  const callbackRef = useRef(onFrame);
  callbackRef.current = onFrame;

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smooth: ScrubMetrics = {
      through: 0,
      sticky: 0,
      enter: 0,
      scrollY: 0,
      nearView: true,
    };
    let rafId = 0;
    let firstFrame = true;

    const tick = () => {
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = Math.max(window.innerHeight, 1);

        // Skip DOM writes if element is more than 1 viewport away (after initial frame)
        const nearView = rect.bottom > -vh * 0.75 && rect.top < vh * 1.75;

        const targetThrough = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
        const stickySpan = Math.max(rect.height - vh, 1);
        const targetSticky = Math.min(Math.max(-rect.top / stickySpan, 0), 1);
        const targetEnter = Math.min(Math.max((vh - rect.top) / (vh * 0.72), 0), 1);
        const targetScrollY = window.scrollY;

        if (firstFrame || reduced) {
          smooth.through = targetThrough;
          smooth.sticky = targetSticky;
          smooth.enter = targetEnter;
          smooth.scrollY = targetScrollY;
          smooth.nearView = nearView;
          firstFrame = false;
          callbackRef.current(smooth);
        } else if (nearView || smooth.nearView) {
          const k = damping;
          smooth.through += (targetThrough - smooth.through) * k;
          smooth.sticky += (targetSticky - smooth.sticky) * k;
          smooth.enter += (targetEnter - smooth.enter) * k;
          smooth.scrollY += (targetScrollY - smooth.scrollY) * k;
          smooth.nearView = nearView;

          // Snap tiny residuals so animations settle cleanly
          if (Math.abs(targetThrough - smooth.through) < 0.0005) smooth.through = targetThrough;
          if (Math.abs(targetSticky - smooth.sticky) < 0.0005) smooth.sticky = targetSticky;
          if (Math.abs(targetEnter - smooth.enter) < 0.0005) smooth.enter = targetEnter;

          callbackRef.current(smooth);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [ref, damping]);
}
