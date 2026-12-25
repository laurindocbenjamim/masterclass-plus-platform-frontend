import React from 'react';

interface EkoWordmarkProps {
  prefixDot?: boolean;
  capitalized?: boolean;
  className?: string;
  plusClassName?: string;
  dark?: boolean;
}

/**
 * Renders the exact eko wordmark with the "+" symbol centered directly above the "o".
 */
export function EkoWordmark({
  prefixDot = false,
  capitalized = false,
  className = '',
  plusClassName = '',
  dark = false,
}: EkoWordmarkProps) {
  const lead = capitalized ? 'Ek' : 'ek';
  return (
    <span
      className={`inline-flex items-baseline font-display font-bold tracking-[-0.04em] leading-none select-none ${
        dark ? 'text-white' : 'text-[#0A0A0D]'
      } ${className}`}
      aria-label={prefixDot ? '.eko+' : capitalized ? 'Eko+' : 'eko+'}
    >
      {prefixDot && <span className="mr-[0.04em]">.</span>}
      <span>{lead}</span>
      <span className="relative inline-block">
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -top-[0.46em] -translate-x-1/2 font-sans text-[0.52em] font-bold leading-none ${
            plusClassName || 'text-current'
          }`}
        >
          +
        </span>
        <span>o</span>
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
 * Monochrome brand marks matching the Trusted By strip in the reference video.
 */
export function TrustedBrandLogos() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 sm:justify-between">
      {/* LEGO */}
      <div className="flex h-10 w-16 items-center justify-center bg-[#9EA1A6] text-white font-display font-black italic tracking-tight text-sm select-none">
        LEGO
      </div>
      {/* MATTEL */}
      <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#9EA1A6] text-[#9EA1A6] font-display font-extrabold text-[8px] tracking-wider select-none">
        MATTEL
      </div>
      {/* P&G */}
      <div className="font-display text-3xl font-black italic tracking-[-0.06em] text-[#9EA1A6] select-none">
        P&amp;G
      </div>
      {/* GRACO */}
      <div className="font-display text-2xl font-extrabold tracking-[0.06em] text-[#9EA1A6] select-none">
        GRACO
      </div>
      {/* mockingbird */}
      <div className="font-display text-2xl font-bold tracking-[-0.04em] text-[#9EA1A6] lowercase select-none">
        mockingbird
      </div>
    </div>
  );
}

/**
 * Minimalist kettle descale diagram shown inside the hero kettle "How do I descale?" card.
 */
export function KettleDescaleDiagram() {
  return (
    <svg viewBox="0 0 180 100" className="h-full w-full" role="img" aria-label="Kettle descaling step diagram">
      <rect width="180" height="100" rx="8" fill="#F4F3F0" />
      {/* Kettle body */}
      <path
        d="M66 32 L106 32 L114 78 Q114 82 108 82 L64 82 Q58 82 58 78 Z"
        fill="#FFFFFF"
        stroke="#B8B6B0"
        strokeWidth="1.5"
      />
      {/* Spout */}
      <path d="M65 39 L51 35 L58 51" fill="#FFFFFF" stroke="#B8B6B0" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Lid */}
      <path d="M68 32 Q86 24 104 32" fill="#ECEAE5" stroke="#B8B6B0" strokeWidth="1.5" />
      {/* Handle */}
      <path
        d="M108 38 C126 38 128 70 112 72"
        fill="none"
        stroke="#7C6EE4"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Water fill line & bubbles */}
      <path d="M61 60 Q86 55 111 60 L112 79 Q112 81 108 81 L64 81 Q60 81 60 79 Z" fill="#DDD9FA" />
      <circle cx="76" cy="69" r="2.2" fill="#7C6EE4" opacity="0.6" />
      <circle cx="88" cy="73" r="1.8" fill="#7C6EE4" opacity="0.5" />
      <circle cx="96" cy="66" r="2.5" fill="#7C6EE4" opacity="0.65" />
      {/* Measurement callout */}
      <path d="M40 58 L54 58" stroke="#635BFF" strokeWidth="1.2" strokeDasharray="2 2" />
      <circle cx="38" cy="58" r="2" fill="#635BFF" />
    </svg>
  );
}
