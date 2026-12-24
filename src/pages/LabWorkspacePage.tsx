import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  FlaskConical,
  HelpCircle,
  Inbox,
  Menu,
  Moon,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useCourseCatalog } from '../context/CourseCatalogContext';
import type { DetailedCourseRecord } from '../types/course';
import { buildAllModuleGroups, formatTimeSec } from '../utils/lessonData';
import { BusinessPlanLabWorkspace } from '../components/BusinessPlanLabWorkspace';
import { labIdToType } from '../data/businessPlanLabs';

interface CarSaleRow {
  price: number;
  mileage: number;
  engType: string;
  year: number;
  model: string;
}

const CAR_SALES_ROWS: CarSaleRow[] = [
  { price: 3300, mileage: 350, engType: 'Diesel', year: 1995, model: 'Discovery' },
  { price: 3500, mileage: 200, engType: 'Petrol', year: 2003, model: 'Freelander' },
  { price: 3550, mileage: 255, engType: 'Diesel', year: 2001, model: 'Discovery' },
  { price: 3700, mileage: 124, engType: 'Petrol', year: 2005, model: 'Freelander' },
  { price: 3900, mileage: 290, engType: 'Diesel', year: 1998, model: 'Range Rover' },
  { price: 6600, mileage: 298, engType: 'Diesel', year: 1997, model: 'Discovery' },
  { price: 6900, mileage: 167, engType: 'Gas', year: 2003, model: 'Freelander' },
  { price: 7000, mileage: 190, engType: 'Diesel', year: 2004, model: 'Discovery' },
  { price: 7800, mileage: 215, engType: 'Diesel', year: 2006, model: 'Range Rover' },
  { price: 12400, mileage: 142, engType: 'Petrol', year: 2011, model: 'Defender' },
  { price: 18900, mileage: 98, engType: 'Diesel', year: 2014, model: 'Range Rover Sport' },
  { price: 26500, mileage: 64, engType: 'Diesel', year: 2018, model: 'Velar' },
];

type QueryRow = Record<string, string | number>;

interface QueryResult {
  columns: string[];
  rows: QueryRow[];
  echoSql: string;
  error?: string;
}

const VALID_COLUMNS = ['price', 'mileage', 'engType', 'year', 'model'] as const;

function canonicalCol(name: string): (typeof VALID_COLUMNS)[number] | null {
  const lower = name.trim().toLowerCase();
  const match = VALID_COLUMNS.find((c) => c.toLowerCase() === lower);
  return match ?? null;
}

function runCarSalesQuery(rawInput: string): QueryResult {
  const trimmed = rawInput.trim().replace(/;+\s*$/, '').replace(/\s+/g, ' ');
  if (!trimmed) {
    return {
      columns: [],
      rows: [],
      echoSql: '',
      error: 'Enter a SELECT query targeting exercise03_car_sales_data.',
    };
  }

  const echoSql = trimmed;
  const lower = trimmed.toLowerCase();

  if (!lower.startsWith('select ')) {
    return {
      columns: [],
      rows: [],
      echoSql,
      error: 'Only SELECT queries are supported in this read-only lab workspace.',
    };
  }

  if (!lower.includes('exercise03_car_sales_data')) {
    return {
      columns: [],
      rows: [],
      echoSql,
      error: 'Table not found. Use FROM exercise03_car_sales_data.',
    };
  }

  const selectMatch = trimmed.match(/^select\s+(.+?)\s+from\s+exercise03_car_sales_data(?:\s+(.*))?$/i);
  if (!selectMatch) {
    return {
      columns: [],
      rows: [],
      echoSql,
      error: 'Could not parse SELECT ... FROM exercise03_car_sales_data syntax.',
    };
  }

  const projectionRaw = selectMatch[1].trim();
  const clausesRaw = (selectMatch[2] ?? '').trim();

  let workingRows: CarSaleRow[] = [...CAR_SALES_ROWS];

  // WHERE clause (supports simple =, !=, >, >=, <, <=)
  const whereMatch = clausesRaw.match(
    /\bwhere\s+([a-zA-Z_]+)\s*(=|!=|>=|<=|>|<)\s*(?:'([^']*)'|"([^"]*)"|([0-9.]+|[a-zA-Z_]+))/i
  );
  if (whereMatch) {
    const col = canonicalCol(whereMatch[1]);
    const op = whereMatch[2];
    const rhsRaw = whereMatch[3] ?? whereMatch[4] ?? whereMatch[5] ?? '';
    if (!col) {
      return {
        columns: [],
        rows: [],
        echoSql,
        error: `Unknown column "${whereMatch[1]}" in WHERE clause.`,
      };
    }
    const isNumericCol = col === 'price' || col === 'mileage' || col === 'year';
    workingRows = workingRows.filter((row) => {
      if (isNumericCol) {
        const left = Number(row[col]);
        const right = Number(rhsRaw);
        if (Number.isNaN(right)) return false;
        if (op === '=') return left === right;
        if (op === '!=') return left !== right;
        if (op === '>') return left > right;
        if (op === '>=') return left >= right;
        if (op === '<') return left < right;
        if (op === '<=') return left <= right;
      } else {
        const left = String(row[col]).toLowerCase();
        const right = rhsRaw.toLowerCase();
        if (op === '=') return left === right;
        if (op === '!=') return left !== right;
      }
      return false;
    });
  }

  // GROUP BY check (e.g. SELECT engType, COUNT(*) ... GROUP BY engType)
  const groupMatch = clausesRaw.match(/\bgroup\s+by\s+([a-zA-Z_]+)/i);
  if (groupMatch) {
    const groupCol = canonicalCol(groupMatch[1]);
    if (!groupCol) {
      return {
        columns: [],
        rows: [],
        echoSql,
        error: `Unknown column "${groupMatch[1]}" in GROUP BY clause.`,
      };
    }
    const buckets = new Map<string, CarSaleRow[]>();
    for (const row of workingRows) {
      const key = String(row[groupCol]);
      const list = buckets.get(key) ?? [];
      list.push(row);
      buckets.set(key, list);
    }
    const hasAvgPrice = /\bavg\s*\(\s*price\s*\)/i.test(projectionRaw);
    const hasMaxPrice = /\bmax\s*\(\s*price\s*\)/i.test(projectionRaw);
    const columns = [groupCol, 'count'];
    if (hasAvgPrice) columns.push('avg_price');
    if (hasMaxPrice) columns.push('max_price');
    const groupedRows: QueryRow[] = Array.from(buckets.entries()).map(([key, items]) => {
      const entry: QueryRow = { [groupCol]: key, count: items.length };
      if (hasAvgPrice) {
        entry.avg_price = Math.round(items.reduce((s, r) => s + r.price, 0) / items.length);
      }
      if (hasMaxPrice) {
        entry.max_price = Math.max(...items.map((r) => r.price));
      }
      return entry;
    });
    return { columns, rows: groupedRows, echoSql };
  }

  // Aggregate functions (MAX, MIN, AVG, SUM, COUNT)
  const aggMatch = projectionRaw.match(
    /^(max|min|avg|sum|count)\s*\(\s*(\*|[a-zA-Z_]+)\s*\)(?:\s+(?:as\s+)?([a-zA-Z_][a-zA-Z0-9_]*))?$/i
  );
  if (aggMatch) {
    const fn = aggMatch[1].toLowerCase();
    const target = aggMatch[2];
    const alias = aggMatch[3] || `${fn}_${target === '*' ? 'rows' : target.toLowerCase()}`;
    if (fn === 'count') {
      return {
        columns: [alias],
        rows: [{ [alias]: workingRows.length }],
        echoSql,
      };
    }
    const col = canonicalCol(target);
    if (!col || col === 'engType' || col === 'model') {
      return {
        columns: [],
        rows: [],
        echoSql,
        error: `Aggregate ${fn.toUpperCase()} requires a numeric column (price, mileage, or year).`,
      };
    }
    const vals = workingRows.map((r) => Number(r[col]));
    if (vals.length === 0) {
      return { columns: [alias], rows: [{ [alias]: 0 }], echoSql };
    }
    let result = 0;
    if (fn === 'max') result = Math.max(...vals);
    if (fn === 'min') result = Math.min(...vals);
    if (fn === 'sum') result = vals.reduce((a, b) => a + b, 0);
    if (fn === 'avg') result = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
    return {
      columns: [alias],
      rows: [{ [alias]: result }],
      echoSql,
    };
  }

  // DISTINCT(col) or DISTINCT col
  const distinctMatch = projectionRaw.match(/^distinct\s*\(?\s*([a-zA-Z_]+)\s*\)?$/i);
  if (distinctMatch) {
    const col = canonicalCol(distinctMatch[1]);
    if (!col) {
      return {
        columns: [],
        rows: [],
        echoSql,
        error: `Unknown column "${distinctMatch[1]}". Available: ${VALID_COLUMNS.join(', ')}.`,
      };
    }
    const seen = new Set<string | number>();
    const uniqueRows: QueryRow[] = [];
    for (const r of workingRows) {
      if (!seen.has(r[col])) {
        seen.add(r[col]);
        uniqueRows.push({ [col]: r[col] });
      }
    }
    return { columns: [col], rows: uniqueRows, echoSql };
  }

  // ORDER BY clause
  const orderMatch = clausesRaw.match(/\border\s+by\s+([a-zA-Z_]+)(?:\s+(asc|desc))?/i);
  if (orderMatch) {
    const orderCol = canonicalCol(orderMatch[1]);
    const dir = (orderMatch[2] ?? 'asc').toLowerCase() === 'desc' ? -1 : 1;
    if (orderCol) {
      workingRows.sort((a, b) => {
        const av = a[orderCol];
        const bv = b[orderCol];
        if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
        return String(av).localeCompare(String(bv)) * dir;
      });
    }
  }

  // LIMIT clause
  const limitMatch = clausesRaw.match(/\blimit\s+(\d+)/i);
  if (limitMatch) {
    workingRows = workingRows.slice(0, Math.max(0, Number(limitMatch[1])));
  }

  // Column projection
  let columns: (typeof VALID_COLUMNS)[number][] = [...VALID_COLUMNS];
  if (projectionRaw !== '*') {
    const requested = projectionRaw.split(',').map((p) => canonicalCol(p));
    if (requested.some((c) => c === null)) {
      return {
        columns: [],
        rows: [],
        echoSql,
        error: `Invalid column list. Available columns: ${VALID_COLUMNS.join(', ')}.`,
      };
    }
    columns = requested as (typeof VALID_COLUMNS)[number][];
  }

  const outRows: QueryRow[] = workingRows.map((row) => {
    const obj: QueryRow = {};
    for (const col of columns) obj[col] = row[col];
    return obj;
  });

  return { columns, rows: outRows, echoSql };
}

interface LabExerciseItem {
  id: number;
  instruction: string;
  sql: string;
  previewColumns: string[];
  previewRows: QueryRow[];
}

const LAB_EXERCISES: LabExerciseItem[] = [
  {
    id: 1,
    instruction: 'Execute the following query to check the maximum price.',
    sql: 'select max(price) as max_price from exercise03_car_sales_data',
    previewColumns: ['max_price'],
    previewRows: [{ max_price: 26500 }],
  },
  {
    id: 2,
    instruction: 'Execute the following query to display the distinct models.',
    sql: 'select distinct(model) from exercise03_car_sales_data;',
    previewColumns: ['model'],
    previewRows: [
      { model: 'Discovery' },
      { model: 'Freelander' },
      { model: 'Range Rover' },
      { model: 'Defender' },
      { model: 'Range Rover Sport' },
      { model: 'Velar' },
    ],
  },
  {
    id: 3,
    instruction: 'Filter Diesel listings ordered by highest price first.',
    sql: "SELECT model, year, price, mileage FROM exercise03_car_sales_data WHERE engType = 'Diesel' ORDER BY price DESC;",
    previewColumns: ['model', 'year', 'price', 'mileage'],
    previewRows: [
      { model: 'Velar', year: 2018, price: 26500, mileage: 64 },
      { model: 'Range Rover Sport', year: 2014, price: 18900, mileage: 98 },
      { model: 'Range Rover', year: 2006, price: 7800, mileage: 215 },
    ],
  },
  {
    id: 4,
    instruction: 'Group records by engine type to compare count and average price.',
    sql: 'SELECT engType, COUNT(*), AVG(price) FROM exercise03_car_sales_data GROUP BY engType;',
    previewColumns: ['engType', 'count', 'avg_price'],
    previewRows: [
      { engType: 'Diesel', count: 8, avg_price: 9694 },
      { engType: 'Petrol', count: 3, avg_price: 6533 },
      { engType: 'Gas', count: 1, avg_price: 6900 },
    ],
  },
];

type RailDrawer = 'guide' | 'assistant' | 'inbox' | 'whatsnew' | 'support' | null;

const DEFAULT_QUERY = 'SELECT * FROM exercise03_car_sales_data;';

export function LabWorkspacePage() {
  const { courseId } = useParams();
  const { records, loading, error, reload } = useCourseCatalog();
  const record = (courseId ? records.find((item) => item.id === courseId) : undefined) ?? records[0];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-sm text-zinc-400">
        Loading lab workspace from the backend…
      </div>
    );
  }
  if (error || !record) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#09090B] px-6 text-center text-sm text-rose-300">
        <p>{error ?? 'The requested course lab could not be found.'}</p>
        <button
          type="button"
          onClick={() => void reload()}
          className="rounded-full border border-white/15 px-4 py-1.5 text-xs text-zinc-200 hover:border-amber-400/50 hover:text-amber-300"
        >
          Retry
        </button>
      </div>
    );
  }
  return <LabWorkspaceContent record={record} />;
}

function LabWorkspaceContent({ record }: { record: DetailedCourseRecord }) {
  const { moduleIdx: moduleIdxParam, lessonId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();

  const moduleGroups = useMemo(() => buildAllModuleGroups(record), [record]);
  const parsedModuleIdx = Math.max(0, Number(moduleIdxParam ?? 0) || 0);
  const currentLessonTitle = useMemo(() => {
    const mod = moduleGroups[parsedModuleIdx];
    const match = mod?.groups.flatMap((g) => g.items).find((i) => i.id === lessonId);
    return match?.title ?? 'SQL Hands-On Lab';
  }, [moduleGroups, parsedModuleIdx, lessonId]);

  const backToLessonPath = `/dashboard/${record.id}/module/${parsedModuleIdx}/lesson/${lessonId ?? 'l10'}`;

  // Split layout controls: resize horizontally & shift/swap positions
  const containerRef = useRef<HTMLDivElement>(null);
  const [splitPercent, setSplitPercent] = useState(46);
  const [panelsSwapped, setPanelsSwapped] = useState(false);
  const [guideVisible, setGuideVisible] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  // Surface theme: false = screenshot mixed (dark guide + white console), true = full dark obsidian
  const [darkConsole, setDarkConsole] = useState(false);
  const [guideFontPct, setGuideFontPct] = useState(100);
  const [activeRail, setActiveRail] = useState<RailDrawer>('guide');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Query state & dynamic execution
  const [queryText, setQueryText] = useState(DEFAULT_QUERY);
  const [queryResult, setQueryResult] = useState<QueryResult>(() => runCarSalesQuery(DEFAULT_QUERY));
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Horizontal drag resize handlers
  const handleDividerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore drags that begin on the swap button inside the divider
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;
      const rawPct = ((e.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.max(24, Math.min(76, rawPct));
      setSplitPercent(Math.round(clamped * 10) / 10);
    };

    const handleUp = () => setIsDragging(false);

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [isDragging]);

  const executeQuery = useCallback((sqlToRun?: string) => {
    const sql = sqlToRun ?? queryText;
    const res = runCarSalesQuery(sql);
    setQueryResult(res);
  }, [queryText]);

  const handleCopySql = async (item: LabExerciseItem) => {
    try {
      await navigator.clipboard.writeText(item.sql);
    } catch {
      // ignore clipboard errors inside restricted iframes
    }
    setCopiedId(item.id);
    showToast(t('copiedToast'));
    window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1800);
  };

  const handleDownloadGuide = () => {
    const content = LAB_EXERCISES.map(
      (ex) => `-- Exercise ${ex.id}: ${ex.instruction}\n${ex.sql};\n`
    ).join('\n');
    const blob = new Blob([content], { type: 'text/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'exercise03_car_sales_lab.sql';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleResetLab = () => {
    setSplitPercent(46);
    setPanelsSwapped(false);
    setGuideVisible(true);
    setGuideFontPct(100);
    setQueryText(DEFAULT_QUERY);
    setQueryResult(runCarSalesQuery(DEFAULT_QUERY));
    setActiveRail('guide');
    showToast(t('labResetToast'));
  };

  const dbLabel =
    record.course.category === 'Data & AI'
      ? 'Carsalesdata'
      : `${record.partnerName.replace(/\s+/g, '')}Lab`;
  const userInitial = (user?.name ?? 'Alex Morgan').charAt(0).toUpperCase();

  if (record.id === 'business-plan-development-v1') {
    return (
      <div className="flex min-h-screen flex-col bg-[#09090B] text-zinc-100">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/[0.08] bg-[#111319]/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(backToLessonPath)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-400/50 hover:text-amber-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to lesson</span>
            </button>
            <div className="min-w-0">
              <p className="truncate font-mono text-[10px] uppercase tracking-wider text-amber-400">
                {record.partnerName} · Sequential Practical Labs
              </p>
              <h1 className="truncate font-display text-sm font-semibold text-white sm:text-base">
                {record.course.title}
              </h1>
            </div>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-[#09090B]">
              {userInitial}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <BusinessPlanLabWorkspace
            standalone
            userId={user?.email || user?.name || 'demo-learner'}
            userName={user?.name || 'Learner'}
            courseId={record.id}
            courseTitle={record.course.title}
            instructorName={record.course.instructor}
            initialLabType={labIdToType(lessonId) ?? undefined}
            onNotify={showToast}
          />
        </main>

        {toastMsg && (
          <div className="pointer-events-none fixed bottom-5 right-5 z-50 rounded-lg border border-amber-400/35 bg-[#121216]/95 px-4 py-2.5 text-xs font-medium text-white shadow-2xl">
            {toastMsg}
          </div>
        )}
      </div>
    );
  }

  // Panel 1: Lab Guide (dark obsidian style matching screenshot)
  const guidePanel = (
    <section
      className="flex h-full min-h-0 flex-col bg-[#16181D] text-zinc-100"
      aria-label="Lab guide panel"
    >
      {/* Guide top toolbar */}
      <header className="flex shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#1E2128] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(backToLessonPath)}
            title={t('backToLabIntro')}
            aria-label={t('backToLabIntro')}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t('backToLabIntro')}</span>
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPanelsSwapped((s) => !s)}
            title={t('swapPanelsLabel')}
            aria-label={t('swapPanelsLabel')}
            className="rounded-md p-1.5 text-zinc-300 transition-colors hover:bg-white/10 hover:text-amber-400"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            title={t('printGuideLabel')}
            aria-label={t('printGuideLabel')}
            className="rounded-md p-1.5 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Printer className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleDownloadGuide}
            title={t('downloadGuideLabel')}
            aria-label={t('downloadGuideLabel')}
            className="rounded-md p-1.5 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setGuideFontPct((z) => Math.max(85, z - 10))}
            title={t('zoomOutLabel')}
            aria-label={t('zoomOutLabel')}
            className="rounded-md p-1.5 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setGuideFontPct((z) => Math.min(130, z + 10))}
            title={t('zoomInLabel')}
            aria-label={t('zoomInLabel')}
            className="rounded-md p-1.5 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Scrollable Lab Guide body */}
      <div
        className="flex-1 overflow-y-auto px-5 py-6 sm:px-6"
        style={{ fontSize: `${guideFontPct}%` }}
      >
        <p className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
          {record.partnerName} · {currentLessonTitle}
        </p>
        <h1 className="mt-1.5 font-display text-[1.45em] font-bold tracking-tight text-white">
          Database Used in this Lab
        </h1>
        <p className="mt-2.5 text-[0.9em] leading-relaxed text-zinc-300">
          Here, we are making use of an internal preloaded{' '}
          <strong className="font-semibold text-white">{dbLabel}</strong> database that contains the{' '}
          <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.88em] text-amber-300">
            exercise03_car_sales_data
          </code>{' '}
          table.
        </p>

        <h2 className="mt-8 font-display text-[1.2em] font-bold leading-snug text-white">
          Exercise: Execute basic SQL queries on the data you loaded into your database.
        </h2>

        <div className="mt-6 space-y-8">
          {LAB_EXERCISES.map((item) => (
            <article key={item.id} className="space-y-3">
              <p className="text-[0.92em] leading-relaxed text-zinc-200">
                <span className="mr-1.5 font-semibold text-white">{item.id}.</span>
                {item.instruction}
              </p>

              {/* Dark SQL code block with Copy & Load+Run */}
              <div className="overflow-hidden rounded-md border border-white/[0.08] bg-[#0F1014]">
                <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#21242B] px-3.5 py-1.5">
                  <span className="font-mono text-[11px] font-medium text-zinc-300">sql</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setQueryText(item.sql);
                        executeQuery(item.sql);
                      }}
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold text-amber-400 transition-colors hover:bg-amber-400/15"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      <span>{t('tryQueryBtn')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopySql(item)}
                      aria-label={t('copyCodeBtn')}
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      {copiedId === item.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{t('copyCodeBtn')}</span>
                    </button>
                  </div>
                </div>
                <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[0.84em] leading-relaxed text-zinc-100">
                  {item.sql}
                </pre>
              </div>

              {/* Expected output preview card mirroring screenshot */}
              <div className="overflow-hidden rounded-sm border border-zinc-300 bg-white text-zinc-800 shadow-sm">
                <div className="border-l-4 border-emerald-500 bg-[#DFF0DF] px-3.5 py-2 font-mono text-[11px] text-zinc-800">
                  {item.sql}
                </div>
                <div className="overflow-x-auto px-3 py-2">
                  <table className="w-full min-w-[200px] border-collapse text-left text-[11.5px]">
                    <thead>
                      <tr className="border-b-2 border-[#3C5B8F]">
                        {item.previewColumns.map((col) => (
                          <th
                            key={col}
                            className="py-1 pr-4 font-semibold text-[#2E4F86]"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {item.previewRows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-zinc-200 last:border-b-0">
                          {item.previewColumns.map((col) => (
                            <td key={col} className="py-1.5 pr-4 font-mono text-zinc-700">
                              {row[col]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Footer license bar */}
      <footer className="shrink-0 border-t border-white/[0.08] bg-[#0B0C0F] px-4 py-1.5 text-center text-[11px] text-zinc-400">
        {t('labLicenseFooter')}
      </footer>
    </section>
  );

  // Panel 2: Practice SQL Console (crisp light surface by default matching screenshot, dark toggleable)
  const consolePanel = (
    <section
      className={`flex h-full min-h-0 flex-col ${
        darkConsole ? 'bg-[#0C0D11] text-zinc-100' : 'bg-white text-zinc-900'
      }`}
      aria-label="Practice SQL console panel"
    >
      {/* Breadcrumb Top Bar */}
      <header
        className={`flex shrink-0 items-center justify-between px-4 py-2.5 text-white ${
          darkConsole
            ? 'border-b border-white/[0.08] bg-[#161922]'
            : 'bg-[#3665A4]'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2 text-xs font-medium">
          <span className="opacity-80">home</span>
          <span className="opacity-60">/</span>
          <span className="truncate font-semibold">{dbLabel}home</span>
          <span className="ml-2 hidden rounded bg-white/15 px-2 py-0.5 font-mono text-[10px] text-white/90 lg:inline-block">
            {Math.round(panelsSwapped ? 100 - splitPercent : splitPercent)}% /{' '}
            {Math.round(panelsSwapped ? splitPercent : 100 - splitPercent)}%
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPanelsSwapped((s) => !s)}
            title={t('swapPanelsLabel')}
            aria-label={t('swapPanelsLabel')}
            className="rounded-md p-1.5 text-white/90 transition-colors hover:bg-white/15"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setGuideVisible((v) => !v)}
            title={t('toggleGuideLabel')}
            aria-label={t('toggleGuideLabel')}
            className="rounded-md p-1.5 text-white/90 transition-colors hover:bg-white/15"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main SQL Editor & Results */}
      <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              className={`font-display text-2xl font-bold tracking-tight ${
                darkConsole ? 'text-white' : 'text-zinc-900'
              }`}
            >
              {t('practiceSqlTitle')}
            </h2>
            <p
              className={`mt-1.5 text-sm ${
                darkConsole ? 'text-zinc-300' : 'text-zinc-700'
              }`}
            >
              <strong className="font-semibold">{t('databaseLabel')}:</strong>{' '}
              <span className="font-mono text-[13px]">{dbLabel}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {VALID_COLUMNS.map((col) => (
              <span
                key={col}
                className={`rounded border px-2 py-0.5 font-mono text-[10.5px] ${
                  darkConsole
                    ? 'border-white/10 bg-white/[0.04] text-zinc-300'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                }`}
              >
                {col}
              </span>
            ))}
          </div>
        </div>

        {/* Editable SQL Query Box */}
        <div className="mt-4">
          <textarea
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                executeQuery();
              }
            }}
            rows={5}
            spellCheck={false}
            aria-label="SQL query editor"
            className={`w-full resize-y rounded border p-3.5 font-mono text-[13px] leading-relaxed focus:outline-none focus:ring-2 ${
              darkConsole
                ? 'border-white/15 bg-[#12141B] text-zinc-100 focus:border-amber-400 focus:ring-amber-400/25'
                : 'border-zinc-400 bg-white text-zinc-900 focus:border-[#3665A4] focus:ring-[#3665A4]/20'
            }`}
          />
          <button
            type="button"
            onClick={() => executeQuery()}
            className={`mt-3 w-full rounded border py-2 text-sm font-medium transition-colors ${
              darkConsole
                ? 'border-amber-400/50 bg-amber-400 text-[#09090B] hover:bg-amber-300'
                : 'border-[#3665A4]/60 bg-white text-[#2B5A96] hover:bg-[#EDF3FB]'
            }`}
          >
            {t('submitQueryBtn')}
          </button>
        </div>

        {/* Results Area */}
        <div className="mt-7">
          <div className="flex items-center justify-between">
            <h3
              className={`font-display text-lg font-bold ${
                darkConsole ? 'text-white' : 'text-zinc-900'
              }`}
            >
              {t('resultsLabel')}
            </h3>
            {!queryResult.error && (
              <span
                className={`font-mono text-xs ${
                  darkConsole ? 'text-zinc-400' : 'text-zinc-500'
                }`}
              >
                {queryResult.rows.length} {t('rowsReturnedLabel')}
              </span>
            )}
          </div>

          {queryResult.error ? (
            <div
              className={`mt-3 rounded border-l-4 border-rose-500 px-4 py-3 text-sm ${
                darkConsole
                  ? 'bg-rose-500/10 text-rose-200'
                  : 'bg-rose-50 text-rose-800'
              }`}
            >
              <p className="font-semibold">{t('queryErrorTitle')}</p>
              <p className="mt-0.5 text-xs opacity-90">{queryResult.error}</p>
            </div>
          ) : (
            <>
              <div
                className={`mt-3 flex items-center gap-2 rounded-sm border-l-4 px-4 py-2.5 text-sm ${
                  darkConsole
                    ? 'border-emerald-400 bg-emerald-500/12 text-emerald-200'
                    : 'border-[#9AD39F] bg-[#E2EFE2] text-zinc-800'
                }`}
              >
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    darkConsole ? 'text-emerald-400' : 'text-emerald-700'
                  }`}
                />
                <span>{t('allCommandsSuccess')}</span>
              </div>

              <div
                className={`mt-3 rounded-sm border-l-4 px-4 py-2.5 font-mono text-[13px] ${
                  darkConsole
                    ? 'border-emerald-400/70 bg-emerald-500/10 text-emerald-100'
                    : 'border-[#9AD39F] bg-[#E2EFE2] text-zinc-900'
                }`}
              >
                {queryResult.echoSql}
              </div>

              <div className="mt-4 overflow-x-auto">
                <table
                  className={`w-full border-collapse text-left text-sm ${
                    darkConsole ? 'text-zinc-200' : 'text-zinc-800'
                  }`}
                >
                  <thead>
                    <tr
                      className={`border-b-2 ${
                        darkConsole ? 'border-amber-400/60' : 'border-[#3B5998]'
                      }`}
                    >
                      {queryResult.columns.map((col) => (
                        <th
                          key={col}
                          className={`whitespace-nowrap px-3 py-2 text-xs font-semibold ${
                            darkConsole ? 'text-amber-300' : 'text-[#2B5A96]'
                          }`}
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {queryResult.rows.map((row, idx) => (
                      <tr
                        key={idx}
                        className={`border-b transition-colors ${
                          darkConsole
                            ? 'border-white/[0.06] hover:bg-white/[0.03]'
                            : 'border-zinc-200 hover:bg-zinc-50'
                        }`}
                      >
                        {queryResult.columns.map((col) => (
                          <td
                            key={col}
                            className="whitespace-nowrap px-3 py-2 font-mono text-[12.5px] tabular-nums"
                          >
                            {row[col]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );

  const firstPanel = panelsSwapped ? consolePanel : guidePanel;
  const secondPanel = panelsSwapped ? guidePanel : consolePanel;

  const railBg = darkConsole
    ? 'border-r border-white/[0.08] bg-[#0B0C0F] text-zinc-300'
    : 'border-r border-zinc-200 bg-white text-zinc-600';

  const railButtonClass = (active: boolean) =>
    `flex w-full flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] font-medium transition-colors ${
      active
        ? darkConsole
          ? 'bg-amber-400/15 text-amber-300'
          : 'bg-[#EEF2FF] text-[#3665A4]'
        : darkConsole
          ? 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
    }`;

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#09090B] md:flex-row">
      {/* Slim Left Icon Rail */}
      <aside
        className={`flex shrink-0 flex-row items-center justify-between px-3 py-2 md:w-[66px] md:flex-col md:px-1.5 md:py-3 ${railBg}`}
      >
        <div className="flex items-center gap-1.5 md:flex-col md:gap-2">
          <Link
            to={backToLessonPath}
            title={t('backToLabIntro')}
            aria-label={t('backToLabIntro')}
            className={`mb-0 flex h-9 w-9 items-center justify-center rounded-full border-2 md:mb-1 ${
              darkConsole
                ? 'border-amber-400/60 bg-amber-400/10 text-amber-300'
                : 'border-[#5B4B9E] bg-[#F5F3FF] text-[#5B4B9E]'
            }`}
          >
            <FlaskConical className="h-4.5 w-4.5" />
          </Link>

          <button
            type="button"
            onClick={() => {
              setGuideVisible(true);
              setActiveRail('guide');
            }}
            className={`${railButtonClass(activeRail === 'guide')} hidden md:flex`}
          >
            <BookOpen className="h-4 w-4" />
            <span className="text-center leading-tight">{t('labGuideRail')}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveRail((prev) => (prev === 'assistant' ? null : 'assistant'))
            }
            className={`${railButtonClass(activeRail === 'assistant')} hidden md:flex`}
          >
            <Sparkles className="h-4 w-4" />
            <span className="text-center leading-tight">{t('askGuideRail')}</span>
          </button>
        </div>

        <div className="flex items-center gap-1 md:flex-col md:gap-1.5">
          <button
            type="button"
            onClick={() => setActiveRail((prev) => (prev === 'inbox' ? null : 'inbox'))}
            className={`${railButtonClass(activeRail === 'inbox')} hidden md:flex`}
          >
            <Inbox className="h-4 w-4" />
            <span>{t('inboxRail')}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveRail((prev) => (prev === 'whatsnew' ? null : 'whatsnew'))}
            className={`${railButtonClass(activeRail === 'whatsnew')} hidden md:flex`}
          >
            <Bell className="h-4 w-4" />
            <span className="text-center leading-tight">{t('whatsNewRail')}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveRail((prev) => (prev === 'support' ? null : 'support'))}
            className={`${railButtonClass(activeRail === 'support')} hidden md:flex`}
          >
            <HelpCircle className="h-4 w-4" />
            <span>{t('supportRail')}</span>
          </button>
          <button
            type="button"
            onClick={handleResetLab}
            title={t('resetLabRail')}
            className={railButtonClass(false)}
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden text-center leading-tight md:inline">{t('resetLabRail')}</span>
          </button>
          <button
            type="button"
            onClick={() => setDarkConsole((d) => !d)}
            title={darkConsole ? t('lightConsoleLabel') : t('darkConsoleLabel')}
            aria-label={darkConsole ? t('lightConsoleLabel') : t('darkConsoleLabel')}
            className={railButtonClass(false)}
          >
            {darkConsole ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
          <div
            title={user?.name ?? 'Alex Morgan'}
            className={`mt-0 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold md:mt-1 ${
              darkConsole
                ? 'bg-amber-400 text-[#09090B]'
                : 'bg-[#5B7CFA] text-white'
            }`}
          >
            {userInitial}
          </div>
        </div>
      </aside>

      {/* Optional compact drawer for Ask Guide / Inbox / What's New / Support */}
      {activeRail && activeRail !== 'guide' && (
        <div
          className={`absolute left-0 top-14 z-40 w-full max-w-xs border-r shadow-2xl md:bottom-0 md:left-[66px] md:top-0 ${
            darkConsole
              ? 'border-white/10 bg-[#12141B] text-zinc-100'
              : 'border-zinc-200 bg-white text-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between border-b border-current/10 px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Database className="h-4 w-4 text-amber-400" />
              <span>
                {activeRail === 'assistant'
                  ? t('askGuideRail')
                  : activeRail === 'inbox'
                    ? t('inboxRail')
                    : activeRail === 'whatsnew'
                      ? t('whatsNewRail')
                      : t('supportRail')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveRail('guide')}
              className="rounded p-1 opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-3 p-4 text-xs leading-relaxed">
            {activeRail === 'assistant' && (
              <>
                <p className="font-semibold">{t('labGuideDrawerHint')}</p>
                <ul className="space-y-1.5 font-mono opacity-85">
                  <li>price · INTEGER (USD)</li>
                  <li>mileage · INTEGER (k miles)</li>
                  <li>engType · Diesel | Petrol | Gas</li>
                  <li>year · INTEGER (1995–2018)</li>
                  <li>model · TEXT</li>
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    const q =
                      "SELECT model, price, year FROM exercise03_car_sales_data WHERE engType = 'Diesel' ORDER BY price DESC LIMIT 5;";
                    setQueryText(q);
                    executeQuery(q);
                    setActiveRail('guide');
                  }}
                  className="mt-2 rounded bg-amber-400 px-3 py-1.5 font-semibold text-[#09090B]"
                >
                  Run sample top 5 query
                </button>
              </>
            )}
            {activeRail === 'inbox' && (
              <p className="opacity-80">
                No unread instructor notifications for this lab session. Completed queries stay active while the tab is open.
              </p>
            )}
            {activeRail === 'whatsnew' && (
              <p className="opacity-80">
                Updated split workspace: drag the center divider horizontally to resize either panel, or click the arrows button to swap left and right positions.
              </p>
            )}
            {activeRail === 'support' && (
              <div className="space-y-2 opacity-85">
                <p>{t('resizePanelsHint')}</p>
                <p className="font-mono text-[11px]">Ctrl/Cmd + Enter · Submit query</p>
                <p className="font-mono text-[11px]">Double-click divider · Reset width (46%)</p>
                <p className="font-mono text-[11px]">
                  Loaded rows: {CAR_SALES_ROWS.length} · Session time: {formatTimeSec(0)}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Split Workspace Container */}
      <main
        ref={containerRef}
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row"
      >
        {guideVisible ? (
          <>
            {/* First Panel */}
            <div
              className="min-h-[42%] min-w-0 flex-1 overflow-hidden md:h-full md:min-h-0 md:w-[var(--panel-w)] md:flex-none"
              style={{ '--panel-w': `${splitPercent}%` } as React.CSSProperties}
            >
              {firstPanel}
            </div>

            {/* Draggable Horizontal Resize Divider + Swap Arrows Button */}
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize panels horizontally"
              title={t('resizePanelsHint')}
              onPointerDown={handleDividerPointerDown}
              onDoubleClick={() => setSplitPercent(46)}
              className={`group relative z-30 flex h-2 shrink-0 items-center justify-center md:h-full md:w-2.5 md:cursor-col-resize ${
                isDragging
                  ? 'bg-amber-400/80'
                  : darkConsole
                    ? 'bg-[#222530] hover:bg-amber-400/50'
                    : 'bg-zinc-300 hover:bg-[#3665A4]/60'
              } transition-colors`}
            >
              {/* Subtle vertical grip indicator */}
              <span className="hidden h-10 w-0.5 rounded-full bg-white/50 group-hover:bg-white md:block" />

              {/* Circular Swap Left <-> Right Button matching screenshot */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPanelsSwapped((s) => !s);
                }}
                title={t('swapPanelsLabel')}
                aria-label={t('swapPanelsLabel')}
                className={`absolute left-1/2 top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border shadow-md transition-transform hover:scale-110 ${
                  darkConsole
                    ? 'border-white/20 bg-[#1B1E28] text-amber-300 hover:bg-amber-400 hover:text-[#09090B]'
                    : 'border-zinc-300 bg-white text-zinc-700 hover:border-[#3665A4] hover:text-[#3665A4]'
                }`}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Second Panel */}
            <div className="min-h-[42%] min-w-0 flex-1 overflow-hidden md:h-full md:min-h-0">
              {secondPanel}
            </div>
          </>
        ) : (
          <div className="h-full min-h-0 w-full flex-1 overflow-hidden">{consolePanel}</div>
        )}
      </main>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-50 rounded-lg border border-amber-400/35 bg-[#121216]/95 px-4 py-2.5 text-xs font-medium text-white shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
