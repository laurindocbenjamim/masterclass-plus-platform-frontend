import React, { useEffect, useRef, useState } from 'react';
import { BrainSignalDiagram, CornerReticle } from './KemetizBrandMark';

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
    label: 'Blood Analysis PDF',
    normBox: { x: 0.324, y: 0.086, w: 0.114, h: 0.256 },
    panelSide: 'right',
    maxSources: 24,
    rows: [
      { label: 'Report', value: 'CBC + Chem' },
      { label: 'Parameters', value: '24 rows' },
      { label: 'Confidence', value: '99.6%' },
    ],
  },
  {
    key: 'bio',
    label: 'Cells, Proteins & Foods',
    normBox: { x: 0.438, y: 0.448, w: 0.192, h: 0.168 },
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
    normBox: { x: 0.672, y: 0.156, w: 0.116, h: 0.188 },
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
const ALIGN_Y = 0.25;
const BG_SCALE = 1.16; // Extra bleed margin so diagonal top-left to bottom-right drift never exposes edges

function computeScaledCoverProjection(
  cw: number,
  ch: number,
  driftX: number,
  driftY: number
): ImgProjection {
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
  // Account for centered CSS scale(BG_SCALE) + translate3d(driftX, driftY, 0)
  const scaledW = ow * BG_SCALE;
  const scaledH = oh * BG_SCALE;
  const ox = (cw - scaledW) * ALIGN_X + driftX;
  const oy = (ch - oh) * ALIGN_Y - (scaledH - oh) * 0.5 + driftY;
  return { ox, oy, ow: scaledW, oh: scaledH, cw, ch };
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

interface KemetizHeroScannerProps {
  heroImg: string;
  cellsPreviewImg: string;
  activeIdx: number;
  onSelectIdx: (idx: number) => void;
  paused: boolean;
}

export function KemetizHeroScanner({
  heroImg,
  cellsPreviewImg,
  activeIdx,
  onSelectIdx,
}: KemetizHeroScannerProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const bgImgRef = useRef<HTMLImageElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const hRailRef = useRef<HTMLDivElement>(null);
  const vRailRef = useRef<HTMLDivElement>(null);
  const beamWrapRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const leaderPathRef = useRef<SVGLineElement>(null);
  const leaderDotRef = useRef<SVGCircleElement>(null);
  const hotspotRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Content phase state (updated sparingly, never per frame)
  const [lockedIdx, setLockedIdx] = useState(activeIdx);
  const [isTraveling, setIsTraveling] = useState(false);
  const [heroPhase, setHeroPhase] = useState<0 | 1 | 2 | 3>(0);
  const [sourceTick, setSourceTick] = useState(1);

  // Unified mutable animation state driven by a single continuous rAF loop
  const sizeRef = useRef<{ cw: number; ch: number }>({ cw: 0, ch: 0 });
  const activeIdxRef = useRef<number>(activeIdx);
  const reducedRef = useRef<boolean>(false);
  const travelRef = useRef<{
    active: boolean;
    startTime: number;
    duration: number;
    fromNorm: { x: number; y: number; w: number; h: number };
    toNorm: { x: number; y: number; w: number; h: number };
    arcNormY: number;
    targetIdx: number;
  }>({
    active: false,
    startTime: 0,
    duration: 1050,
    fromNorm: { ...HERO_SCAN_ITEMS[0].normBox },
    toNorm: { ...HERO_SCAN_ITEMS[0].normBox },
    arcNormY: 0,
    targetIdx: 0,
  });
  const currentNormRef = useRef<{ x: number; y: number; w: number; h: number }>({
    ...HERO_SCAN_ITEMS[0].normBox,
  });

  // Trigger smooth normalized-space travel whenever activeIdx changes
  useEffect(() => {
    const prevIdx = activeIdxRef.current;
    activeIdxRef.current = activeIdx;
    const targetItem = HERO_SCAN_ITEMS[activeIdx];

    if (reducedRef.current || prevIdx === activeIdx) {
      currentNormRef.current = { ...targetItem.normBox };
      travelRef.current.active = false;
      travelRef.current.targetIdx = activeIdx;
      setLockedIdx(activeIdx);
      setIsTraveling(false);
      return;
    }

    const fromNorm = { ...currentNormRef.current };
    const toNorm = { ...targetItem.normBox };
    const dx = toNorm.x + toNorm.w / 2 - (fromNorm.x + fromNorm.w / 2);
    const dy = toNorm.y + toNorm.h / 2 - (fromNorm.y + fromNorm.h / 2);
    const dist = Math.hypot(dx, dy);

    const duration = Math.min(1300, Math.max(920, 760 + dist * 920));
    travelRef.current = {
      active: true,
      startTime: performance.now(),
      duration,
      fromNorm,
      toNorm,
      arcNormY: (dx >= 0 ? -1 : 1) * Math.min(0.032, dist * 0.08),
      targetIdx: activeIdx,
    };

    setIsTraveling(true);
    setHeroPhase(0);
  }, [activeIdx]);

  // Unified ResizeObserver + smooth top-to-bottom background drift + reticle tracking rAF
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateSize = () => {
      const r = stage.getBoundingClientRect();
      sizeRef.current = { cw: r.width, ch: r.height };
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(stage);

    const startTime = performance.now();
    let rafId = 0;

    const loop = (now: number) => {
      const { cw, ch } = sizeRef.current;
      if (cw > 0 && ch > 0) {
        // Faster smooth diagonal drift from top-left to bottom-right (~11s full cycle)
        const elapsedSec = (now - startTime) * 0.001;
        const phase = Math.sin(elapsedSec * ((Math.PI * 2) / 11) - Math.PI / 2);
        const maxDriftX = reducedRef.current ? 0 : Math.min(48, cw * 0.045);
        const maxDriftY = reducedRef.current ? 0 : Math.min(34, ch * 0.052);
        const driftX = phase * maxDriftX;
        const driftY = phase * maxDriftY;

        if (bgImgRef.current) {
          bgImgRef.current.style.transform = `translate3d(${driftX}px, ${driftY}px, 0) scale(${BG_SCALE})`;
        }

        const proj = computeScaledCoverProjection(cw, ch, driftX, driftY);

        // Keep clickable hotspots locked to the drifting shelf objects
        HERO_SCAN_ITEMS.forEach((item, idx) => {
          const el = hotspotRefs.current[idx];
          if (!el) return;
          const b = projectNormBox(item.normBox, proj);
          el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
          el.style.width = `${b.w}px`;
          el.style.height = `${b.h}px`;
        });

        // Advance smooth optical reticle interpolation in normalized image space
        let normBox = currentNormRef.current;
        let bell = 0;
        const tr = travelRef.current;

        if (tr.active) {
          const rawT = Math.min(1, (now - tr.startTime) / tr.duration);
          const t = easeInOutQuint(rawT);
          bell = Math.sin(rawT * Math.PI);

          normBox = {
            x: tr.fromNorm.x + (tr.toNorm.x - tr.fromNorm.x) * t,
            y: tr.fromNorm.y + (tr.toNorm.y - tr.fromNorm.y) * t + tr.arcNormY * bell,
            w: tr.fromNorm.w + (tr.toNorm.w - tr.fromNorm.w) * t,
            h: tr.fromNorm.h + (tr.toNorm.h - tr.fromNorm.h) * t,
          };
          currentNormRef.current = normBox;

          if (rawT >= 1) {
            tr.active = false;
            currentNormRef.current = { ...tr.toNorm };
            normBox = currentNormRef.current;
            bell = 0;
            setLockedIdx(tr.targetIdx);
            setIsTraveling(false);
          }
        }

        const rect = projectNormBox(normBox, proj);
        const cx = rect.x + rect.w / 2;
        const cy = rect.y + rect.h / 2;
        const scale = 1 + 0.06 * bell;

        if (reticleRef.current) {
          reticleRef.current.style.transform = `translate3d(${rect.x}px, ${rect.y}px, 0) scale(${scale})`;
          reticleRef.current.style.width = `${rect.w}px`;
          reticleRef.current.style.height = `${rect.h}px`;
        }

        if (hRailRef.current) {
          hRailRef.current.style.transform = `translate3d(0, ${cy}px, 0)`;
          hRailRef.current.style.opacity = `${0.08 + bell * 0.42}`;
        }

        if (vRailRef.current) {
          vRailRef.current.style.transform = `translate3d(${cx}px, 0, 0)`;
          vRailRef.current.style.opacity = `${0.08 + bell * 0.42}`;
        }

        if (beamWrapRef.current) {
          beamWrapRef.current.style.opacity = `${Math.max(0.12, 1 - bell * 0.88)}`;
        }

        if (labelRef.current) {
          labelRef.current.style.transform = `translate3d(${rect.x}px, ${Math.max(10, rect.y - 26)}px, 0)`;
        }

        // Anchor floating DataFile card right beside the locked (and drifting) product
        const targetItem = HERO_SCAN_ITEMS[tr.targetIdx] ?? HERO_SCAN_ITEMS[0];
        if (panelRef.current) {
          const panelW = 248;
          const gap = 28;
          let px =
            targetItem.panelSide === 'right' ? rect.x + rect.w + gap : rect.x - panelW - gap;
          px = Math.max(16, Math.min(cw - panelW - 16, px));
          const py = Math.max(16, Math.min(ch - 315, rect.y + 4));

          panelRef.current.style.transform = `translate3d(${px}px, ${py}px, 0)`;

          if (leaderPathRef.current && leaderDotRef.current) {
            const fromRight = px > cx;
            const x1 = fromRight ? rect.x + rect.w : rect.x;
            const y1 = rect.y + Math.min(rect.h * 0.42, 60);
            const x2 = fromRight ? px : px + panelW;
            const y2 = py + 24;

            leaderPathRef.current.setAttribute('x1', `${x1}`);
            leaderPathRef.current.setAttribute('y1', `${y1}`);
            leaderPathRef.current.setAttribute('x2', `${x2}`);
            leaderPathRef.current.setAttribute('y2', `${y2}`);
            leaderPathRef.current.style.opacity = `${Math.max(0, 0.72 - bell * 0.72)}`;

            leaderDotRef.current.setAttribute('cx', `${x1}`);
            leaderDotRef.current.setAttribute('cy', `${y1}`);
            leaderDotRef.current.style.opacity = `${Math.max(0, 1 - bell)}`;
          }
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  // Trigger DataFile row & action reveal choreography once locked on
  useEffect(() => {
    if (isTraveling) return;
    const item = HERO_SCAN_ITEMS[lockedIdx];
    setHeroPhase(0);
    setSourceTick(1);

    const t1 = window.setTimeout(() => setHeroPhase(1), 240);
    const t2 = window.setTimeout(() => setHeroPhase(2), 950);
    const t3 = window.setTimeout(() => setHeroPhase(3), 1800);

    let tick = 1;
    const counter = window.setInterval(() => {
      tick = Math.min(item.maxSources, tick + 2);
      setSourceTick(tick);
      if (tick >= item.maxSources) window.clearInterval(counter);
    }, 80);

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
      className="relative h-[380px] w-full overflow-hidden bg-[#ECEAE5] sm:h-auto sm:aspect-[16/9] sm:max-h-[720px]"
    >
      {/* Slowly drifting top-to-bottom laboratory shelf backdrop */}
      <img
        ref={bgImgRef}
        src={heroImg}
        alt="Minimalist studio shelves displaying a clinical blood analysis report, cellular protein specimens, and an anatomical brain model"
        referrerPolicy="no-referrer"
        style={{ transform: `translate3d(0, 0px, 0) scale(${BG_SCALE})` }}
        className="h-full w-full object-cover object-[50%_25%] will-change-transform"
      />

      {/* Subtle bottom fade into warm white so welcome headline reads crisp */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-40 bg-gradient-to-t from-[#F7F6F3] via-[#F7F6F3]/80 to-transparent sm:h-52" />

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

      {/* Dynamic SVG leader line connecting reticle to floating DataFile card */}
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

      {/* Clickable product hotspot boxes glued to drifting shelf objects */}
      {HERO_SCAN_ITEMS.map((item, idx) => {
        const isCurrent = idx === activeIdx;
        return (
          <button
            key={item.key}
            ref={(el) => {
              hotspotRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => onSelectIdx(idx)}
            aria-label={`Inspect ${item.label}`}
            className={`absolute left-0 top-0 z-20 rounded-[2px] transition-colors duration-300 focus-visible:outline-none ${
              isCurrent
                ? 'cursor-default'
                : 'border border-dashed border-[#5B52F0]/30 bg-transparent hover:border-[#5B52F0]/70 hover:bg-[#635BFF]/[0.06]'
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

      {/* Floating DataFile Scanner Card attached beside the locked (and drifting) target */}
      <div
        ref={panelRef}
        className={`pointer-events-auto absolute left-0 top-0 z-30 hidden w-[248px] space-y-2.5 will-change-transform transition-opacity duration-300 sm:block ${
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
              {sourceTick} fields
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

        {/* Secondary Action Card */}
        {heroPhase >= 2 && (
          <div className="overflow-hidden rounded-[8px] border border-black/[0.08] bg-white/95 shadow-[0_14px_38px_rgba(12,12,18,0.12)] backdrop-blur-md eko-pop-in">
            {displayedItem.key === 'pdf' && (
              <div className="p-3">
                <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] pb-2">
                  <div>
                    <p className="text-[11px] font-semibold text-[#0B0B0D]">Blood analysis PDF</p>
                    <p className="text-[10px] text-[#7A7A86]">CBC &amp; metabolic ledger</p>
                  </div>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9.5px] font-semibold ${
                      heroPhase >= 3
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {heroPhase >= 3 ? 'Parsed' : 'Reading'}
                  </span>
                </div>
                <table className="mt-2 w-full text-left font-mono text-[9.5px] tabular-nums">
                  <tbody className="divide-y divide-black/[0.04]">
                    {[
                      { k: 'WBC', v: '6.4', r: '4.0–11.0', ok: true },
                      { k: 'Hgb', v: '14.2', r: '13.5–17.5', ok: true },
                      { k: 'Glucose', v: '92', r: '70–99', ok: true },
                      { k: 'HbA1c', v: heroPhase >= 3 ? '5.4%' : 'OCR…', r: '< 5.7%', ok: true },
                    ].map((row) => (
                      <tr key={row.k}>
                        <td className="py-1 text-[#7A7A86]">{row.k}</td>
                        <td className="py-1 font-bold text-[#0B0B0D]">{row.v}</td>
                        <td className="py-1 text-right text-[#8A8A96]">{row.r}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
