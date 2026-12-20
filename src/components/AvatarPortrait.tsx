import { Testimonial } from '../data/platformData';

interface AvatarPortraitProps {
  variant: Testimonial['avatarVariant'];
  name: string;
  className?: string;
}

const PORTRAIT_CONFIGS: Record<
  Testimonial['avatarVariant'],
  {
    bgTop: string;
    bgBottom: string;
    rim: string;
    skin: string;
    hair: string;
    shirt: string;
    hairStyle: 'short' | 'long' | 'parted' | 'curly' | 'bob';
    glasses?: boolean;
  }
> = {
  daniel: {
    bgTop: '#1E293B',
    bgBottom: '#0F172A',
    rim: '#F59E0B',
    skin: '#E0B89E',
    hair: '#3F342A',
    shirt: '#18181B',
    hairStyle: 'parted',
  },
  priya: {
    bgTop: '#292524',
    bgBottom: '#0C0A09',
    rim: '#FBBF24',
    skin: '#A66F4D',
    hair: '#171412',
    shirt: '#1E293B',
    hairStyle: 'long',
  },
  thomas: {
    bgTop: '#1E2430',
    bgBottom: '#0B0D12',
    rim: '#60A5FA',
    skin: '#ECCBB5',
    hair: '#6B553E',
    shirt: '#27272A',
    hairStyle: 'short',
    glasses: true,
  },
  hannah: {
    bgTop: '#27212E',
    bgBottom: '#0F0D14',
    rim: '#F59E0B',
    skin: '#C8926E',
    hair: '#2B1F19',
    shirt: '#18181B',
    hairStyle: 'bob',
  },
  samuel: {
    bgTop: '#1B252C',
    bgBottom: '#0B0F13',
    rim: '#D4A373',
    skin: '#6F442C',
    hair: '#141110',
    shirt: '#1F2937',
    hairStyle: 'curly',
  },
  rachel: {
    bgTop: '#232730',
    bgBottom: '#0B0D12',
    rim: '#94A3B8',
    skin: '#E6C2A8',
    hair: '#191B20',
    shirt: '#111827',
    hairStyle: 'long',
  },
};

export function AvatarPortrait({
  variant,
  name,
  className = 'h-12 w-12',
}: AvatarPortraitProps) {
  const cfg = PORTRAIT_CONFIGS[variant];
  const gradId = `av-grad-${variant}`;
  const clipId = `av-clip-${variant}`;

  return (
    <svg
      viewBox="0 0 80 80"
      className={`shrink-0 rounded-full ring-1 ring-white/15 ${className}`}
      role="img"
      aria-label={`Portrait of ${name}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={cfg.bgTop} />
          <stop offset="100%" stopColor={cfg.bgBottom} />
        </linearGradient>
        <radialGradient id={`${gradId}-rim`} cx="78%" cy="22%" r="55%">
          <stop offset="0%" stopColor={cfg.rim} stopOpacity="0.45" />
          <stop offset="100%" stopColor={cfg.rim} stopOpacity="0" />
        </radialGradient>
        <clipPath id={clipId}>
          <circle cx="40" cy="40" r="40" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect width="80" height="80" fill={`url(#${gradId})`} />
        <rect width="80" height="80" fill={`url(#${gradId}-rim)`} />

        {/* Back hair for long/bob styles */}
        {cfg.hairStyle === 'long' && (
          <path
            d="M20 34 C20 18, 60 18, 60 34 L64 62 C64 66, 16 66, 16 62 Z"
            fill={cfg.hair}
          />
        )}
        {cfg.hairStyle === 'bob' && (
          <path
            d="M21 34 C21 17, 59 17, 59 34 L60 52 C52 56, 28 56, 20 52 Z"
            fill={cfg.hair}
          />
        )}

        {/* Shoulders / attire */}
        <path
          d="M10 82 C12 63, 25 56, 40 56 C55 56, 68 63, 70 82 Z"
          fill={cfg.shirt}
        />
        {/* Subtle collar */}
        <path d="M33 56 L40 65 L47 56" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />

        {/* Neck */}
        <rect x="34" y="45" width="12" height="14" rx="5" fill={cfg.skin} />
        <rect x="34" y="45" width="12" height="5" fill="rgba(0,0,0,0.12)" />

        {/* Ears */}
        <circle cx="25" cy="37" r="3.6" fill={cfg.skin} />
        <circle cx="55" cy="37" r="3.6" fill={cfg.skin} />

        {/* Head */}
        <ellipse cx="40" cy="35" rx="14.5" ry="17" fill={cfg.skin} />

        {/* Subtle cheek/jaw shadow for studio depth */}
        <path
          d="M26 37 C27 47, 33 52, 40 52 C45 52, 50 49, 53 43 C48 48, 35 49, 26 37 Z"
          fill="rgba(0,0,0,0.08)"
        />

        {/* Hair crown styles */}
        {cfg.hairStyle === 'short' && (
          <path
            d="M25 32 C24 19, 34 15, 42 15 C51 15, 56 21, 55 32 C53 26, 47 24, 39 24 C32 24, 27 27, 25 32 Z"
            fill={cfg.hair}
          />
        )}
        {cfg.hairStyle === 'parted' && (
          <path
            d="M25 33 C24 19, 32 14, 42 15 C52 16, 56 22, 55 33 C52 25, 44 23, 35 26 C30 28, 27 30, 25 33 Z"
            fill={cfg.hair}
          />
        )}
        {cfg.hairStyle === 'curly' && (
          <path
            d="M24 31 C22 22, 29 14, 40 14 C51 14, 58 22, 56 31 C53 25, 47 23, 40 23 C33 23, 27 25, 24 31 Z"
            fill={cfg.hair}
          />
        )}
        {(cfg.hairStyle === 'long' || cfg.hairStyle === 'bob') && (
          <path
            d="M24 34 C24 20, 32 15, 40 15 C48 15, 56 20, 56 34 C53 26, 47 23, 39 24 C32 25, 27 28, 24 34 Z"
            fill={cfg.hair}
          />
        )}

        {/* Facial features */}
        <circle cx="34.5" cy="35" r="1.35" fill="#18181B" />
        <circle cx="45.5" cy="35" r="1.35" fill="#18181B" />
        <path d="M31.5 31.8 Q34.5 30.6 37.5 31.8" fill="none" stroke={cfg.hair} strokeWidth="1.2" strokeLinecap="round" />
        <path d="M42.5 31.8 Q45.5 30.6 48.5 31.8" fill="none" stroke={cfg.hair} strokeWidth="1.2" strokeLinecap="round" />

        {cfg.glasses && (
          <g fill="none" stroke="#27272A" strokeWidth="1.3">
            <rect x="29.5" y="32" width="9" height="6.5" rx="2" />
            <rect x="41.5" y="32" width="9" height="6.5" rx="2" />
            <line x1="38.5" y1="35" x2="41.5" y2="35" />
          </g>
        )}

        {/* Smile */}
        <path
          d="M35 43.2 Q40 46.5 45 43.2"
          fill="none"
          stroke="rgba(72,34,22,0.55)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
