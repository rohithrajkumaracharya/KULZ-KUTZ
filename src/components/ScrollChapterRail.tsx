import type { RefObject } from 'react';
import { smoothScrollTo, type SectionId } from '../hooks/useScrollChoreography';

interface ScrollChapterRailProps {
  activeSection: SectionId;
  percentLabelRef: RefObject<HTMLSpanElement | null>;
}

const CHAPTERS: Array<{ id: SectionId; label: string }> = [
  { id: 'hero', label: 'Intro' },
  { id: 'walkthrough', label: 'Walkthrough' },
  { id: 'ritual-layers', label: 'Ritual Layers' },
  { id: 'services', label: 'Services' },
  { id: 'transformations', label: 'Before & After' },
  { id: 'colour-studio', label: 'Colour Studio' },
  { id: 'stylists', label: 'Stylists' },
  { id: 'offer', label: 'Launch Offer' },
  { id: 'booking', label: 'Booking' },
  { id: 'visit', label: 'Visit Us' },
];

export function ScrollChapterRail({ activeSection, percentLabelRef }: ScrollChapterRailProps) {
  return (
    <aside
      aria-label="Page chapters"
      className="hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3 gpu-layer"
    >
      {/* Updated directly via DOM ref for zero React re-renders */}
      <span
        ref={percentLabelRef}
        className="mb-1 px-2 py-0.5 rounded-full bg-dark-surface/80 backdrop-blur-sm border border-primary-container/80 text-[11px] font-label font-semibold tracking-[0.06em] text-secondary-container tabular-nums"
      >
        0%
      </span>

      {CHAPTERS.map((chapter) => {
        const isActive = activeSection === chapter.id;
        return (
          <button
            key={chapter.id}
            type="button"
            onClick={() => smoothScrollTo(`#${chapter.id}`, chapter.id === 'hero' ? 0 : -64)}
            aria-label={`Jump to ${chapter.label}`}
            aria-current={isActive ? 'true' : undefined}
            className="group flex items-center gap-2.5 cursor-pointer py-0.5"
          >
            <span
              className={`font-label text-[11px] font-semibold tracking-[0.06em] uppercase transition-all duration-200 whitespace-nowrap px-2 py-0.5 rounded-full bg-dark-surface/85 backdrop-blur-sm text-on-dark-surface ${
                isActive
                  ? 'opacity-100 translate-x-0 text-secondary-container'
                  : 'opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0'
              }`}
            >
              {chapter.label}
            </span>
            <span
              className={`block rounded-full transition-all duration-200 border ${
                isActive
                  ? 'w-3 h-3 bg-orchid border-secondary-container scale-110 shadow-[0_0_10px_rgba(194,71,155,0.65)]'
                  : 'w-2 h-2 bg-dark-surface/70 border-on-dark-surface-variant/50 group-hover:border-orchid group-hover:scale-110'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
