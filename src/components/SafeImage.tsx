import React, { useState } from 'react';
import { Building2 } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (src.startsWith('monogram:')) {
    const [, initials = 'AS', bg = '#0F5132'] = src.split(':');
    return (
      <div
        className={`flex flex-col items-center justify-center text-white select-none ${className}`}
        style={{ backgroundColor: bg }}
        role="img"
        aria-label={alt}
      >
        <span className="font-display text-4xl font-semibold tracking-wider">{initials}</span>
        <span className="mt-1 text-[11px] tracking-widest uppercase text-white/75">
          EARB Advisor
        </span>
      </div>
    );
  }

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFEFED] text-[#525860] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 mb-2 text-[#0F5132]/60" strokeWidth={1.5} />
        <span className="text-xs font-medium text-[#14171A] line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
