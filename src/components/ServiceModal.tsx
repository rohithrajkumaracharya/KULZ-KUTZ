import { useEffect } from 'react';
import { Clock, Heart, X } from 'lucide-react';
import type { SalonService } from '../data/salonData';
import { SafeImage } from './SafeImage';
import { triggerRipple } from '../utils/interactions';

interface ServiceModalProps {
  service: SalonService | null;
  isLiked: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  onBook: (service: SalonService) => void;
}

export function ServiceModal({
  service,
  isLiked,
  onToggleFavorite,
  onClose,
  onBook,
}: ServiceModalProps) {
  useEffect(() => {
    if (!service) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      id="service-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-service-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-dark-surface/90 flex items-end sm:items-center justify-center p-4"
    >
      <div
        id="service-modal-sheet"
        onClick={(e) => e.stopPropagation()}
        className="modal-enter w-full max-w-lg rounded-md bg-surface-container text-on-surface overflow-hidden border border-outline-variant flex flex-col"
      >
        <div className="relative h-52 sm:h-60 bg-dark-surface">
          <SafeImage
            src={service.image}
            alt={service.imageAlt}
            fallbackLabel={service.name}
            className={`w-full h-full object-cover ${
              service.objectPosition === 'top' ? 'object-top' : 'object-center'
            }`}
          />
          <button
            type="button"
            aria-label="Close service details"
            onClick={onClose}
            className="absolute top-3 right-3 w-10 h-10 rounded-full bg-dark-surface/85 text-on-dark-surface border border-outline-variant/60 flex items-center justify-center hover:bg-secondary hover:border-secondary transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 md:p-8 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-label text-xs text-on-surface-variant">{service.category}</span>
              <h3
                id="modal-service-title"
                className="font-headline font-semibold text-2xl sm:text-3xl leading-tight text-on-surface"
              >
                {service.name}
              </h3>
              <p className="font-body text-sm text-secondary font-semibold tabular-nums mt-1 inline-flex items-center gap-2">
                <span>{service.price}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {service.duration}
                </span>
              </p>
            </div>
            <button
              type="button"
              aria-label={isLiked ? 'Remove from saved' : 'Save service'}
              aria-pressed={isLiked}
              onClick={() => onToggleFavorite(service.id)}
              className={`fav-toggle-btn shrink-0 w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer ${
                isLiked
                  ? 'is-liked bg-secondary border-secondary text-on-secondary'
                  : 'border-outline-variant text-on-surface hover:border-secondary hover:text-secondary'
              }`}
            >
              <Heart
                className="w-4 h-4"
                fill={isLiked ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>
          </div>

          <p className="font-body text-base leading-relaxed text-on-surface-variant">
            {service.fullDesc}
          </p>

          <button
            type="button"
            onPointerDown={triggerRipple}
            onClick={() => onBook(service)}
            className="ripple-btn w-full rounded-full bg-secondary text-on-secondary py-3.5 px-6 font-label text-sm font-semibold uppercase tracking-[0.06em] hover:bg-[#b53790] transition-colors cursor-pointer"
          >
            Book This Service
          </button>
        </div>
      </div>
    </div>
  );
}
