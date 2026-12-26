import React, { useEffect, useRef, useState } from 'react';
import { Microscope, Play, RotateCcw, ScanLine } from 'lucide-react';
import { CornerReticle } from './KemetizBrandMark';

interface SemCellTarget {
  id: string;
  label: string;
  norm: { x: number; y: number; w: number; h: number };
  diameter: string;
  area: string;
  classification: string;
  integrity: string;
}

const SEM_CELLS: SemCellTarget[] = [
  {
    id: 'c1',
    label: 'Cell 01',
    norm: { x: 0.295, y: 0.2, w: 0.095, h: 0.19 },
    diameter: '14.2 µm',
    area: '158 µm²',
    classification: 'Rounded epithelial',
    integrity: 'Intact membrane',
  },
  {
    id: 'c2',
    label: 'Cell 02',
    norm: { x: 0.375, y: 0.185, w: 0.095, h: 0.195 },
    diameter: '13.8 µm',
    area: '149 µm²',
    classification: 'Mitotic pair',
    integrity: 'Intact membrane',
  },
  {
    id: 'c3',
    label: 'Cell 03',
    norm: { x: 0.105, y: 0.425, w: 0.31, h: 0.22 },
    diameter: '28.6 µm',
    area: '412 µm²',
    classification: 'Adherent fibroblast',
    integrity: 'Spread · healthy',
  },
  {
    id: 'c4',
    label: 'Cluster 04',
    norm: { x: 0.575, y: 0.18, w: 0.245, h: 0.37 },
    diameter: '34.1 µm',
    area: '748 µm²',
    classification: 'Microvilli colony',
    integrity: 'High density',
  },
  {
    id: 'c5',
    label: 'Cell 05',
    norm: { x: 0.465, y: 0.54, w: 0.16, h: 0.22 },
    diameter: '19.3 µm',
    area: '264 µm²',
    classification: 'Bridging cell',
    integrity: 'Active pseudopodia',
  },
  {
    id: 'c6',
    label: 'Cell 06',
    norm: { x: 0.108, y: 0.77, w: 0.11, h: 0.19 },
    diameter: '11.4 µm',
    area: '102 µm²',
    classification: 'Spherical viable',
    integrity: 'Intact membrane',
  },
];

const MAG_OPTIONS = [
  { label: '1,500×', scale: 1, scaleBar: '10 µm', hv: '15.0 kV' },
  { label: '3,000×', scale: 1.18, scaleBar: '5 µm', hv: '15.0 kV' },
  { label: '6,000×', scale: 1.38, scaleBar: '2.5 µm', hv: '20.0 kV' },
];

type SemPhase = 'observe' | 'scanning' | 'complete';

interface KemetizSemSimulationProps {
  semImage: string;
}

export function KemetizSemSimulation({ semImage }: KemetizSemSimulationProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<SemPhase>('observe');
  const [scanProgress, setScanProgress] = useState(0); // 0..1 quantized for UI readouts
  const [magIdx, setMagIdx] = useState(0);
  const [selectedCellId, setSelectedCellId] = useState<string>('c3');
  const [cursorCoords, setCursorCoords] = useState<{ x: string; y: string } | null>(null);
  const [hasAutoStarted, setHasAutoStarted] = useState(false);

  const stopScan = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const runScan = () => {
    stopScan();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setScanProgress(1);
      setPhase('complete');
      if (beamRef.current) beamRef.current.style.opacity = '0';
      if (progressBarRef.current) progressBarRef.current.style.transform = 'scaleX(1)';
      return;
    }

    setPhase('scanning');
    setScanProgress(0);
    const duration = 3600;
    const start = performance.now();
    let lastQuant = -1;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Slight gentle ease so start & end settle cleanly like a physical electron beam sweep
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      if (beamRef.current) {
        beamRef.current.style.opacity = t > 0.96 ? '0' : '1';
        beamRef.current.style.transform = `translate3d(0, ${eased * 100}%, 0)`;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${eased})`;
      }

      const quant = Math.round(eased * 25) / 25;
      if (quant !== lastQuant) {
        lastQuant = quant;
        setScanProgress(eased);
      }

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setScanProgress(1);
        setPhase('complete');
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  // Auto-run once when user scrolls the SEM chamber into view
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || hasAutoStarted) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHasAutoStarted(true);
          window.setTimeout(() => runScan(), 650);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      stopScan();
    };
  }, [hasAutoStarted]);

  useEffect(() => () => stopScan(), []);

  const resetSimulation = () => {
    stopScan();
    setPhase('observe');
    setScanProgress(0);
    if (beamRef.current) {
      beamRef.current.style.opacity = '0';
      beamRef.current.style.transform = 'translate3d(0, 0%, 0)';
    }
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }
  };

  const detectedCells = SEM_CELLS.filter(
    (cell) => phase === 'complete' || (phase === 'scanning' && scanProgress >= cell.norm.y + cell.norm.h * 0.4)
  );
  const selectedCell = SEM_CELLS.find((c) => c.id === selectedCellId) ?? SEM_CELLS[0];
  const currentMag = MAG_OPTIONS[magIdx];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xUm = (((e.clientX - rect.left) / rect.width) * 120).toFixed(1);
    const yUm = (((e.clientY - rect.top) / rect.height) * 67.5).toFixed(1);
    setCursorCoords({ x: xUm, y: yUm });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
      {/* Main SEM Micrograph Observation Chamber */}
      <div className="lg:col-span-8 flex flex-col overflow-hidden rounded-[10px] border border-white/[0.1] bg-[#0B0C10]">
        {/* Instrument top toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3">
          <div className="flex items-center gap-2.5 text-[12px] text-zinc-300">
            <Microscope className="h-4 w-4 text-[#7C75FF]" />
            <span className="font-semibold text-white">SEM Cell Culture Chamber</span>
            <span className="text-zinc-600" aria-hidden="true">·</span>
            <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
              {phase === 'observe'
                ? 'Observing'
                : phase === 'scanning'
                  ? `Scanning ${Math.round(scanProgress * 100)}%`
                  : `${detectedCells.length} objects segmented`}
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-[6px] bg-white/[0.06] p-0.5">
            {MAG_OPTIONS.map((mag, idx) => (
              <button
                key={mag.label}
                type="button"
                onClick={() => setMagIdx(idx)}
                className={`whitespace-nowrap rounded-[4px] px-2.5 py-1 font-mono text-[10.5px] font-medium transition-colors tabular-nums ${
                  magIdx === idx
                    ? 'bg-[#5B52F0] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {mag.label}
              </button>
            ))}
          </div>
        </div>

        {/* Viewport stage */}
        <div
          ref={viewportRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setCursorCoords(null)}
          className="relative aspect-[16/9] w-full flex-1 cursor-crosshair overflow-hidden bg-[#050608]"
        >
          <img
            src={semImage}
            alt="Monochrome scanning electron microscopy micrograph of cultured mammalian biological cells"
            referrerPolicy="no-referrer"
            style={{ transform: `scale(${currentMag.scale})` }}
            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />

          {/* Subtle rasterized overlay tint over scanned portion */}
          {phase !== 'observe' && (
            <div
              aria-hidden="true"
              style={{
                transform: `scaleY(${phase === 'complete' ? 1 : scanProgress})`,
                transformOrigin: 'top center',
              }}
              className="pointer-events-none absolute inset-0 bg-[#5B52F0]/[0.06] transition-opacity duration-300"
            />
          )}

          {/* Crisp top-to-bottom SEM electron raster beam */}
          <div
            ref={beamRef}
            aria-hidden="true"
            style={{ opacity: 0, transform: 'translate3d(0, 0%, 0)' }}
            className="pointer-events-none absolute inset-0 will-change-transform"
          >
            <div className="h-[3px] w-full bg-[#7C75FF] shadow-[0_0_24px_rgba(124,117,255,0.95),0_-18px_36px_rgba(99,91,255,0.35)]" />
          </div>

          {/* Detected cell segmentation reticles appearing sequentially as the beam sweeps past */}
          {detectedCells.map((cell) => {
            const isSelected = cell.id === selectedCellId;
            return (
              <button
                key={cell.id}
                type="button"
                onClick={() => setSelectedCellId(cell.id)}
                style={{
                  left: `${cell.norm.x * 100}%`,
                  top: `${cell.norm.y * 100}%`,
                  width: `${cell.norm.w * 100}%`,
                  height: `${cell.norm.h * 100}%`,
                }}
                aria-label={`Inspect ${cell.label} (${cell.classification})`}
                className={`absolute z-20 rounded-[2px] transition-all duration-300 eko-pop-in focus-visible:outline-none ${
                  isSelected
                    ? 'bg-[#635BFF]/[0.14]'
                    : 'bg-[#635BFF]/[0.04] hover:bg-[#635BFF]/[0.12]'
                }`}
              >
                <CornerReticle
                  colorClass={isSelected ? 'border-[#A5A0FF]' : 'border-[#635BFF]/80'}
                  sizeClass="h-3 w-3"
                  strokeClass={isSelected ? 'border-[2px]' : 'border-[1.5px]'}
                />
                <span
                  className={`absolute -top-5 left-0 whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
                    isSelected ? 'bg-[#5B52F0] text-white' : 'bg-black/75 text-zinc-200'
                  }`}
                >
                  {cell.label}
                </span>
              </button>
            );
          })}

          {/* Bottom microscope scale bar & live coordinates */}
          <div className="pointer-events-none absolute inset-x-4 bottom-3 z-20 flex items-end justify-between text-[10px] font-mono text-zinc-200">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span>HV {currentMag.hv}</span>
                <span className="text-zinc-500">·</span>
                <span>WD 8.4 mm</span>
                <span className="text-zinc-500">·</span>
                <span>SE Detector</span>
              </div>
              {cursorCoords && (
                <span className="text-[#A5A0FF] tabular-nums">
                  X {cursorCoords.x} µm · Y {cursorCoords.y} µm
                </span>
              )}
            </div>

            <div className="flex flex-col items-end gap-1 rounded bg-black/55 px-2.5 py-1 backdrop-blur-sm">
              <span className="tabular-nums">{currentMag.scaleBar}</span>
              <div className="h-[2px] w-16 bg-white" />
            </div>
          </div>
        </div>

        {/* Scan progress bar + playback controls */}
        <div className="border-t border-white/[0.08] px-4 py-3">
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div
              ref={progressBarRef}
              style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
              className="h-full w-full bg-[#635BFF] will-change-transform"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={runScan}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#0A0A0D] transition-colors hover:bg-[#E9E8F8]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{phase === 'complete' ? 'Rescan sample' : phase === 'scanning' ? 'Scanning…' : 'Run SEM scan'}</span>
              </button>
              <button
                type="button"
                onClick={resetSimulation}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-white/15 px-3 py-1.5 text-[12px] font-medium text-zinc-300 transition-colors hover:border-white/35 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-400">
              <ScanLine className="h-3.5 w-3.5 text-[#7C75FF]" />
              <span>Click any detected cell after scanning</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Telemetry & Morphometric Output Panel */}
      <div className="lg:col-span-4 flex flex-col justify-between gap-5 rounded-[10px] border border-white/[0.1] bg-[#101116] p-5 text-white">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#9A95FF]">
            Automated segmentation output
          </p>
          <h3 className="mt-2 font-eko-serif text-[26px] leading-tight text-white">
            Cell morphology report
          </h3>
          <p className="mt-2 text-[13.5px] leading-relaxed text-[#A1A1AE]">
            Observe raw electron scatter, trigger a top-to-bottom raster pass, and extract
            cell-level diameter, area, and adhesion metrics automatically.
          </p>

          {/* 2x2 Summary Metrics */}
          <div className="mt-5 grid grid-cols-2 gap-3 border-y border-white/[0.08] py-4 font-mono tabular-nums">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">Detected</p>
              <p className="mt-1 text-[22px] font-semibold text-white">
                {detectedCells.length}
                <span className="ml-1 text-[11px] font-normal text-zinc-400">/ {SEM_CELLS.length}</span>
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">Confluency</p>
              <p className="mt-1 text-[22px] font-semibold text-white">
                {phase === 'observe' ? '—' : phase === 'scanning' ? `${Math.round(scanProgress * 68)} %` : '68.4 %'}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">Mean size</p>
              <p className="mt-1 text-[18px] font-semibold text-white">
                {phase === 'observe' ? '—' : '20.2 µm'}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">Viability</p>
              <p className="mt-1 text-[18px] font-semibold text-emerald-400">
                {phase === 'observe' ? '—' : '96.1 %'}
              </p>
            </div>
          </div>
        </div>

        {/* Selected Cell Inspector */}
        <div className="rounded-[8px] border border-white/[0.08] bg-[#161820] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold text-[#A5A0FF]">
              {selectedCell.label}
            </span>
            <span className="text-[11px] text-zinc-400">{selectedCell.classification}</span>
          </div>
          <dl className="mt-3 space-y-2 border-t border-white/[0.06] pt-3 text-[12px]">
            <div className="flex items-center justify-between">
              <dt className="text-zinc-400">Diameter</dt>
              <dd className="font-mono font-semibold text-white tabular-nums">{selectedCell.diameter}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-zinc-400">Surface area</dt>
              <dd className="font-mono font-semibold text-white tabular-nums">{selectedCell.area}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-zinc-400">State</dt>
              <dd className="font-semibold text-emerald-400">{selectedCell.integrity}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
