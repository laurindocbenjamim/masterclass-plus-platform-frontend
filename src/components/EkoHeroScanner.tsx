import React, { useEffect, useRef, useState } from 'react';
import { BrainSignalDiagram, CornerReticle } from './EkoBrandMark';

export type HeroScanKey = 'pdf' | 'bio' | 'brain';

export interface HeroScanItem {
  key: HeroScanKey;
  label: string;
  /** Normalized bounding box in source image space (0..1 of 16:9 image) */
  normBox: { x: number; y: number; w: number; h: number };
  panelSide: 'right' | 'left';
  maxSources: number;
  rows: { label: string; value: string }[];
}

export const HERO_SCAN_ITEMS: HeroScanItem[] = [
  {
    key: 'pdf',
    label: 'PDF Medical Analysis',
    normBox: { x: 0.318, y: 0.1, w: 0.109, h: 0.232 },
    panelSide: 'right',
    maxSources: 42,
    rows: [
      { label: 'Document', value: 'Lab PDF' },
      { label: 'Biomarkers', value: '42 fields' },
      { label: 'Confidence', value: '99.4%' },
    ],
  },
  {
    key: 'bio',
    label: 'Cells, Proteins & Foods',
    normBox: { x: 0.442, y: 0.43, w: 0.165, h: 0.162 },
    panelSide: 'right',
    maxSources: 28,
    rows: [
      { label: 'Matrix', value: 'Cell / Protein' },
      { label: 'Fold match', value: '98.4%' },
      { label: 'Compounds', value: '19 food' },
    ],
  },
  {
    key: 'brain',
    label: 'Brain & Processing',
    normBox: { x: 0.718, y: 0.165, w: 0.106, h: 0.172 },
    panelSide: 'left',
    maxSources: 116,
    rows: [
      { label: 'Modality', value: 'MRI + EEG' },
      { label: 'Regions', value: '116 mapped' },
      { label: 'Peak band', value: '10.2 Hz α' },
    ],
  },
];

interface ImgProjection {
  ox: number;
  oy: number;
  ow: number;
  oh: number;
  cw: number;
  ch: number;
}

const IMAGE_ASPECT = 16 / 9;
const ALIGN_X = 0.5;
const ALIGN_Y = 0.22; // matches object-[50%_22%] so top shelf is always framed

function computeCoverProjection(cw: number, ch: number): ImgProjection {
  if (cw <= 0 || ch <= 0) {
    return { ox: 0, oy: 0, ow: 0, oh: 0, cw: 0, ch: 0 };
  }
  const containerAspect = cw / ch;
  let ow = cw;
  let oh = ch;
  if (containerAspect > IMAGE_ASPECT) {
    ow = cw;
    oh = cw / IMAGE_ASPECT;
  } else {
    oh = ch;
    ow = ch * IMAGE_ASPECT;
  }
  const ox = (cw - ow) * ALIGN_X;
  const oy = (ch - oh) * ALIGN_Y;
  return { ox, oy, ow, oh, cw, ch };
}

function projectNormBox(box: { x: number; y: number; w: number; h: number }, p: ImgProjection) {
  return {
    x: p.ox + box.x * p.ow,
    y: p.oy + box.y * p.oh,
    w: box.w * p.ow,
    h: box.h * p.oh,
  };
}

/** Smooth minimum-jerk quintic easing for realistic camera/scanner pans */
function easeInOutQuint(t: number): number {
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
}

interface EkoHeroScannerProps {
  heroImg: string;
  cellsPreviewImg: string;
  activeIdx: number;
  onSelectIdx: (idx: number) => void;
  paused: boolean;
}

export function EkoHeroScanner({
  heroImg,
  cellsPreviewImg,
  activeIdx,
  onSelectIdx,
}: EkoHeroScannerProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const hRailRef = useRef<HTMLDivElement>(null);
  const vRailRef = useRef<HTMLDivElement>(null);
  const beamWrapRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const leaderPathRef = useRef<SVGLineElement>(null);
  const leaderDotRef = useRef<SVGCircleElement>(null);

  // Content phase state (only updated ~4 times per stop, never per animation frame)
  const [lockedIdx, setLockedIdx] = useState(activeIdx);
  const [isTraveling, setIsTraveling] = useState(false);
  const [heroPhase, setHeroPhase] = useState<0 | 1 | 2 | 3>(0);
  const [sourceTick, setSourceTick] = useState(1);

  // Hotspots projected to exact object-cover coordinates for clicking
  const [hotspotRects, setHotspotRects] = useState<
    { key: HeroScanKey; label: string; x: number; y: number; w: number; h: number }[]
  >([]);

  // Mutable animation state inside rAF (zero React re-renders per frame)
  const projRef = useRef<ImgProjection>({ ox: 0, oy: 0, ow: 0, oh: 0, cw: 0, ch: 0 });
  const currentRectRef = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const animRef = useRef<{
    rafId: number | null;
    startTime: number;
    duration: number;
    from: { x: number; y: number; w: number; h: number };
    to: { x: number; y: number; w: number; h: number };
    arcOffset: number;
    targetIdx: number;
  }>({
    rafId: null,
    startTime: 0,
    duration: 1050,
    from: { x: 0, y: 0, w: 0, h: 0 },
    to: { x: 0, y: 0, w: 0, h: 0 },
    arcOffset: 0,
    targetIdx: activeIdx,
  });

  const applyFrame = (
    rect: { x: number; y: number; w: number; h: number },
    scale: number,
    travelIntensity: number,
    targetItem: HeroScanItem
  ) => {
    const p = projRef.current;
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;

    if (reticleRef.current) {
      reticleRef.current.style.transform = `translate3d(${rect.x}px, ${rect.y}px, 0) scale(${scale})`;
      reticleRef.current.style.width = `${rect.w}px`;
      reticleRef.current.style.height = `${rect.h}px`;
    }

    if (hRailRef.current) {
      hRailRef.current.style.transform = `translate3d(0, ${cy}px, 0)`;
      hRailRef.current.style.opacity = `${0.08 + travelIntensity * 0.42}`;
    }

    if (vRailRef.current) {
      vRailRef.current.style.transform = `translate3d(${cx}px, 0, 0)`;
      vRailRef.current.style.opacity = `${0.08 + travelIntensity * 0.42}`;
    }

    if (beamWrapRef.current) {
      beamWrapRef.current.style.opacity = `${Math.max(0.1, 1 - travelIntensity * 0.9)}`;
    }

    if (labelRef.current) {
      labelRef.current.style.transform = `translate3d(${rect.x}px, ${Math.max(8, rect.y - 26)}px, 0)`;
    }

    // Position the floating EkoFile card cleanly beside the target product
    if (panelRef.current && p.cw > 0) {
      const panelW = 236;
      const gap = 28;
      let px = targetItem.panelSide === 'right' ? rect.x + rect.w + gap : rect.x - panelW - gap;
      // Keep inside viewport bounds with generous margin
      px = Math.max(16, Math.min(p.cw - panelW - 16, px));
      const py = Math.max(16, Math.min(p.ch - 295, rect.y + 4));

      panelRef.current.style.transform = `translate3d(${px}px, ${py}px, 0)`;

      // Dynamic leader line connecting reticle side edge to panel side edge
      if (leaderPathRef.current && leaderDotRef.current) {
        const fromRight = px > cx;
        const x1 = fromRight ? rect.x + rect.w : rect.x;
        const y1 = rect.y + Math.min(rect.h * 0.42, 62);
        const x2 = fromRight ? px : px + panelW;
        const y2 = py + 24;

        leaderPathRef.current.setAttribute('x1', `${x1}`);
        leaderPathRef.current.setAttribute('y1', `${y1}`);
        leaderPathRef.current.setAttribute('x2', `${x2}`);
        leaderPathRef.current.setAttribute('y2', `${y2}`);
        leaderPathRef.current.style.opacity = `${Math.max(0, 0.72 - travelIntensity * 0.72)}`;

        leaderDotRef.current.setAttribute('cx', `${x1}`);
        leaderDotRef.current.setAttribute('cy', `${y1}`);
        leaderDotRef.current.style.opacity = `${Math.max(0, 1 - travelIntensity)}`;
      }
    }
  };

  // Measure container & compute exact object-cover projection
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateSize = () => {
      const rect = stage.getBoundingClientRect();
      const proj = computeCoverProjection(rect.width, rect.height);
      projRef.current = proj;

      setHotspotRects(
        HERO_SCAN_ITEMS.map((item) => {
          const b = projectNormBox(item.normBox, proj);
          return { key: item.key, label: item.label, ...b };
        })
      );

      const targetItem = HERO_SCAN_ITEMS[animRef.current.targetIdx] ?? HERO_SCAN_ITEMS[0];
      const targetBox = projectNormBox(targetItem.normBox, proj);
      currentRectRef.current = targetBox;
      animRef.current.to = targetBox;
      applyFrame(targetBox, 1, 0, targetItem);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // Animate smoothly via rAF whenever activeIdx changes
  useEffect(() => {
    const p = projRef.current;
    const targetItem = HERO_SCAN_ITEMS[activeIdx];
    const targetBox = projectNormBox(targetItem.normBox, p);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (animRef.current.rafId !== null) {
      window.cancelAnimationFrame(animRef.current.rafId);
      animRef.current.rafId = null;
    }

    // First mount or reduced motion: snap cleanly in place
    if (!currentRectRef.current || reducedMotion || p.cw === 0) {
      currentRectRef.current = targetBox;
      animRef.current.targetIdx = activeIdx;
      setLockedIdx(activeIdx);
      setIsTraveling(false);
      if (p.cw > 0) applyFrame(targetBox, 1, 0, targetItem);
      return;
    }

    const from = { ...currentRectRef.current };
    const dx = targetBox.x + targetBox.w / 2 - (from.x + from.w / 2);
    const dy = targetBox.y + targetBox.h / 2 - (from.y + from.h / 2);
    const dist = Math.hypot(dx, dy);

    // If practically already on target, skip travel
    if (dist < 4) {
      currentRectRef.current = targetBox;
      animRef.current.targetIdx = activeIdx;
      setLockedIdx(activeIdx);
      setIsTraveling(false);
      applyFrame(targetBox, 1, 0, targetItem);
      return;
    }

    // Natural travel duration scaled by physical distance across shelf (850ms - 1200ms)
    const duration = Math.min(1250, Math.max(850, 620 + dist * 0.68));
    // Gentle subtle curved arc perpendicular to travel (like an optical arm/lens sweep)
    const arcOffset = Math.min(28, dist * 0.055) * (dx >= 0 ? -1 : 1);

    animRef.current = {
      rafId: null,
      startTime: performance.now(),
      duration,
      from,
      to: targetBox,
      arcOffset,
      targetIdx: activeIdx,
    };

    setIsTraveling(true);
    setHeroPhase(0);

    const step = (now: number) => {
      const a = animRef.current;
      const elapsed = now - a.startTime;
      const rawT = Math.min(1, elapsed / a.duration);
      const t = easeInOutQuint(rawT);

      // Gentle bell curve for arc and optical breathing while moving
      const bell = Math.sin(rawT * Math.PI);
      const x = a.from.x + (a.to.x - a.from.x) * t;
      const y = a.from.y + (a.to.y - a.from.y) * t + a.arcOffset * bell;
      const w = a.from.w + (a.to.w - a.from.w) * t;
      const h = a.from.h + (a.to.h - a.from.h) * t;

      // Subtle breathing expansion mid-flight, tight magnetic settle on lock-on
      const scale = 1 + 0.065 * bell;
      const current = { x, y, w, h };
      currentRectRef.current = current;

      applyFrame(current, scale, bell, targetItem);

      if (rawT < 1) {
        animRef.current.rafId = window.requestAnimationFrame(step);
      } else {
        animRef.current.rafId = null;
        currentRectRef.current = a.to;
        applyFrame(a.to, 1, 0, targetItem);
        setLockedIdx(activeIdx);
        setIsTraveling(false);
      }
    };

    animRef.current.rafId = window.requestAnimationFrame(step);

    return () => {
      if (animRef.current.rafId !== null) {
        window.cancelAnimationFrame(animRef.current.rafId);
        animRef.current.rafId = null;
      }
    };
  }, [activeIdx]);

  // Trigger EkoFile scan card row & action reveal choreography once locked on
  useEffect(() => {
    if (isTraveling) return;
    const item = HERO_SCAN_ITEMS[lockedIdx];
    setHeroPhase(0);
    setSourceTick(1);

    const t1 = window.setTimeout(() => setHeroPhase(1), 240);
    const t2 = window.setTimeout(() => setHeroPhase(2), 950);
    const t3 = window.setTimeout(() => setHeroPhase(3), 1850);

    let tick = 1;
    const counter = window.setInterval(() => {
      tick = Math.min(item.maxSources, tick + 2);
      setSourceTick(tick);
      if (tick >= item.maxSources) window.clearInterval(counter);
    }, 85);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearInterval(counter);
    };
  }, [lockedIdx, isTraveling]);

  const displayedItem = HERO_SCAN_ITEMS[lockedIdx];

  return (
    <div
      ref={stageRef}
      className="relative h-[360px] w-full overflow-hidden sm:h-auto sm:aspect-[16/9] sm:max-h-[720px]"
    >
      <img
        src={heroImg}
        alt="Minimalist studio shelves displaying medical PDF reports, cellular protein specimens, and an anatomical brain model scanned by eko+"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover object-[50%_22%]"
      />

      {/* Subtle bottom fade into warm white so headline reads crisp */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#F7F6F3] via-[#F7F6F3]/80 to-transparent sm:h-48" />

      {/* Optical crosshair tracking rails following the scanner center */}
      <div
        ref={hRailRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#5B52F0]/70 to-transparent will-change-transform"
        style={{ opacity: 0.08 }}
      />
      <div
        ref={vRailRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-px bg-gradient-to-b from-transparent via-[#5B52F0]/70 to-transparent will-change-transform"
        style={{ opacity: 0.08 }}
      />

      {/* Dynamic SVG leader line connecting reticle to floating EkoFile card */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full sm:block"
      >
        <line
          ref={leaderPathRef}
          stroke="#5B52F0"
          strokeWidth="1.25"
          strokeDasharray="3 3"
          style={{ opacity: 0, transition: 'opacity 260ms ease' }}
        />
        <circle
          ref={leaderDotRef}
          r="3.2"
          fill="#5B52F0"
          style={{ opacity: 0, transition: 'opacity 260ms ease' }}
        />
      </svg>

      {/* Clickable product hotspot boxes mapped to exact object-cover coords */}
      {hotspotRects.map((box, idx) => {
        const isCurrent = idx === activeIdx;
        return (
          <button
            key={box.key}
            type="button"
            onClick={() => onSelectIdx(idx)}
            aria-label={`Inspect ${box.label}`}
            style={{
              transform: `translate3d(${box.x}px, ${box.y}px, 0)`,
              width: `${box.w}px`,
              height: `${box.h}px`,
            }}
            className={`absolute left-0 top-0 z-20 rounded-[2px] transition-colors duration-300 focus-visible:outline-none ${
              isCurrent
                ? 'cursor-default'
                : 'border border-dashed border-[#5B52F0]/25 bg-transparent hover:border-[#5B52F0]/65 hover:bg-[#635BFF]/[0.06]'
            }`}
          />
        );
      })}

      {/* Floating tracking badge gliding directly above the reticle */}
      <span
        ref={labelRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-30 inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] bg-[#5B52F0] px-2 py-0.5 font-mono text-[9px] font-semibold text-white shadow-sm will-change-transform sm:text-[10px]"
      >
        <span
          className={`h-1.5 w-1.5 rounded-full bg-white ${
            isTraveling ? 'animate-ping' : 'animate-pulse'
          }`}
        />
        {isTraveling ? 'Scanning…' : displayedItem.label}
      </span>

      {/* SINGLE GPU-ACCELERATED GLIDING OPTICAL RETICLE */}
      <div
        ref={reticleRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 origin-center rounded-[2px] bg-[#5B52F0]/[0.07] shadow-[0_0_24px_rgba(91,82,240,0.18)] will-change-transform"
      >
        <div
          ref={beamWrapRef}
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2px] transition-opacity duration-300"
        >
          <div className="eko-scan-beam absolute inset-x-0 top-0 h-full border-b-[2px] border-[#635BFF] bg-gradient-to-b from-transparent via-[#635BFF]/[0.14] to-[#635BFF]/65" />
        </div>
        <CornerReticle
          colorClass="border-[#5B52F0]"
          sizeClass="h-3.5 w-3.5 sm:h-5 sm:w-5"
          strokeClass="border-[2px]"
        />
      </div>

      {/* Compact mobile live-scan strip */}
      <div
        className={`pointer-events-none absolute inset-x-4 bottom-4 z-30 flex items-center justify-between gap-2 rounded-[8px] border border-black/[0.08] bg-white/95 px-3 py-2 shadow-lg backdrop-blur-md transition-opacity duration-300 sm:hidden ${
          isTraveling ? 'opacity-40' : 'opacity-100'
        }`}
      >
        <div className="flex items-center gap-2 text-[11px]">
          <span className="h-2 w-2 rounded-[2px] border border-[#635BFF] bg-[#635BFF]/20" />
          <span className="font-semibold text-[#0B0B0D]">{displayedItem.label}</span>
        </div>
        <span className="font-mono text-[10px] font-semibold text-[#5B52F0] tabular-nums">
          {displayedItem.rows[0].label}: {displayedItem.rows[0].value}
        </span>
      </div>

      {/* Floating EkoFile Scanner Card attached beside the locked product */}
      <div
        ref={panelRef}
        className={`pointer-events-auto absolute left-0 top-0 z-30 hidden w-[236px] space-y-2.5 will-change-transform transition-opacity duration-300 sm:block ${
          isTraveling ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {/* Primary DataFile Specs Card */}
        <div className="overflow-hidden rounded-[8px] border border-black/[0.08] bg-white/95 shadow-[0_14px_38px_rgba(12,12,18,0.12)] backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-black/[0.06] px-3 py-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0B0B0D]">
              <span className="h-2.5 w-2.5 rounded-[2px] border border-[#635BFF] bg-[#635BFF]/15" />
              DataFile
            </span>
            <span className="font-mono text-[10px] text-[#7A7A86] tabular-nums">
              {sourceTick} signals
            </span>
          </div>
          <div className="divide-y divide-black/[0.05] px-3 py-1">
            {displayedItem.rows.map((row, rIdx) => {
              const visible = heroPhase >= 1 || rIdx === 0;
              return (
                <div
                  key={row.label}
                  className={`flex items-center justify-between py-1.5 text-[11px] transition-opacity duration-300 ${
                    visible ? 'opacity-100' : 'opacity-20'
                  }`}
                >
                  <span className="text-[#7A7A86]">{row.label}</span>
                  <span className="font-semibold text-[#0B0B0D] tabular-nums">{row.value}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Secondary Processing Card */}
        {heroPhase >= 2 && (
          <div className="overflow-hidden rounded-[8px] border border-black/[0.08] bg-white/95 shadow-[0_14px_38px_rgba(12,12,18,0.12)] backdrop-blur-md eko-pop-in">
            {displayedItem.key === 'pdf' && (
              <div className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-[#0B0B0D]">Ingest &amp; verify</p>
                    <p className="text-[10px] text-[#7A7A86]">Medical PDF · 4 pages</p>
                  </div>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9.5px] font-semibold ${
                      heroPhase >= 3
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {heroPhase >= 3 ? 'Structured' : 'Parsing'}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-black/[0.06] pt-2 text-[10px]">
                  <div>
                    <p className="text-[#7A7A86]">HbA1c raw</p>
                    <p className="mt-0.5 font-mono text-[12px] font-bold text-[#0B0B0D] tabular-nums">
                      {heroPhase >= 3 ? '5.7 %' : 'OCR…'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#7A7A86]">Ref range</p>
                    <p className="mt-0.5 font-mono text-[12px] font-bold text-[#0B0B0D] tabular-nums">
                      &lt; 5.7 %
                    </p>
                  </div>
                </div>
              </div>
            )}

            {displayedItem.key === 'bio' && (
              <div className="p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-[#0B0B0D]">
                      Analyze cellular matrix
                    </p>
                    <p className="text-[10px] text-[#7A7A86]">Cells · Protein · Nutrients</p>
                  </div>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9.5px] font-semibold ${
                      heroPhase >= 3
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {heroPhase >= 3 ? 'Indexed' : 'Analyzing'}
                  </span>
                </div>
                <div className="relative h-24 overflow-hidden rounded-[6px] bg-[#ECEAE6]">
                  {heroPhase >= 3 ? (
                    <img
                      src={cellsPreviewImg}
                      alt="Translucent cells, folded protein ribbon, and botanical food cross-section"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover eko-pop-in"
                    />
                  ) : (
                    <div className="relative h-full w-full overflow-hidden bg-[#E9E7E3]">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/70 to-transparent eko-shimmer" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {displayedItem.key === 'brain' && (
              <div className="p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-[#0B0B0D]">Process EEG &amp; MRI</p>
                    <p className="text-[10px] text-[#7A7A86]">Cortical signal trace</p>
                  </div>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9.5px] font-semibold ${
                      heroPhase >= 3
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-[#EEF0FF] text-[#5B52F0]'
                    }`}
                  >
                    {heroPhase >= 3 ? 'Processed' : 'Filtering'}
                  </span>
                </div>
                <div className="relative h-24 overflow-hidden rounded-[6px] border border-black/[0.06] bg-[#0F1016]">
                  {heroPhase >= 3 ? (
                    <>
                      <BrainSignalDiagram />
                      <span className="absolute bottom-1.5 left-1.5 rounded bg-white/95 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#0B0B0D] shadow-sm">
                        α · 10.2 Hz
                      </span>
                    </>
                  ) : (
                    <div className="relative h-full w-full overflow-hidden bg-[#171822]">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent eko-shimmer" />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
