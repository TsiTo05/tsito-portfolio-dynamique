import { useState, useEffect } from 'react';
import { ImageOff } from 'lucide-react';
import { isSafeImageUrl } from '../lib/supabase';

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const validSrc = isSafeImageUrl(src) ? src!.trim() : null;

  if (!validSrc || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 bg-[#141414] border border-white/10 text-[#a9a9a9] p-6 text-center select-none ${className}`}
      >
        <div className="w-11 h-11 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#f04444]">
          <ImageOff className="w-5 h-5" aria-hidden="true" />
        </div>
        {fallbackTitle && (
          <p className="font-display text-sm font-semibold text-[#f5f5f5] max-w-[20ch] leading-snug">
            {fallbackTitle}
          </p>
        )}
        <span className="text-xs text-[#a9a9a9]">Visuel indisponible</span>
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
