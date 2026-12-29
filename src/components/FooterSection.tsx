import { useRef } from 'react';
import { ArrowUp, Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { SALON_INFO } from '../data/salonData';
import { triggerRipple, useMagneticButton } from '../utils/interactions';
import { smoothScrollTo, useReducedMotion, useSectionScrub } from '../hooks/useScrollChoreography';

function InstagramIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.04 2C6.54 2 2.08 6.46 2.08 11.96c0 1.75.46 3.47 1.33 4.98L2 22l5.2-1.36a9.92 9.92 0 0 0 4.84 1.24h.01c5.5 0 9.96-4.46 9.96-9.96C22.01 6.46 17.54 2 12.04 2Zm0 18.21h-.01a8.24 8.24 0 0 1-4.2-1.15l-.3-.18-3.08.81.82-3-.2-.31a8.26 8.26 0 0 1-1.26-4.42c0-4.56 3.71-8.27 8.27-8.27 4.56 0 8.27 3.71 8.27 8.27 0 4.56-3.71 8.25-8.31 8.25Zm4.53-6.18c-.25-.12-1.47-.73-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.98-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.14-1.18-.06-.1-.23-.17-.48-.29Z" />
    </svg>
  );
}

export function FooterSection() {
  const footerRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const directionsMagnetic = useMagneticButton<HTMLAnchorElement>();
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useSectionScrub(
    footerRef,
    ({ enter }) => {
      if (reducedRef.current || !innerRef.current) return;
      innerRef.current.style.transform = `translate3d(0, ${((1 - enter) * 28).toFixed(1)}px, 0)`;
      innerRef.current.style.opacity = Math.min(1, 0.4 + enter * 0.6).toFixed(3);
    },
    0.14,
  );

  const scrollToTop = () => {
    smoothScrollTo(0);
  };

  return (
    <footer
      ref={footerRef}
      id="visit"
      className="bg-dark-surface text-on-dark-surface py-16 md:py-20 border-t border-primary-container overflow-hidden"
    >
      <div
        ref={innerRef}
        className="max-w-7xl mx-auto px-5 md:px-8 flex flex-col gap-12 gpu-layer"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Location Pin Card */}
          <div className="lg:col-span-6 rounded-md bg-dark-surface-container border border-primary-container p-6 md:p-8 flex flex-col gap-4">
            <span className="font-label text-xs font-semibold uppercase tracking-[0.08em] text-secondary-container">
              Location Pin
            </span>
            <h3 className="font-headline font-semibold text-2xl sm:text-3xl text-on-dark-surface">
              Vijayanagar 2nd Stage, Mysuru
            </h3>
            <div className="flex items-start gap-2.5">
              <MapPin
                className="w-5 h-5 text-secondary-container shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="font-body text-sm md:text-base text-on-dark-surface-variant leading-relaxed">
                {SALON_INFO.addressFull}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                ref={directionsMagnetic.ref}
                onPointerMove={directionsMagnetic.onPointerMove}
                onPointerLeave={directionsMagnetic.onPointerLeave}
                onPointerDown={triggerRipple}
                href={SALON_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ripple-btn inline-flex items-center gap-2 rounded-full bg-secondary text-on-secondary px-6 py-3 font-label text-xs md:text-sm font-semibold uppercase tracking-[0.06em] hover:bg-[#b53790] transition-colors whitespace-nowrap"
              >
                <Navigation className="w-4 h-4" aria-hidden="true" />
                <span>Get Directions on Google Maps</span>
              </a>
            </div>
          </div>

          {/* Salon details + Clickable Instagram & WhatsApp Icons */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <h2 className="font-headline font-semibold text-[clamp(1.85rem,4vw,3rem)] leading-[1.12] tracking-[-0.015em] text-on-dark-surface text-balance">
              Visit Kurlz &amp; Kutz
            </h2>

            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-secondary-container shrink-0" aria-hidden="true" />
              <p className="font-body text-base md:text-lg text-on-dark-surface-variant">
                {SALON_INFO.hours}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-secondary-container shrink-0" aria-hidden="true" />
              <a
                href={SALON_INFO.phoneHref}
                className="font-body text-base md:text-lg text-on-dark-surface underline underline-offset-4 hover:text-secondary-container transition-colors tabular-nums"
              >
                {SALON_INFO.phoneDisplay}
              </a>
            </div>

            {/* Interactive Social / Connect Actions */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href={SALON_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Follow Kurlz & Kutz on Instagram (${SALON_INFO.instagramHandle})`}
                onPointerDown={triggerRipple}
                className="ripple-btn group inline-flex items-center gap-3 rounded-full border border-primary-container bg-dark-surface-container pl-2 pr-5 py-2 text-on-dark-surface hover:border-orchid hover:-translate-y-0.5 transition-all"
              >
                <span className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-pure-white flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                  <InstagramIcon className="w-5 h-5" />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="font-label text-xs font-semibold uppercase tracking-[0.06em] text-pure-white">
                    Instagram
                  </span>
                  <span className="font-body text-xs text-on-dark-surface-variant">
                    {SALON_INFO.instagramHandle}
                  </span>
                </span>
              </a>

              <a
                href={SALON_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat with Kurlz & Kutz on WhatsApp (${SALON_INFO.phoneDisplay})`}
                onPointerDown={triggerRipple}
                className="ripple-btn group inline-flex items-center gap-3 rounded-full border border-primary-container bg-dark-surface-container pl-2 pr-5 py-2 text-on-dark-surface hover:border-[#25D366] hover:-translate-y-0.5 transition-all"
              >
                <span className="w-10 h-10 rounded-full bg-[#25D366] text-[#0E2416] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                  <WhatsAppIcon className="w-5 h-5" />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="font-label text-xs font-semibold uppercase tracking-[0.06em] text-pure-white">
                    WhatsApp
                  </span>
                  <span className="font-body text-xs text-on-dark-surface-variant tabular-nums">
                    {SALON_INFO.phoneDisplay}
                  </span>
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Quiet copyright + Back to top */}
        <div className="pt-6 border-t border-primary-container flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-on-dark-surface-variant/80">
          <span>
            © {new Date().getFullYear()} {SALON_INFO.fullName}. All rights reserved.
          </span>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 font-label text-xs font-semibold uppercase tracking-[0.06em] text-secondary-container hover:text-pure-white transition-colors cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
