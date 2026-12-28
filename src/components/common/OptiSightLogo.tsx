interface OptiSightLogoProps {
  size?: number;
  className?: string;
}

export function OptiSightLogo({ size = 84, className = '' }: OptiSightLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="OptiSight AI mark"
    >
      <defs>
        <linearGradient id="optisight-cyan" x1="12" y1="12" x2="108" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#62E5D6" />
          <stop offset="55%" stopColor="#20D7E5" />
          <stop offset="100%" stopColor="#0E7490" />
        </linearGradient>
        <radialGradient id="optisight-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E0FBFF" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#20D7E5" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#061126" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer calibrated aperture arcs */}
      <circle cx="60" cy="60" r="52" stroke="url(#optisight-cyan)" strokeWidth="1.25" strokeOpacity="0.45" />
      <path
        d="M 60 8 A 52 52 0 0 1 112 60"
        stroke="#20D7E5"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M 60 112 A 52 52 0 0 1 8 60"
        stroke="#62E5D6"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />

      {/* Organic eye contour */}
      <path
        d="M 16 60 C 28 36, 44 28, 60 28 C 76 28, 92 36, 104 60 C 92 84, 76 92, 60 92 C 44 92, 28 84, 16 60 Z"
        stroke="url(#optisight-cyan)"
        strokeWidth="2"
        fill="#061126"
        fillOpacity="0.65"
      />

      {/* Delicate radiating iris fibers */}
      <circle cx="60" cy="60" r="22" stroke="#20D7E5" strokeWidth="1.35" strokeOpacity="0.8" />
      <circle cx="60" cy="60" r="22" fill="url(#optisight-core)" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <line
          key={deg}
          x1="60"
          y1="44"
          x2="60"
          y2="39"
          stroke="#62E5D6"
          strokeWidth="1.1"
          strokeOpacity="0.55"
          transform={`rotate(${deg} 60 60)`}
        />
      ))}

      {/* Pupil focal point */}
      <circle cx="60" cy="60" r="9.5" fill="#020711" stroke="#62E5D6" strokeWidth="1.4" />
      <circle cx="63.5" cy="56.5" r="2.8" fill="#E0FBFF" />
    </svg>
  );
}
