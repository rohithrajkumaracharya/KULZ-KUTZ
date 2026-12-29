import { useEffect, useRef, useState } from 'react';
import { SALON_INFO } from '../data/salonData';

function ShearsSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
      <g className="scissor-blade-top">
        <path
          d="M48 48 L80 20 C83 18 86 21 83 25 L54 52 Z"
          fill="#E9DDF2"
          fillOpacity="0.92"
        />
        <line x1="48" y1="48" x2="26" y2="28" stroke="#FFD8EB" strokeWidth="4" strokeLinecap="round" />
        <circle cx="20" cy="24" r="9.5" stroke="#C2479B" strokeWidth="3.8" />
      </g>
      <g className="scissor-blade-bottom">
        <path
          d="M48 48 L80 76 C83 78 86 75 83 71 L54 44 Z"
          fill="#C9CCD6"
          fillOpacity="0.9"
        />
        <line x1="48" y1="48" x2="26" y2="68" stroke="#FFD8EB" strokeWidth="4" strokeLinecap="round" />
        <circle cx="20" cy="72" r="9.5" stroke="#C2479B" strokeWidth="3.8" />
      </g>
      <circle cx="48" cy="48" r="3.8" fill="#FFFFFF" stroke="#C2479B" strokeWidth="2" />
    </svg>
  );
}

function CombSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 112 56" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="10" width="100" height="12" rx="6" fill="#E9DDF2" />
      {Array.from({ length: 14 }).map((_, i) => (
        <rect
          key={i}
          x={14 + i * 6.5}
          y="22"
          width="3.2"
          height={i < 3 ? 20 : 25}
          rx="1.6"
          fill={i % 2 === 0 ? '#FFD8EB' : '#C2479B'}
        />
      ))}
    </svg>
  );
}

function HairDryerSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 104 96" fill="none" className={className} aria-hidden="true">
      {/* Breeze streaks */}
      <path d="M84 28 H98 M88 38 H101 M84 48 H96" stroke="#FFD8EB" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
      {/* Nozzle */}
      <path d="M68 24 L80 21 V51 L68 48 Z" fill="#C2479B" />
      {/* Body */}
      <path
        d="M16 36 C16 24 27 18 42 18 H68 V54 H42 C27 54 16 48 16 36 Z"
        fill="#E9DDF2"
      />
      <circle cx="32" cy="36" r="8" stroke="#C2479B" strokeWidth="2.6" fill="#24102F" />
      {/* Handle */}
      <path d="M40 52 L31 82 C30 86 35 89 40 87 L48 52 Z" fill="#C9CCD6" />
      <rect x="34" y="61" width="7" height="11" rx="2" fill="#C2479B" transform="rotate(14 34 61)" />
    </svg>
  );
}

function CurlingWandSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 112 56" fill="none" className={className} aria-hidden="true">
      {/* Handle */}
      <rect x="8" y="20" width="38" height="16" rx="8" fill="#C9CCD6" />
      <rect x="44" y="23" width="6" height="10" rx="2" fill="#C2479B" />
      {/* Heated barrel */}
      <path d="M50 23 L100 25 C103 25 104 31 100 31 L50 33 Z" fill="#FFD8EB" />
      {/* Clip arm */}
      <path d="M52 21 C64 12 80 12 94 21" stroke="#C2479B" strokeWidth="3" strokeLinecap="round" />
      {/* Glowing heat shimmer */}
      <path d="M62 12 C64 8 68 8 70 12 M78 12 C80 8 84 8 86 12" stroke="#FFD8EB" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

function RoundBrushSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 112 56" fill="none" className={className} aria-hidden="true">
      {/* Bristles */}
      <rect x="52" y="10" width="50" height="36" rx="18" fill="#C2479B" fillOpacity="0.32" stroke="#FFD8EB" strokeWidth="1.8" strokeDasharray="3 4" />
      <rect x="52" y="18" width="46" height="20" rx="10" fill="#E9DDF2" />
      {/* Handle */}
      <rect x="8" y="22" width="44" height="12" rx="6" fill="#C2479B" />
      <circle cx="14" cy="28" r="2.2" fill="#24102F" />
    </svg>
  );
}

function HairClipSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 88 36" fill="none" className={className} aria-hidden="true">
      <path d="M10 18 C22 7 58 7 78 16 C64 25 28 28 10 18 Z" fill="#FFD8EB" fillOpacity="0.92" />
      <path d="M16 18 H68" stroke="#C2479B" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="72" cy="17" r="3" fill="#C2479B" />
    </svg>
  );
}

function SparkStarSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16 2 L19.2 12.8 L30 16 L19.2 19.2 L16 30 L12.8 19.2 L2 16 L12.8 12.8 Z" />
    </svg>
  );
}

interface IntroOverlayProps {
  onComplete: () => void;
}

export function IntroOverlay({ onComplete }: IntroOverlayProps) {
  const [phase, setPhase] = useState<'playing' | 'opening' | 'done'>('playing');
  const skipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setPhase('done');
      onComplete();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const openTimer = window.setTimeout(() => {
      setPhase('opening');
      document.body.style.overflow = prevOverflow;
    }, 2350);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 3150);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(doneTimer);
      if (skipTimerRef.current !== null) {
        window.clearTimeout(skipTimerRef.current);
      }
      document.body.style.overflow = prevOverflow;
    };
  }, [onComplete]);

  const handleSkip = () => {
    document.body.style.overflow = '';
    setPhase('opening');
    if (skipTimerRef.current !== null) {
      window.clearTimeout(skipTimerRef.current);
    }
    skipTimerRef.current = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 520);
  };

  if (phase === 'done') return null;

  const isOpening = phase === 'opening';

  return (
    <div
      role="dialog"
      aria-label="Kurlz & Kutz intro animation"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden ${
        isOpening ? 'pointer-events-none' : ''
      }`}
    >
      {/* Top Curtain Half */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1/2 bg-[#16081E] border-b border-orchid/30 transition-transform duration-[760ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform"
        style={{
          transform: isOpening ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
        }}
      />

      {/* Bottom Curtain Half */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#16081E] border-t border-orchid/30 transition-transform duration-[760ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform"
        style={{
          transform: isOpening ? 'translate3d(0, 100%, 0)' : 'translate3d(0, 0, 0)',
        }}
      />

      {/* Ambient radial orchid stage glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          isOpening ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 58% 48% at 50% 50%, rgba(194, 71, 155, 0.24), transparent 72%)',
        }}
      />

      {/* Moving Hairstylist Accessories Layer */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          isOpening ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* Top-left: Snipping Styling Shears */}
        <div className="intro-orbit-a absolute top-[12%] left-[8%] md:left-[12%] w-20 sm:w-28 md:w-32 drop-shadow-[0_14px_30px_rgba(194,71,155,0.28)]">
          <ShearsSvg className="w-full h-full" />
        </div>

        {/* Top-right: Salon Hair Dryer */}
        <div className="intro-orbit-b absolute top-[14%] right-[8%] md:right-[13%] w-20 sm:w-28 md:w-32 drop-shadow-[0_14px_30px_rgba(194,71,155,0.22)]">
          <HairDryerSvg className="w-full h-full" />
        </div>

        {/* Bottom-left: Styling Comb */}
        <div className="intro-orbit-c absolute bottom-[16%] left-[10%] md:left-[16%] w-24 sm:w-32 md:w-36 drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)]">
          <CombSvg className="w-full h-full" />
        </div>

        {/* Bottom-right: Curling Wand */}
        <div className="intro-orbit-d absolute bottom-[15%] right-[9%] md:right-[14%] w-24 sm:w-32 md:w-36 drop-shadow-[0_12px_28px_rgba(194,71,155,0.25)]">
          <CurlingWandSvg className="w-full h-full" />
        </div>

        {/* Mid-left accent: Round Brush */}
        <div className="hidden sm:block intro-orbit-b absolute top-[52%] left-[5%] md:left-[9%] w-24 md:w-28 opacity-80">
          <RoundBrushSvg className="w-full h-full" />
        </div>

        {/* Mid-right accent: Hair Clip */}
        <div className="hidden sm:block intro-orbit-a absolute top-[48%] right-[6%] md:right-[10%] w-20 md:w-24 opacity-85">
          <HairClipSvg className="w-full h-full" />
        </div>

        {/* Floating orchid brand stars */}
        <SparkStarSvg className="studio-badge-spin absolute top-[28%] left-[30%] w-5 h-5 text-secondary-container/80" />
        <SparkStarSvg className="studio-badge-spin absolute bottom-[30%] right-[28%] w-6 h-6 text-orchid" />
        <SparkStarSvg className="studio-badge-spin absolute top-[24%] right-[33%] w-4 h-4 text-pale-lilac/70" />
      </div>

      {/* Center Company Name Opening Up */}
      <div
        className={`relative z-10 text-center px-6 flex flex-col items-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening ? 'opacity-0 scale-110' : 'opacity-100 scale-100'
        }`}
      >
        <div className="intro-line-expand w-44 sm:w-64 h-px bg-gradient-to-r from-transparent via-orchid to-transparent mb-4" />

        <h1 className="intro-title-open font-display font-semibold text-[clamp(2.75rem,8.5vw,6.25rem)] leading-[1.02] text-pure-white drop-shadow-[0_10px_40px_rgba(194,71,155,0.35)]">
          {SALON_INFO.brand}
        </h1>

        <div className="intro-line-expand w-44 sm:w-64 h-px bg-gradient-to-r from-transparent via-secondary-container to-transparent mt-4" />

        <p className="intro-sub-rise mt-4 font-label text-xs sm:text-sm font-semibold uppercase tracking-[0.26em] text-secondary-container">
          Unisex Salon · Mysuru
        </p>
      </div>

      {/* Skip Intro Button */}
      {!isOpening && (
        <button
          type="button"
          onClick={handleSkip}
          className="absolute bottom-6 right-6 z-20 rounded-full border border-white/25 bg-[#16081E]/80 backdrop-blur-sm px-4 py-2 font-label text-xs font-semibold uppercase tracking-[0.08em] text-on-dark-surface-variant hover:border-orchid hover:text-pure-white transition-colors cursor-pointer"
        >
          Skip Intro
        </button>
      )}
    </div>
  );
}
