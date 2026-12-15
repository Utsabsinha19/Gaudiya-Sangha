import React from 'react';

export const GoldenLotusEmblem: React.FC<{ className?: string }> = ({
  className = 'h-11 w-11 sm:h-12 sm:w-12',
}) => (
  <div
    className={`${className} shrink-0 rounded-full bg-[#FDFBF7] p-0.5 border border-[#B88B3A]/70 shadow-sm overflow-hidden flex items-center justify-center`}
  >
    <img
      src="/images/logo.png"
      alt="International Gaudiya Sangha Official Emblem"
      className="h-full w-full object-contain scale-[1.06]"
    />
  </div>
);

export const LotusDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`sangha-container flex items-center justify-center gap-4 py-12 ${className}`} aria-hidden="true">
    <div className="h-[1px] flex-1 max-w-[180px] bg-gradient-to-r from-transparent via-[#B88B3A]/40 to-transparent" />
    <svg viewBox="0 0 40 24" className="w-8 h-5 shrink-0" fill="none">
      <path d="M20 3C17.5 9 17.5 15 20 19C22.5 15 22.5 9 20 3Z" fill="#B88B3A" />
      <path d="M20 19C14.5 16 10.5 11.5 9 7C13.5 9 17.5 13.5 20 19Z" fill="#B88B3A" fillOpacity="0.65" />
      <path d="M20 19C25.5 16 29.5 11.5 31 7C26.5 9 22.5 13.5 20 19Z" fill="#B88B3A" fillOpacity="0.65" />
      <circle cx="20" cy="21" r="1.5" fill="#B88B3A" />
    </svg>
    <div className="h-[1px] flex-1 max-w-[180px] bg-gradient-to-r from-transparent via-[#B88B3A]/40 to-transparent" />
  </div>
);

/**
 * Global SVG clip-path definition for Scalloped Temple Arch photography frames.
 */
export const TempleArchClipDefs: React.FC = () => (
  <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
    <defs>
      <clipPath id="temple-arch-clip" clipPathUnits="objectBoundingBox">
        <path d="M0,1 L0,0.34 C0,0.22 0.12,0.16 0.22,0.12 C0.34,0.08 0.44,0.04 0.5,0 C0.56,0.04 0.66,0.08 0.78,0.12 C0.88,0.16 1,0.22 1,0.34 L1,1 Z" />
      </clipPath>
    </defs>
  </svg>
);

/**
 * Architectural Temple Sanctuary Illustration tailored to each Holy Center's palette
 * so every card renders crisply at zero network cost without broken external image URLs.
 */
export const CenterArchArtwork: React.FC<{
  slug: string;
  name: string;
  image?: string;
}> = ({ slug, name, image }) => {
  const isDham = slug === 'mayapur' || slug === 'vrindaban';
  const [imgFailed, setImgFailed] = React.useState(false);

  return (
    <div
      className="relative w-full h-48 sm:h-52 lg:h-56 overflow-hidden clip-temple-arch flex items-end justify-center"
      style={{
        background: isDham
          ? 'linear-gradient(165deg, #16264C 0%, #243866 55%, #3B496B 100%)'
          : 'linear-gradient(165deg, #243866 0%, #3E4D6E 55%, #755C48 100%)',
      }}
      role="img"
      aria-label={`${name} Temple Arch`}
    >
      {image && !imgFailed ? (
        <img
          src={image}
          alt={`${name} Sanctuary`}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <svg viewBox="0 0 320 200" className="w-full h-full" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id={`glow-${slug}`} cx="50%" cy="42%" r="52%">
            <stop offset="0%" stopColor="#E6C27A" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#16264C" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="200" fill={`url(#glow-${slug})`} />
        {/* Temple Shikhara / Dome Silhouette */}
        <path
          d="M160 22 L166 42 C182 54 196 78 202 108 L234 108 L234 196 L86 196 L86 108 L118 108 C124 78 138 54 154 42 Z"
          fill="#F5EFE6"
          fillOpacity="0.14"
          stroke="#B88B3A"
          strokeWidth="1.2"
          strokeOpacity="0.65"
        />
        {/* Inner Sanctum Arch */}
        <path
          d="M134 196 L134 134 C134 116 146 104 160 96 C174 104 186 116 186 134 L186 196 Z"
          fill="#16264C"
          fillOpacity="0.55"
          stroke="#B88B3A"
          strokeWidth="1.2"
        />
        {/* Kalash Pinnacle */}
        <circle cx="160" cy="20" r="3" fill="#B88B3A" />
        {/* Yamuna / Sandstone Base */}
        <rect x="0" y="182" width="320" height="18" fill="#B88B3A" fillOpacity="0.22" />
      </svg>
      )}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at center, transparent 48%, rgba(22,38,76,0.45) 100%)',
        }}
      />
    </div>
  );
};
