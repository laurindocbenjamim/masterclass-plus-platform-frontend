import { VisualMotif } from '../data/platformData';

interface EditorialArtworkProps {
  motif: VisualMotif;
  accentHex: string;
  className?: string;
  label?: string;
}

export function EditorialArtwork({
  motif,
  accentHex,
  className = '',
  label,
}: EditorialArtworkProps) {
  return (
    <div
      className={`relative overflow-hidden bg-[#121216] ${className}`}
      aria-hidden={label ? undefined : true}
    >
      {/* Subtle ambient key light */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25 transition-opacity duration-300 group-hover:opacity-40"
        style={{
          background: `radial-gradient(circle at 76% 24%, ${accentHex}55 0%, transparent 58%), radial-gradient(circle at 18% 85%, ${accentHex}1f 0%, transparent 55%)`,
        }}
      />

      {/* Fine architectural grid texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Domain motif geometry */}
      <svg
        viewBox="0 0 400 240"
        preserveAspectRatio="xMidYMid slice"
        className="relative h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        role={label ? 'img' : undefined}
        aria-label={label}
      >
        {motif === 'orbit' && (
          <g fill="none" strokeWidth="1">
            <circle cx="290" cy="110" r="92" stroke="rgba(255,255,255,0.12)" />
            <circle cx="290" cy="110" r="64" stroke="rgba(255,255,255,0.18)" />
            <circle cx="290" cy="110" r="34" stroke={accentHex} strokeOpacity="0.85" />
            <ellipse
              cx="290"
              cy="110"
              rx="128"
              ry="38"
              transform="rotate(-24 290 110)"
              stroke={accentHex}
              strokeOpacity="0.45"
            />
            <circle cx="232" cy="86" r="4" fill={accentHex} />
            <circle cx="348" cy="134" r="3" fill="rgba(255,255,255,0.7)" />
            <line x1="28" y1="184" x2="372" y2="184" stroke="rgba(255,255,255,0.1)" />
          </g>
        )}

        {motif === 'monolith' && (
          <g>
            <rect
              x="212"
              y="32"
              width="48"
              height="180"
              fill="rgba(255,255,255,0.03)"
              stroke="rgba(255,255,255,0.14)"
            />
            <rect
              x="272"
              y="64"
              width="48"
              height="148"
              fill="rgba(255,255,255,0.05)"
              stroke={accentHex}
              strokeOpacity="0.55"
            />
            <rect
              x="332"
              y="98"
              width="48"
              height="114"
              fill="rgba(255,255,255,0.03)"
              stroke="rgba(255,255,255,0.14)"
            />
            <line x1="24" y1="212" x2="380" y2="212" stroke="rgba(255,255,255,0.18)" />
            <line x1="272" y1="64" x2="320" y2="64" stroke={accentHex} strokeWidth="2" />
            <line x1="40" y1="146" x2="176" y2="146" stroke="rgba(255,255,255,0.1)" />
            <line x1="40" y1="166" x2="142" y2="166" stroke="rgba(255,255,255,0.08)" />
          </g>
        )}

        {motif === 'grid' && (
          <g fill="none">
            {[0, 1, 2, 3].map((row) =>
              [0, 1, 2, 3].map((col) => {
                const active = (row === 1 && col === 2) || (row === 2 && col === 1);
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={196 + col * 42}
                    y={38 + row * 42}
                    width="32"
                    height="32"
                    rx="4"
                    fill={active ? `${accentHex}26` : 'rgba(255,255,255,0.025)'}
                    stroke={active ? accentHex : 'rgba(255,255,255,0.12)'}
                  />
                );
              })
            )}
            <path
              d="M42 162 H164 V96 H212"
              stroke={accentHex}
              strokeOpacity="0.65"
              strokeWidth="1.25"
            />
            <circle cx="42" cy="162" r="3" fill={accentHex} />
            <circle cx="212" cy="96" r="3" fill={accentHex} />
          </g>
        )}

        {motif === 'prism' && (
          <g fill="none">
            <polygon
              points="265,30 356,196 174,196"
              fill="rgba(255,255,255,0.03)"
              stroke="rgba(255,255,255,0.18)"
            />
            <polygon
              points="265,58 332,182 198,182"
              stroke={accentHex}
              strokeOpacity="0.6"
            />
            <polygon
              points="265,86 308,166 222,166"
              stroke="rgba(255,255,255,0.22)"
            />
            <line x1="20" y1="142" x2="244" y2="118" stroke={accentHex} strokeOpacity="0.5" />
            <line x1="292" y1="118" x2="388" y2="94" stroke="rgba(255,255,255,0.35)" />
            <line x1="292" y1="118" x2="388" y2="146" stroke="rgba(255,255,255,0.18)" />
          </g>
        )}

        {motif === 'wave' && (
          <g fill="none">
            {[0, 1, 2, 3, 4].map((idx) => (
              <path
                key={idx}
                d={`M -10 ${78 + idx * 24} C 95 ${28 + idx * 22}, 190 ${145 + idx * 14}, 305 ${66 + idx * 22} S 380 ${110 + idx * 18}, 420 ${78 + idx * 20}`}
                stroke={idx === 2 ? accentHex : 'rgba(255,255,255,0.16)'}
                strokeOpacity={idx === 2 ? 0.85 : 0.7 - idx * 0.1}
                strokeWidth={idx === 2 ? 1.6 : 1}
              />
            ))}
          </g>
        )}

        {motif === 'contour' && (
          <g fill="none">
            {[28, 52, 78, 106, 136, 168].map((r, i) => (
              <ellipse
                key={r}
                cx="306"
                cy="128"
                rx={r * 1.15}
                ry={r * 0.68}
                transform="rotate(-14 306 128)"
                stroke={i === 1 || i === 3 ? accentHex : 'rgba(255,255,255,0.14)'}
                strokeOpacity={i === 1 ? 0.8 : i === 3 ? 0.45 : 0.8}
              />
            ))}
            <line x1="24" y1="68" x2="132" y2="68" stroke="rgba(255,255,255,0.12)" />
          </g>
        )}
      </svg>

      {/* Bottom edge scrim for crisp card boundary separation */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#111114] to-transparent" />
    </div>
  );
}
