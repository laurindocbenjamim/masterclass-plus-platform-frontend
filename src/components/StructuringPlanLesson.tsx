import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  Cog,
  Compass,
  Download,
  Eye,
  FileText,
  Landmark,
  Layers,
  Lightbulb,
  Lock,
  Megaphone,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import { downloadLessonTranscript } from '../utils/downloadTranscript';

interface StructuringPlanLessonProps {
  courseTitle: string;
  lessonTitle: string;
  instructorName: string;
  isCompleted: boolean;
  onComplete: () => void;
  onStartNextQuiz: () => void;
  onNotify: (msg: string) => void;
}

const STAGE_LABELS = [
  { id: 0, label: 'Blueprint Acts', xp: 50 },
  { id: 1, label: 'Executive Summary Lab', xp: 75 },
  { id: 2, label: 'Sequence Builder', xp: 100 },
  { id: 3, label: 'Audience Calibration', xp: 75 },
  { id: 4, label: 'Mastery Check', xp: 100 },
] as const;

const ACTS = [
  {
    id: 'act-1',
    act: 'Act I',
    title: 'The Opening Hook',
    pages: '1–2 pages',
    icon: Sparkles,
    summary:
      'Capture decision-makers in 90 seconds with the Executive Summary — your opportunity, traction, revenue model, and ask.',
    tip: 'Always draft Act I last so every metric matches your final financial model.',
  },
  {
    id: 'act-2',
    act: 'Act II',
    title: 'Market & Opportunity',
    pages: '3–5 pages',
    icon: BarChart3,
    summary:
      'Prove real customer pain exists via Company Mission, Market Sizing (TAM/SAM/SOM), competitive landscape, and Value Proposition.',
    tip: 'Replace adjectives like "huge market" with verifiable segment counts and pricing.',
  },
  {
    id: 'act-3',
    act: 'Act III',
    title: 'Execution Engine',
    pages: '3–4 pages',
    icon: Cog,
    summary:
      'Show exactly how the business wins and delivers: Go-to-Market channels, sales funnel, operations, technology, and core team.',
    tip: 'Readers bet on execution — name the concrete milestones and key role owners.',
  },
  {
    id: 'act-4',
    act: 'Act IV',
    title: 'Numbers, Risk & Proof',
    pages: '3–5 pages + Appendix',
    icon: ShieldCheck,
    summary:
      'Translate every claim into 3-year P&L, cash flow, break-even math, risk mitigations, ESG ethics, and supporting appendices.',
    tip: 'Place dense survey tables, specs, and contracts in an indexed Appendix.',
  },
];

const CORRECT_SEQUENCE = [
  { id: 's1', title: 'Executive Summary', role: '1–2 page overview & ask', icon: FileText },
  { id: 's2', title: 'Company & Mission', role: 'Legal identity & vision', icon: Building2 },
  { id: 's3', title: 'Market & Competitor Analysis', role: 'Segments, sizing & rivals', icon: BarChart3 },
  { id: 's4', title: 'Products & Value Proposition', role: 'Offer, pricing & edge', icon: Sparkles },
  { id: 's5', title: 'Marketing & Sales Strategy', role: 'Acquisition & retention', icon: Megaphone },
  { id: 's6', title: 'Operations & Team', role: 'Delivery, tools & roles', icon: Cog },
  { id: 's7', title: 'Financial Projections', role: 'P&L, cash flow & break-even', icon: TrendingUp },
  { id: 's8', title: 'Risk & Sustainability Plan', role: 'Mitigation & ESG ethics', icon: ShieldCheck },
];

const INITIAL_SCRAMBLED_IDS = ['s3', 's1', 's5', 's2', 's7', 's4', 's8', 's6'];

const AUDIENCE_PROFILES = [
  {
    id: 'investor',
    label: 'Equity Investor',
    icon: TrendingUp,
    length: '12–16 pages',
    readTime: '6–8 min skim',
    leadFocus: 'Market size, scalable moat, early traction, and capital efficiency.',
    prioritize: ['Executive Summary', 'Market Analysis', 'Value Proposition', 'Financial Projections'],
    mustHaveMetric: 'CAC, LTV, gross margin, and 3-year revenue curve.',
  },
  {
    id: 'bank',
    label: 'Bank / Lender',
    icon: Landmark,
    length: '10–14 pages',
    readTime: '10 min review',
    leadFocus: 'Predictable cash flow, repayment coverage, collateral, and downside safety.',
    prioritize: ['Financial Projections', 'Operations & Team', 'Risk & Sustainability', 'Company Description'],
    mustHaveMetric: 'DSCR (debt coverage), monthly cash balance, and break-even point.',
  },
  {
    id: 'team',
    label: 'Internal Team',
    icon: Users,
    length: '6–10 pages',
    readTime: 'Quarterly workshop',
    leadFocus: 'Clear annual priorities, team ownership, budget guardrails, and KPIs.',
    prioritize: ['Go-to-Market Strategy', 'Operations & Team', 'Value Proposition', 'Milestones'],
    mustHaveMetric: 'Quarterly OKRs, hiring sequence, and unit delivery SLAs.',
  },
  {
    id: 'lean',
    label: 'Lean Startup Draft',
    icon: Compass,
    length: '1–2 pages',
    readTime: '2 min snapshot',
    leadFocus: 'Fast hypothesis testing before spending significant capital.',
    prioritize: ['Problem Statement', 'Target Customer', 'Revenue Model', '30-Day Test'],
    mustHaveMetric: 'Validated customer interviews and first paid conversion rate.',
  },
];

const READINESS_ITEMS = [
  'My plan follows the logical 4-act flow from Executive Summary to Risk & Appendix.',
  'My core document stays concise (12–16 pages) with raw data cleanly moved to an Appendix.',
  'Every narrative promise connects directly to a realistic assumption in the financial section.',
  'I know which sections to emphasize depending on whether a lender, investor, or teammate reads it.',
];

export function StructuringPlanLesson({
  courseTitle,
  lessonTitle,
  instructorName,
  isCompleted,
  onComplete,
  onStartNextQuiz,
  onNotify,
}: StructuringPlanLessonProps) {
  const [activeStage, setActiveStage] = useState(0);
  const [completedStages, setCompletedStages] = useState<Record<number, boolean>>(
    isCompleted ? { 0: true, 1: true, 2: true, 3: true, 4: true } : {}
  );

  // Stage 1: Revealed Acts
  const [openedActs, setOpenedActs] = useState<Record<string, boolean>>({ 'act-1': true });

  // Stage 2: Executive Summary Lab
  const [summaryMode, setSummaryMode] = useState<'weak' | 'strong'>('weak');
  const [hookAnswer, setHookAnswer] = useState<number | null>(null);

  // Stage 3: Sequence Builder
  const [orderIds, setOrderIds] = useState<string[]>(INITIAL_SCRAMBLED_IDS);
  const [orderFeedback, setOrderFeedback] = useState<{
    checked: boolean;
    correctCount: number;
  }>({ checked: false, correctCount: 0 });

  // Stage 4: Audience Calibration
  const [selectedAudience, setSelectedAudience] = useState<string>('investor');
  const [visitedAudiences, setVisitedAudiences] = useState<Record<string, boolean>>({
    investor: true,
  });

  // Stage 5: Checklist
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const totalXp = useMemo(
    () =>
      STAGE_LABELS.reduce(
        (sum, st) => sum + (completedStages[st.id] ? st.xp : 0),
        0
      ),
    [completedStages]
  );
  const maxXp = 400;
  const completedCount = Object.values(completedStages).filter(Boolean).length;
  const progressPct = Math.round((completedCount / STAGE_LABELS.length) * 100);

  const autoCompletedRef = useRef(isCompleted);
  useEffect(() => {
    if (isCompleted) {
      autoCompletedRef.current = true;
    }
  }, [isCompleted]);

  const markStageDone = (stageId: number, label: string, xp: number) => {
    setCompletedStages((prev) => {
      if (prev[stageId]) return prev;
      onNotify(`Stage complete: ${label} (+${xp} XP)`);
      return { ...prev, [stageId]: true };
    });
  };

  const handleOpenAct = (actId: string) => {
    const next = { ...openedActs, [actId]: true };
    setOpenedActs(next);
    if (Object.keys(next).length >= ACTS.length) {
      markStageDone(0, 'Blueprint Acts', 50);
    }
  };

  const handlePickHook = (idx: number) => {
    setHookAnswer(idx);
    if (idx === 1) {
      markStageDone(1, 'Executive Summary Lab', 75);
    }
  };

  const moveItem = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= orderIds.length) return;
    setOrderIds((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
    setOrderFeedback({ checked: false, correctCount: 0 });
  };

  const checkSequence = () => {
    let correctCount = 0;
    orderIds.forEach((id, idx) => {
      if (id === CORRECT_SEQUENCE[idx].id) correctCount += 1;
    });
    setOrderFeedback({ checked: true, correctCount });
    if (correctCount === CORRECT_SEQUENCE.length) {
      markStageDone(2, 'Sequence Builder', 100);
    } else {
      onNotify(`${correctCount}/8 sections in the right position. Try adjusting the highlighted rows!`);
    }
  };

  const revealIdealOrder = () => {
    setOrderIds(CORRECT_SEQUENCE.map((s) => s.id));
    setOrderFeedback({ checked: true, correctCount: CORRECT_SEQUENCE.length });
    markStageDone(2, 'Sequence Builder', 100);
  };

  const handleSelectAudience = (audId: string) => {
    setSelectedAudience(audId);
    const next = { ...visitedAudiences, [audId]: true };
    setVisitedAudiences(next);
    if (Object.keys(next).length >= AUDIENCE_PROFILES.length) {
      markStageDone(3, 'Audience Calibration', 75);
    }
  };

  const checkedCount = Object.values(checkedItems).filter(Boolean).length;
  const allCardsAndChecksDone =
    Object.keys(openedActs).length >= ACTS.length &&
    hookAnswer === 1 &&
    orderFeedback.checked &&
    orderFeedback.correctCount === CORRECT_SEQUENCE.length &&
    Object.keys(visitedAudiences).length >= AUDIENCE_PROFILES.length &&
    checkedCount >= READINESS_ITEMS.length;

  useEffect(() => {
    if (checkedCount >= READINESS_ITEMS.length && !completedStages[4]) {
      setCompletedStages((prev) => ({ ...prev, 4: true }));
      onNotify('Stage complete: Mastery Check (+100 XP)');
    }
  }, [checkedCount, completedStages, onNotify]);

  useEffect(() => {
    if (allCardsAndChecksDone && !isCompleted && !autoCompletedRef.current) {
      autoCompletedRef.current = true;
      setCompletedStages({ 0: true, 1: true, 2: true, 3: true, 4: true });
      onComplete();
      onNotify(
        'All cards and checks completed — lesson marked complete! QUIZ 2 is now unlocked.'
      );
    }
  }, [allCardsAndChecksDone, isCompleted, onComplete, onNotify]);

  const handleQuizClick = () => {
    if (!isCompleted && !allCardsAndChecksDone) {
      onNotify(
        `Complete all ${STAGE_LABELS.length} interactive stages (${completedCount}/${STAGE_LABELS.length} done) to unlock QUIZ 2.`
      );
      return;
    }
    onStartNextQuiz();
  };

  const handleDownloadGuide = () => {
    downloadLessonTranscript({
      courseTitle,
      lessonTitle,
      instructorName,
      sections: [
        {
          heading: '1. The 4-Act Business Plan Architecture',
          body: ACTS.map((a) => `${a.act}: ${a.title} (${a.pages}) — ${a.summary} Tip: ${a.tip}`).join('\n'),
        },
        {
          heading: '2. Executive Summary Formula',
          body: 'Lead with the exact customer pain, concrete traction metrics, clear revenue model, differentiated edge, and exact funding ask. Avoid generic clichés and write the summary last.',
        },
        {
          heading: '3. Ideal 8-Section Sequence',
          body: CORRECT_SEQUENCE.map((s, idx) => `${idx + 1}. ${s.title} — ${s.role}`).join('\n'),
        },
        {
          heading: '4. Audience Calibration Guide',
          body: AUDIENCE_PROFILES.map(
            (p) => `${p.label} (${p.length}, ${p.readTime}): ${p.leadFocus} Key metrics: ${p.mustHaveMetric}`
          ).join('\n'),
        },
      ],
    });
    onNotify('Study guide downloaded.');
  };

  const activeAudienceObj =
    AUDIENCE_PROFILES.find((p) => p.id === selectedAudience) ?? AUDIENCE_PROFILES[0];

  return (
    <div className="mx-auto max-w-[920px] space-y-5">
      {/* Top Gamified Progress Header */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.1] bg-gradient-to-br from-[#122029] via-[#12151C] to-[#0D0E12] p-6 shadow-2xl shadow-black/40 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#38BDF8]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Interactive Reading Lab · 15 min</span>
            </p>
            <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {lessonTitle}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
              Complete 5 hands-on micro-stages to master how winning business plans are organized, earn XP, and unlock Quiz 2.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/12 px-3 py-1.5 font-mono text-xs font-bold text-amber-300 tabular-nums">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{totalXp} / {maxXp} XP</span>
            </span>
            <button
              type="button"
              onClick={handleDownloadGuide}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Study guide</span>
            </button>
          </div>
        </div>

        {/* XP / Completion Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-[11px] font-medium text-zinc-400">
            <span>
              Progress: <strong className="text-white">{completedCount} / {STAGE_LABELS.length}</strong> stages
            </span>
            <span className={progressPct === 100 ? 'text-emerald-400' : 'text-[#38BDF8]'}>
              {progressPct === 100 ? 'Badge unlocked: Blueprint Architect' : `${progressPct}% complete`}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                progressPct === 100
                  ? 'bg-gradient-to-r from-emerald-400 to-teal-400'
                  : 'bg-gradient-to-r from-[#0B87A6] to-[#38BDF8]'
              }`}
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>
        </div>

        {/* Stage Selector Pills */}
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {STAGE_LABELS.map((stage) => {
            const active = activeStage === stage.id;
            const done = Boolean(completedStages[stage.id]);
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStage(stage.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                  active
                    ? 'border-[#38BDF8] bg-[#0B87A6]/25 text-white'
                    : done
                      ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400/60'
                      : 'border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                    {stage.id + 1}
                  </span>
                )}
                <span>{stage.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Stage Interactive Card */}
      <section className="rounded-2xl border border-white/[0.09] bg-[#111114] p-6 sm:p-8">
        {/* STAGE 1: 4-ACT BLUEPRINT */}
        {activeStage === 0 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#38BDF8]">
                  Stage 1 · +50 XP
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-white">
                  Think in 4 Logical Acts, Not 50 Random Pages
                </h2>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  Click every act card below to inspect what belongs inside and earn +50 XP.
                </p>
              </div>
              <span className="rounded-md bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] text-zinc-300 tabular-nums">
                {Object.keys(openedActs).length} / {ACTS.length} explored
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {ACTS.map((item) => {
                const Icon = item.icon;
                const opened = Boolean(openedActs[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleOpenAct(item.id)}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      opened
                        ? 'border-[#0B87A6]/60 bg-[#0B87A6]/10'
                        : 'border-white/[0.08] bg-[#16161B] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase text-[#38BDF8]">
                        <Icon className="h-4 w-4" />
                        <span>{item.act}</span>
                      </span>
                      <span className="rounded bg-white/[0.08] px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                        {item.pages}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-semibold text-white">
                      {item.title}
                    </h3>
                    {opened ? (
                      <>
                        <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                          {item.summary}
                        </p>
                        <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-black/30 px-3 py-2 text-[11px] text-amber-200">
                          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                          <span>{item.tip}</span>
                        </p>
                      </>
                    ) : (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-zinc-400">
                        <Eye className="h-3.5 w-3.5" />
                        <span>Click to reveal blueprint insight</span>
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 2: EXECUTIVE SUMMARY LAB */}
        {activeStage === 1 && (
          <div className="space-y-5">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#38BDF8]">
                Stage 2 · +75 XP
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-white">
                Executive Summary Lab: Weak Draft vs. Investor-Ready Hook
              </h2>
              <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                Toggle between the two openings below, then answer the quick checkpoint.
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-white/10 bg-[#0D0D12] p-1">
              <button
                type="button"
                onClick={() => setSummaryMode('weak')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  summaryMode === 'weak'
                    ? 'bg-rose-500/20 text-rose-200'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Weak Draft
              </button>
              <button
                type="button"
                onClick={() => setSummaryMode('strong')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  summaryMode === 'strong'
                    ? 'bg-emerald-500/20 text-emerald-200'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Strong Draft
              </button>
            </div>

            {summaryMode === 'weak' ? (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.06] p-5">
                <p className="font-mono text-[10.5px] uppercase text-rose-300">
                  Vague & Unconvincing
                </p>
                <p className="mt-2 text-sm italic leading-relaxed text-zinc-200">
                  &ldquo;Our innovative company wants to disrupt the huge global coffee market with passionate service and quality beans. We plan to grow fast on social media and become the leading brand in the next few years.&rdquo;
                </p>
                <p className="mt-3 text-xs text-rose-200/90">
                  Why it fails: zero numbers, no defined customer segment, no unit economics, and no clear ask.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.07] p-5">
                <p className="font-mono text-[10.5px] uppercase text-emerald-300">
                  Specific, Credible & Actionable
                </p>
                <p className="mt-2 text-sm leading-relaxed text-white">
                  &ldquo;RoastFlow delivers freshly roasted subscription coffee to 40+ mid-sized offices in Lisbon, cutting procurement waste by 28%. After 6 months we hold <strong>€14,800 MRR</strong> at a <strong>64% gross margin</strong> with 94% retention. We are raising <strong>€180K</strong> to scale route density to 200 offices within 14 months.&rdquo;
                </p>
                <p className="mt-3 text-xs text-emerald-200/90">
                  Why it wins: exact customer, measurable benefit, live revenue proof, retention, and a concrete funding ask.
                </p>
              </div>
            )}

            {/* Mini Checkpoint */}
            <div className="rounded-xl border border-white/[0.08] bg-[#16161B] p-5">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-amber-400">
                Checkpoint Question
              </p>
              <p className="mt-1.5 text-sm font-semibold text-white">
                Which element should you avoid placing in the first paragraph of an Executive Summary?
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  'Your current traction and gross margin',
                  'Generic clichés with no supporting metrics',
                  'The specific customer problem solved',
                  'Your clear funding or partnership ask',
                ].map((opt, idx) => {
                  const picked = hookAnswer === idx;
                  const correct = idx === 1;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handlePickHook(idx)}
                      className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${
                        picked && correct
                          ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100'
                          : picked && !correct
                            ? 'border-rose-400/60 bg-rose-500/15 text-rose-100'
                            : 'border-white/[0.08] bg-[#0D0D12] text-zinc-300 hover:border-[#38BDF8]/50'
                      }`}
                    >
                      {picked && correct ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      ) : picked && !correct ? (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                      ) : (
                        <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/25" />
                      )}
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STAGE 3: INTERACTIVE 8-SECTION SEQUENCE BUILDER */}
        {activeStage === 2 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#38BDF8]">
                  Stage 3 · +100 XP Challenge
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-white">
                  Arrange the 8 Core Sections in Logical Reading Order
                </h2>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  Use the up/down arrows to order the blueprint from <strong>#1 Executive Summary</strong> to <strong>#8 Risk & Sustainability</strong>.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOrderIds(INITIAL_SCRAMBLED_IDS);
                    setOrderFeedback({ checked: false, correctCount: 0 });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={revealIdealOrder}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8]/40 bg-[#0B87A6]/15 px-3 py-1.5 text-xs font-semibold text-[#38BDF8] hover:bg-[#0B87A6]/25"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>Show ideal order</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {orderIds.map((id, idx) => {
                const section = CORRECT_SEQUENCE.find((s) => s.id === id)!;
                const Icon = section.icon;
                const isExact = section.id === CORRECT_SEQUENCE[idx].id;
                return (
                  <div
                    key={section.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                      orderFeedback.checked
                        ? isExact
                          ? 'border-emerald-400/45 bg-emerald-500/10'
                          : 'border-amber-400/40 bg-amber-500/[0.08]'
                        : 'border-white/[0.08] bg-[#16161B]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/[0.08] font-mono text-xs font-bold text-white tabular-nums">
                        {idx + 1}
                      </span>
                      <Icon className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-white sm:text-sm">
                          {section.title}
                        </p>
                        <p className="truncate text-[11px] text-zinc-400">{section.role}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${section.title} up`}
                        className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === orderIds.length - 1}
                        aria-label={`Move ${section.title} down`}
                        className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-zinc-400">
                {orderFeedback.checked
                  ? orderFeedback.correctCount === CORRECT_SEQUENCE.length
                    ? 'Perfect sequence! Every section flows naturally into the next.'
                    : `${orderFeedback.correctCount} / ${CORRECT_SEQUENCE.length} locked correctly — adjust the amber rows.`
                  : 'Arrange all 8 sections, then click Check Order.'}
              </p>
              <button
                type="button"
                onClick={checkSequence}
                className="rounded-lg bg-[#0B87A6] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0D9BBF] sm:text-sm"
              >
                Check Order
              </button>
            </div>
          </div>
        )}

        {/* STAGE 4: AUDIENCE CALIBRATION */}
        {activeStage === 3 && (
          <div className="space-y-5">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#38BDF8]">
                Stage 4 · +75 XP
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-white">
                Calibrate Structure & Length to Your Reader
              </h2>
              <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                Explore all {AUDIENCE_PROFILES.length} stakeholder profiles below to see how your structure shifts.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {AUDIENCE_PROFILES.map((profile) => {
                const Icon = profile.icon;
                const active = selectedAudience === profile.id;
                const visited = Boolean(visitedAudiences[profile.id]);
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => handleSelectAudience(profile.id)}
                    className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-[#38BDF8] bg-[#0B87A6]/20 text-white'
                        : 'border-white/[0.08] bg-[#16161B] text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <Icon className="h-4 w-4 text-[#38BDF8]" />
                      {visited && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                    </div>
                    <span className="mt-2 text-xs font-semibold">{profile.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-[#0B87A6]/40 bg-[#0D161D] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                <h3 className="font-display text-lg font-semibold text-white">
                  {activeAudienceObj.label}
                </h3>
                <div className="flex gap-2 font-mono text-[11px]">
                  <span className="rounded bg-[#0B87A6]/20 px-2.5 py-1 text-[#38BDF8]">
                    {activeAudienceObj.length}
                  </span>
                  <span className="rounded bg-white/[0.08] px-2.5 py-1 text-zinc-300">
                    {activeAudienceObj.readTime}
                  </span>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    Primary Focus
                  </p>
                  <p className="mt-1 text-sm text-zinc-200">{activeAudienceObj.leadFocus}</p>
                  <p className="mt-4 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    Must-Have Proof
                  </p>
                  <p className="mt-1 text-xs font-medium text-amber-300">
                    {activeAudienceObj.mustHaveMetric}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    Prioritize These Sections
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {activeAudienceObj.prioritize.map((sec) => (
                      <li key={sec} className="flex items-center gap-2 text-xs text-zinc-200">
                        <Target className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                        <span>{sec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 5: MASTERY CHECKLIST & COMPLETION */}
        {activeStage === 4 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#38BDF8]">
                  Stage 5 · +100 XP
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-white">
                  Pre-Quiz Readiness Check
                </h2>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  Confirm these 4 structure fundamentals before jumping into Quiz 2.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Award className="h-4 w-4" />
                <span>{checkedCount} / {READINESS_ITEMS.length} ready</span>
              </span>
            </div>

            <div className="space-y-2.5">
              {READINESS_ITEMS.map((line, idx) => {
                const checked = Boolean(checkedItems[idx]);
                return (
                  <button
                    key={line}
                    type="button"
                    onClick={() =>
                      setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-xs transition-all sm:text-sm ${
                      checked
                        ? 'border-emerald-400/45 bg-emerald-500/10 text-emerald-100'
                        : 'border-white/[0.08] bg-[#16161B] text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        checked ? 'text-emerald-400' : 'text-zinc-500'
                      }`}
                    />
                    <span>{line}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0D0D12] p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B87A6]/20 text-[#38BDF8]">
                  <Trophy className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {isCompleted
                      ? 'Lesson Automatically Completed — Ready for QUIZ 2'
                      : 'Complete all interactive cards & checks to auto-finish'}
                  </p>
                  <p className="text-xs text-zinc-400">
                    Current score: {totalXp} / {maxXp} XP · {completedCount} / {STAGE_LABELS.length} stages completed
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!isCompleted && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-400/10 px-3 py-2 text-xs font-medium text-amber-200">
                    <Lock className="h-3.5 w-3.5" />
                    <span>{STAGE_LABELS.length - completedCount} stage(s) remaining</span>
                  </span>
                )}
                <button
                  type="button"
                  disabled={!isCompleted && !allCardsAndChecksDone}
                  onClick={handleQuizClick}
                  className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    isCompleted || allCardsAndChecksDone
                      ? 'bg-[#0B87A6] text-white hover:bg-[#0D9BBF]'
                      : 'cursor-not-allowed border border-white/10 bg-white/[0.05] text-zinc-500'
                  }`}
                >
                  {!(isCompleted || allCardsAndChecksDone) && <Lock className="h-3.5 w-3.5" />}
                  <span>Start QUIZ 2</span>
                  {(isCompleted || allCardsAndChecksDone) && <ArrowRight className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer Stage Navigation */}
        <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
          <button
            type="button"
            disabled={activeStage === 0}
            onClick={() => setActiveStage((s) => Math.max(0, s - 1))}
            className="rounded-lg border border-white/12 px-4 py-2 text-xs font-semibold text-zinc-300 transition-colors hover:border-white/30 hover:text-white disabled:opacity-35"
          >
            Previous stage
          </button>
          <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
            <Layers className="mr-1 inline h-3.5 w-3.5" />
            {activeStage + 1} / {STAGE_LABELS.length}
          </span>
          {activeStage < STAGE_LABELS.length - 1 ? (
            <button
              type="button"
              onClick={() => setActiveStage((s) => Math.min(STAGE_LABELS.length - 1, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
            >
              <span>Next stage</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!isCompleted && !allCardsAndChecksDone}
              onClick={handleQuizClick}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                isCompleted || allCardsAndChecksDone
                  ? 'bg-[#0B87A6] text-white hover:bg-[#0D9BBF]'
                  : 'cursor-not-allowed border border-white/10 bg-white/[0.05] text-zinc-500'
              }`}
            >
              {!(isCompleted || allCardsAndChecksDone) && <Lock className="h-3.5 w-3.5" />}
              <span>Go to QUIZ 2</span>
              {(isCompleted || allCardsAndChecksDone) && <ArrowRight className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
