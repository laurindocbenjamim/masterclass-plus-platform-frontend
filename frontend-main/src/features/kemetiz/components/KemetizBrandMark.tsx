import React from 'react';

interface KemetizWordmarkProps {
  prefixDot?: boolean;
  capitalized?: boolean;
  className?: string;
  plusClassName?: string;
  dark?: boolean;
}

/**
 * Renders the distinctive two-color Kemetiz brand mark:
 * obsidian/white "kemet" + electric indigo "iz" paired with a minimal optical reticle emblem.
 */
export function KemetizWordmark({
  prefixDot = false,
  capitalized = false,
  className = '',
  dark = false,
}: KemetizWordmarkProps) {
  const lead = capitalized ? 'Kemet' : 'kemet';
  const tail = 'iz';
  const accentColor = dark ? 'text-[#8B85FF]' : 'text-[#5B52F0]';
  const accentBg = dark ? 'bg-[#8B85FF]' : 'bg-[#5B52F0]';
  const baseColor = dark ? 'text-white' : 'text-[#0A0A0D]';
  const frameStroke = dark ? '#FFFFFF' : '#0A0A0D';
  const coreFill = dark ? '#8B85FF' : '#5B52F0';

  return (
    <span
      className={`inline-flex items-center gap-[0.34em] font-display font-bold tracking-[-0.04em] leading-none select-none ${baseColor} ${className}`}
      aria-label={capitalized ? 'Kemetiz' : 'kemetiz'}
    >
      {/* Minimal two-color optical viewfinder emblem */}
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="h-[0.92em] w-[0.92em] shrink-0"
      >
        <path
          d="M4 9V5.5C4 4.67 4.67 4 5.5 4H9M15 4H18.5C19.33 4 20 4.67 20 5.5V9M20 15V18.5C20 19.33 19.33 20 18.5 20H15M9 20H5.5C4.67 20 4 19.33 4 18.5V15"
          fill="none"
          stroke={frameStroke}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="4.1" fill={coreFill} />
      </svg>

      <span className="inline-flex items-baseline">
        {prefixDot && (
          <span
            aria-hidden="true"
            className={`mr-[0.12em] inline-block h-[0.18em] w-[0.18em] shrink-0 rounded-full ${accentBg}`}
          />
        )}
        <span>{lead}</span>
        <span className={`relative font-extrabold ${accentColor}`}>
          {tail}
          <span
            aria-hidden="true"
            className={`absolute inset-x-0 -bottom-[0.09em] h-[0.09em] rounded-full ${accentBg} opacity-90`}
          />
        </span>
      </span>
    </span>
  );
}

/**
 * Renders the signature four-corner indigo focus reticle (⌜ ⌝ ⌞ ⌟).
 */
export function CornerReticle({
  colorClass = 'border-[#635BFF]',
  sizeClass = 'h-3.5 w-3.5',
  strokeClass = 'border-[1.75px]',
  className = '',
}: {
  colorClass?: string;
  sizeClass?: string;
  strokeClass?: string;
  className?: string;
}) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      <span className={`absolute -left-[1px] -top-[1px] ${sizeClass} ${strokeClass} ${colorClass} border-b-0 border-r-0`} />
      <span className={`absolute -right-[1px] -top-[1px] ${sizeClass} ${strokeClass} ${colorClass} border-b-0 border-l-0`} />
      <span className={`absolute -bottom-[1px] -left-[1px] ${sizeClass} ${strokeClass} ${colorClass} border-r-0 border-t-0`} />
      <span className={`absolute -bottom-[1px] -right-[1px] ${sizeClass} ${strokeClass} ${colorClass} border-l-0 border-t-0`} />
    </div>
  );
}

/**
 * Monochrome institutional wordmarks for the Trusted By strip (biomedical & data research domain).
 */
export function TrustedBrandLogos() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 sm:justify-between">
      <div className="font-display text-lg font-extrabold tracking-[0.14em] text-[#9EA1A6] uppercase select-none">
        BIOGENIX
      </div>
      <div className="font-eko-serif text-xl font-semibold tracking-tight text-[#9EA1A6] select-none">
        NordicMed
      </div>
      <div className="font-mono text-base font-bold tracking-[0.16em] text-[#9EA1A6] uppercase select-none">
        HELIX·LAB
      </div>
      <div className="font-display text-lg font-bold tracking-[0.06em] text-[#9EA1A6] select-none">
        Veritas Clinical
      </div>
      <div className="font-display text-xl font-semibold tracking-[-0.03em] text-[#9EA1A6] lowercase select-none">
        neurocore
      </div>
    </div>
  );
}

/**
 * Minimalist neural EEG / signal-processing waveform diagram shown inside the Brain analysis card.
 */
export function BrainSignalDiagram() {
  return (
    <svg
      viewBox="0 0 220 96"
      className="h-full w-full"
      role="img"
      aria-label="Processed neural EEG alpha and beta signal waveform"
    >
      <rect width="220" height="96" rx="6" fill="#0F1016" />
      <path
        d="M0 24 H220 M0 48 H220 M0 72 H220 M55 0 V96 M110 0 V96 M165 0 V96"
        stroke="#FFFFFF"
        strokeOpacity="0.06"
        strokeWidth="1"
      />
      <path
        d="M8 58 Q20 42 32 58 T56 54 T80 62 T104 44 T128 56 T152 38 T176 58 T212 52"
        fill="none"
        stroke="#9A9AA8"
        strokeOpacity="0.45"
        strokeWidth="1.25"
      />
      <path
        d="M8 50 C26 20, 44 80, 62 46 S98 18, 116 48 S152 80, 170 42 S196 28, 212 46"
        fill="none"
        stroke="#635BFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="116" cy="48" r="3.5" fill="#9A95FF" />
      <circle cx="170" cy="42" r="3.5" fill="#FFFFFF" />
    </svg>
  );
}
