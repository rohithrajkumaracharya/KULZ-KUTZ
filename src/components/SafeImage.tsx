import { useState, type ImgHTMLAttributes } from 'react';
import { Scissors } from 'lucide-react';

interface SafeImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  ...rest
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || 'Kurlz & Kutz image'}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#311B3F] via-[#24102F] to-[#4B1D4A] text-on-dark-surface-variant p-4 text-center ${className}`}
      >
        <Scissors className="w-7 h-7 text-secondary-container opacity-80" aria-hidden="true" />
        <span className="font-headline text-sm tracking-tight opacity-90">
          {fallbackLabel || alt || 'Kurlz & Kutz'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      decoding={rest.decoding ?? 'async'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
