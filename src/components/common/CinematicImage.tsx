import { useState } from 'react';
import { Eye } from 'lucide-react';

interface CinematicImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function CinematicImage({ src, alt, className = '', fallbackLabel }: CinematicImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#061126] via-[#020711] to-[#0b1f3a] text-[#62E5D6]/60 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Eye className="w-10 h-10 mb-3 opacity-60" strokeWidth={1.2} />
        {fallbackLabel && <span className="text-xs tracking-wider uppercase">{fallbackLabel}</span>}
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
      decoding="async"
    />
  );
}
