import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Layers,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  BUSINESS_PLAN_LAB_CAPSTONE_ID,
  BUSINESS_PLAN_LAB_SWOT_ID,
  BUSINESS_PLAN_LAB_TAM_ID,
  BusinessLabType,
  BusinessProjectCharter,
  CapstoneSubmissionPayload,
  formatEurCompact,
  LabSubmissionRecord,
  SwotSubmissionPayload,
  TamSamSomSubmissionPayload,
  UserBusinessLabState,
} from '../data/businessPlanLabs';
import { downloadLessonTranscript } from '../utils/downloadTranscript';

interface BusinessPlanLabWorkspaceProps {
  userId: string;
  userName: string;
  courseId: string;
  courseTitle: string;
  instructorName: string;
  initialLabType?: BusinessLabType;
  standalone?: boolean;
  onLabApproved?: (labId: string) => void;
  onNotify?: (msg: string) => void;
}

type ActiveStep = 'charter' | BusinessLabType;

const STEP_META: { id: ActiveStep; stepLabel: string; title: string; labId?: string }[] = [
  { id: 'charter', stepLabel: 'Step 0', title: 'Business Project' },
  {
    id: 'swot',
    stepLabel: 'Lab 1',
    title: 'SWOT Analysis',
    labId: BUSINESS_PLAN_LAB_SWOT_ID,
  },
  {
    id: 'tam_sam_som',
    stepLabel: 'Lab 2',
    title: 'TAM / SAM / SOM',
    labId: BUSINESS_PLAN_LAB_TAM_ID,
  },
  {
    id: 'capstone',
    stepLabel: 'Capstone',
    title: 'Complete Business Plan',
    labId: BUSINESS_PLAN_LAB_CAPSTONE_ID,
  },
];

function StatusPill({ status, score }: { status?: LabSubmissionRecord['status']; score?: number }) {
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
        <CheckCircle2 className="h-3 w-3" />
        <span>Approved{typeof score === 'number' ? ` · ${score}%` : ''}</span>
      </span>
    );
  }
  if (status === 'pending_evaluation') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300">
        <Clock className="h-3 w-3 animate-pulse" />
        <span>Awaiting Evaluation</span>
      </span>
    );
  }
  if (status === 'needs_revision') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
        <AlertTriangle className="h-3 w-3" />
        <span>Needs Revision{typeof score === 'number' ? ` · ${score}%` : ''}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
      <span>Not submitted</span>
    </span>
  );
}

export function BusinessPlanLabWorkspace({
  userId,
  userName,
  courseId,
  courseTitle,
  instructorName,
  initialLabType,
  standalone = false,
  onLabApproved,
  onNotify,
}: BusinessPlanLabWorkspaceProps) {
  const [labState, setLabState] = useState<UserBusinessLabState>({
    charter: null,
    submissions: {},
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeStep, setActiveStep] = useState<ActiveStep>('charter');
  const [blockedAlert, setBlockedAlert] = useState<string | null>(null);
  const [editOverride, setEditOverride] = useState<Partial<Record<BusinessLabType, boolean>>>({});
  const approvedNotifiedRef = useRef<Record<string, boolean>>({});
  const blockedTimerRef = useRef<number | null>(null);

  // Charter draft
  const [projectName, setProjectName] = useState('');
  const [industry, setIndustry] = useState('');
  const [targetCustomer, setTargetCustomer] = useState('');
  const [region, setRegion] = useState('');
  const [coreProblem, setCoreProblem] = useState('');
  const [solutionSummary, setSolutionSummary] = useState('');

  // SWOT draft (3 entries each)
  const [strengths, setStrengths] = useState<string[]>(['', '', '']);
  const [weaknesses, setWeaknesses] = useState<string[]>(['', '', '']);
  const [opportunities, setOpportunities] = useState<string[]>(['', '', '']);
  const [threats, setThreats] = useState<string[]>(['', '', '']);
  const [strategicSummary, setStrategicSummary] = useState('');

  // TAM/SAM/SOM draft
  const [totalBuyers, setTotalBuyers] = useState<string>('25000');
  const [samPercent, setSamPercent] = useState<string>('35');
  const [somPercentOfSam, setSomPercentOfSam] = useState<string>('4');
  const [annualPriceEur, setAnnualPriceEur] = useState<string>('1200');
  const [dataSources, setDataSources] = useState('');
  const [justification, setJustification] = useState('');

  // Capstone draft
  const [capstone, setCapstone] = useState<CapstoneSubmissionPayload>({
    executiveSummary: '',
    valueProposition: '',
    marketingStrategy: '',
    operationsAndTeam: '',
    financialProjections: '',
    sustainabilityAndRisk: '',
    fundingAskAndPitch: '',
  });

  const emitToast = useCallback(
    (msg: string) => {
      if (onNotify) onNotify(msg);
    },
    [onNotify]
  );

  // Strict Anti-Copy / Cut / Paste guard
  const triggerBlockedAlert = useCallback(
    (actionLabel: string) => {
      const msg = `${actionLabel} is blocked in practical labs. Type your original analysis directly.`;
      setBlockedAlert(msg);
      emitToast(msg);
      if (blockedTimerRef.current) window.clearTimeout(blockedTimerRef.current);
      blockedTimerRef.current = window.setTimeout(() => setBlockedAlert(null), 3600);
    },
    [emitToast]
  );

  const antiClipboardProps = useMemo(
    () => ({
      onCopy: (e: React.ClipboardEvent) => {
        e.preventDefault();
        triggerBlockedAlert('Copy (Ctrl/Cmd+C)');
      },
      onCut: (e: React.ClipboardEvent) => {
        e.preventDefault();
        triggerBlockedAlert('Cut (Ctrl/Cmd+X)');
      },
      onPaste: (e: React.ClipboardEvent) => {
        e.preventDefault();
        triggerBlockedAlert('Paste (Ctrl/Cmd+V)');
      },
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        triggerBlockedAlert('Drag-and-drop paste');
      },
      onDragOver: (e: React.DragEvent) => {
        e.preventDefault();
      },
      onContextMenu: (e: React.MouseEvent) => {
        e.preventDefault();
        triggerBlockedAlert('Context-menu copy/paste');
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        const mod = e.ctrlKey || e.metaKey;
        const key = e.key.toLowerCase();
        if (
          (mod && (key === 'c' || key === 'v' || key === 'x')) ||
          (e.shiftKey && key === 'insert')
        ) {
          e.preventDefault();
          triggerBlockedAlert(
            key === 'c'
              ? 'Copy shortcut'
              : key === 'x'
                ? 'Cut shortcut'
                : 'Paste shortcut'
          );
        }
      },
      autoComplete: 'off' as const,
      spellCheck: true,
    }),
    [triggerBlockedAlert]
  );

  const hydrateFromState = useCallback((state: UserBusinessLabState) => {
    setLabState(state);
    if (state.charter) {
      setProjectName(state.charter.projectName);
      setIndustry(state.charter.industry);
      setTargetCustomer(state.charter.targetCustomer);
      setRegion(state.charter.region);
      setCoreProblem(state.charter.coreProblem);
      setSolutionSummary(state.charter.solutionSummary);
    }
    const swotSub = state.submissions.swot;
    if (swotSub) {
      const p = swotSub.payload as SwotSubmissionPayload;
      setStrengths([p.strengths?.[0] ?? '', p.strengths?.[1] ?? '', p.strengths?.[2] ?? '']);
      setWeaknesses([p.weaknesses?.[0] ?? '', p.weaknesses?.[1] ?? '', p.weaknesses?.[2] ?? '']);
      setOpportunities([p.opportunities?.[0] ?? '', p.opportunities?.[1] ?? '', p.opportunities?.[2] ?? '']);
      setThreats([p.threats?.[0] ?? '', p.threats?.[1] ?? '', p.threats?.[2] ?? '']);
      setStrategicSummary(p.strategicSummary ?? '');
    }
    const tamSub = state.submissions.tam_sam_som;
    if (tamSub) {
      const p = tamSub.payload as TamSamSomSubmissionPayload;
      setTotalBuyers(String(p.totalBuyers ?? 25000));
      setSamPercent(String(p.samPercent ?? 35));
      setSomPercentOfSam(String(p.somPercentOfSam ?? 4));
      setAnnualPriceEur(String(p.annualPriceEur ?? 1200));
      setDataSources(p.dataSources ?? '');
      setJustification(p.justification ?? '');
    }
    const capSub = state.submissions.capstone;
    if (capSub) {
      const p = capSub.payload as CapstoneSubmissionPayload;
      setCapstone({
        executiveSummary: p.executiveSummary ?? '',
        valueProposition: p.valueProposition ?? '',
        marketingStrategy: p.marketingStrategy ?? '',
        operationsAndTeam: p.operationsAndTeam ?? '',
        financialProjections: p.financialProjections ?? '',
        sustainabilityAndRisk: p.sustainabilityAndRisk ?? '',
        fundingAskAndPitch: p.fundingAskAndPitch ?? '',
      });
    }
    // Notify parent lesson player when newly approved
    if (onLabApproved) {
      STEP_META.forEach((step) => {
        if (!step.labId) return;
        const sub = state.submissions[step.id as BusinessLabType];
        if (sub?.status === 'approved' && !approvedNotifiedRef.current[step.labId]) {
          approvedNotifiedRef.current[step.labId] = true;
          onLabApproved(step.labId);
        }
      });
    }
  }, [onLabApproved]);

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/business-labs/state?userId=${encodeURIComponent(userId)}`
      );
      if (!res.ok) return;
      const data = (await res.json()) as UserBusinessLabState;
      hydrateFromState(data);
    } finally {
      setLoading(false);
    }
  }, [userId, hydrateFromState]);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  // Select appropriate initial step respecting sequential rules
  useEffect(() => {
    if (loading || !initialLabType) return;
    if (!labState.charter) {
      setActiveStep('charter');
    } else if (initialLabType === 'tam_sam_som' && !labState.submissions.swot) {
      setActiveStep('swot');
    } else if (
      initialLabType === 'capstone' &&
      (!labState.submissions.swot || !labState.submissions.tam_sam_som)
    ) {
      setActiveStep(!labState.submissions.swot ? 'swot' : 'tam_sam_som');
    } else {
      setActiveStep(initialLabType);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, initialLabType]);

  // Poll every 2.5s whenever any submission is pending_evaluation
  const hasPending = Object.values(labState.submissions).some(
    (s) => s?.status === 'pending_evaluation'
  );
  useEffect(() => {
    if (!hasPending) return;
    const id = window.setInterval(() => {
      fetchState();
    }, 2500);
    return () => window.clearInterval(id);
  }, [hasPending, fetchState]);

  // Sequential lock checks
  const hasCharter = Boolean(labState.charter);
  const swotSub = labState.submissions.swot;
  const tamSub = labState.submissions.tam_sam_som;
  const capstoneSub = labState.submissions.capstone;

  const isStepUnlocked = (step: ActiveStep): boolean => {
    if (step === 'charter') return true;
    if (step === 'swot') return hasCharter;
    if (step === 'tam_sam_som') return hasCharter && Boolean(swotSub);
    return hasCharter && Boolean(swotSub) && Boolean(tamSub);
  };

  // Live TAM / SAM / SOM math
  const parsedBuyers = Math.max(0, Number(totalBuyers) || 0);
  const parsedSamPct = Math.min(100, Math.max(0, Number(samPercent) || 0));
  const parsedSomPct = Math.min(100, Math.max(0, Number(somPercentOfSam) || 0));
  const parsedPrice = Math.max(0, Number(annualPriceEur) || 0);

  const computedTamEur = parsedBuyers * parsedPrice;
  const computedSamBuyers = Math.round(parsedBuyers * (parsedSamPct / 100));
  const computedSamEur = computedTamEur * (parsedSamPct / 100);
  const computedSomBuyers = Math.round(computedSamBuyers * (parsedSomPct / 100));
  const computedSomEur = computedSamEur * (parsedSomPct / 100);

  const handleSaveCharter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !industry.trim() || !targetCustomer.trim() || !coreProblem.trim() || !solutionSummary.trim()) {
      emitToast('Complete all required Business Project Charter fields.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/business-labs/charter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          projectName,
          industry,
          targetCustomer,
          region,
          coreProblem,
          solutionSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        emitToast(data.error || 'Could not save project charter.');
        return;
      }
      hydrateFromState(data as UserBusinessLabState);
      emitToast('Business Project saved! Lab 1 (SWOT Analysis) is now unlocked.');
      setActiveStep('swot');
    } finally {
      setSaving(false);
    }
  };

  const submitLab = async (labType: BusinessLabType, payload: Record<string, unknown>) => {
    setSaving(true);
    try {
      const res = await fetch('/api/business-labs/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, labType, payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        emitToast(data.error || 'Submission failed.');
        return;
      }
      setEditOverride((prev) => ({ ...prev, [labType]: false }));
      hydrateFromState(data as UserBusinessLabState);
      emitToast('Submitted! Awaiting validation and rubric evaluation.');
    } finally {
      setSaving(false);
    }
  };

  const handleCheckEvaluationNow = async (labType: BusinessLabType) => {
    setSaving(true);
    try {
      const res = await fetch('/api/business-labs/evaluate-now', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, labType }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as UserBusinessLabState;
      hydrateFromState(data);
      const updated = data.submissions[labType];
      if (updated?.status === 'approved') {
        emitToast(`Approved (${updated.score}%)! Next stage is unlocked.`);
      } else if (updated?.status === 'needs_revision') {
        emitToast(`Needs revision (${updated.score}%) — review the rubric feedback.`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadCompletePlan = () => {
    if (!labState.charter) return;
    const swotP = swotSub?.payload as SwotSubmissionPayload | undefined;
    const tamP = tamSub?.payload as TamSamSomSubmissionPayload | undefined;
    downloadLessonTranscript({
      courseTitle,
      lessonTitle: `Complete Business Plan — ${labState.charter.projectName}`,
      instructorName,
      sections: [
        {
          heading: '1. Business Project Charter',
          body: `Project: ${labState.charter.projectName}\nAuthor: ${userName}\nIndustry: ${labState.charter.industry}\nRegion: ${labState.charter.region}\nTarget Customer: ${labState.charter.targetCustomer}\nCore Problem: ${labState.charter.coreProblem}\nSolution: ${labState.charter.solutionSummary}`,
        },
        {
          heading: '2. Executive Summary',
          body: capstone.executiveSummary || 'Pending',
        },
        {
          heading: '3. Value Proposition & Differentiation',
          body: capstone.valueProposition || 'Pending',
        },
        {
          heading: '4. SWOT Analysis (from Lab 1)',
          body: swotP
            ? `Strengths: ${swotP.strengths.join('; ')}\nWeaknesses: ${swotP.weaknesses.join('; ')}\nOpportunities: ${swotP.opportunities.join('; ')}\nThreats: ${swotP.threats.join('; ')}\nStrategic Action Summary: ${swotP.strategicSummary}`
            : 'Not submitted yet',
        },
        {
          heading: '5. Market Sizing — TAM / SAM / SOM (from Lab 2)',
          body: tamP
            ? `TAM: ${formatEurCompact(tamP.computedTamEur)} (${tamP.totalBuyers.toLocaleString('en-US')} buyers × €${tamP.annualPriceEur}/yr)\nSAM (${tamP.samPercent}%): ${formatEurCompact(tamP.computedSamEur)}\nSOM (${tamP.somPercentOfSam}% of SAM): ${formatEurCompact(tamP.computedSomEur)}\nData Sources: ${tamP.dataSources}\nJustification: ${tamP.justification}`
            : 'Not submitted yet',
        },
        {
          heading: '6. Marketing & Go-to-Market Strategy',
          body: capstone.marketingStrategy || 'Pending',
        },
        {
          heading: '7. Operations, Team & Milestones',
          body: capstone.operationsAndTeam || 'Pending',
        },
        {
          heading: '8. 3-Year Financial Projections & Break-Even',
          body: capstone.financialProjections || 'Pending',
        },
        {
          heading: '9. Sustainability, Ethics & Risk Mitigation',
          body: capstone.sustainabilityAndRisk || 'Pending',
        },
        {
          heading: '10. Funding Ask & Pitch Summary',
          body: capstone.fundingAskAndPitch || 'Pending',
        },
      ],
    });
    emitToast('Complete business plan downloaded.');
  };

  const renderEvaluationCard = (labType: BusinessLabType, sub?: LabSubmissionRecord) => {
    if (!sub) return null;
    const isEditing = Boolean(editOverride[labType]);
    if (isEditing && sub.status !== 'pending_evaluation') return null;

    return (
      <div
        className={`mb-5 rounded-xl border p-5 ${
          sub.status === 'approved'
            ? 'border-emerald-400/35 bg-emerald-500/[0.08]'
            : sub.status === 'pending_evaluation'
              ? 'border-sky-400/35 bg-sky-500/[0.08]'
              : 'border-amber-400/35 bg-amber-500/[0.08]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={sub.status} score={sub.score} />
              <span className="font-mono text-[10.5px] text-zinc-400">
                Ref: {sub.id}
              </span>
            </div>
            <h3 className="font-display text-base font-semibold text-white">
              {sub.status === 'pending_evaluation'
                ? 'Submission received — awaiting validation & evaluation'
                : sub.status === 'approved'
                  ? `Validated & Approved (${sub.score} / 100)`
                  : `Evaluation complete — Revision requested (${sub.score} / 100)`}
            </h3>
            <p className="text-xs text-zinc-300">
              {sub.status === 'pending_evaluation'
                ? `Submitted on ${sub.submittedAt}. Our rubric evaluator is reviewing your original work for completeness, logic, and project alignment.`
                : sub.feedbackSummary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {sub.status === 'pending_evaluation' && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleCheckEvaluationNow(labType)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/50 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${saving ? 'animate-spin' : ''}`} />
                <span>Check validation now</span>
              </button>
            )}
            {sub.status !== 'pending_evaluation' && (
              <button
                type="button"
                onClick={() => setEditOverride((prev) => ({ ...prev, [labType]: true }))}
                className="rounded-lg border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
              >
                Revise &amp; Resubmit
              </button>
            )}
          </div>
        </div>

        {sub.rubric && sub.rubric.length > 0 && (
          <div className="mt-4 overflow-hidden rounded-lg border border-white/[0.08] bg-[#0D0D12]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-white/[0.03] text-zinc-400">
                <tr>
                  <th className="px-3.5 py-2 font-medium">Rubric Criterion</th>
                  <th className="px-3.5 py-2 text-right font-medium">Score</th>
                  <th className="hidden px-3.5 py-2 font-medium sm:table-cell">Evaluator Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {sub.rubric.map((r) => (
                  <tr key={r.criterion}>
                    <td className="px-3.5 py-2 font-medium text-zinc-200">{r.criterion}</td>
                    <td
                      className={`px-3.5 py-2 text-right font-mono font-semibold tabular-nums ${
                        r.earned >= r.max * 0.75
                          ? 'text-emerald-300'
                          : r.earned > 0
                            ? 'text-amber-300'
                            : 'text-rose-300'
                      }`}
                    >
                      {r.earned}/{r.max}
                    </td>
                    <td className="hidden px-3.5 py-2 text-zinc-400 sm:table-cell">{r.comment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const renderProjectContextBar = (charter: BusinessProjectCharter | null) => {
    if (!charter) return null;
    return (
      <div
        className="select-none rounded-xl border border-[#0B87A6]/35 bg-[#0B87A6]/[0.08] px-4 py-3 text-xs"
        onCopy={(e) => {
          e.preventDefault();
          triggerBlockedAlert('Copy');
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
              Active Project
            </span>
            <span className="font-semibold text-white">{charter.projectName}</span>
            <span className="text-zinc-400">
              · {charter.industry} · {charter.region}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveStep('charter')}
            className="text-[11px] font-semibold text-[#38BDF8] hover:underline"
          >
            Edit charter
          </button>
        </div>
        <p className="mt-1 text-zinc-300">
          <strong className="text-zinc-100">Target buyer:</strong> {charter.targetCustomer}
        </p>
      </div>
    );
  };

  const inputClass =
    'w-full rounded-lg border border-white/[0.12] bg-[#0B0C10] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 transition-colors focus:border-[#38BDF8] focus:outline-none sm:text-sm';

  const currentLabId =
    STEP_META.find((s) => s.id === activeStep)?.labId ?? BUSINESS_PLAN_LAB_SWOT_ID;

  if (loading) {
    return (
      <div className="mx-auto flex max-w-[960px] items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111114] p-12 text-sm text-zinc-400">
        Loading your practical lab workspace...
      </div>
    );
  }

  return (
    <div
      className={`mx-auto space-y-5 ${standalone ? 'max-w-[1080px] px-4 py-6 sm:px-6' : 'max-w-[980px]'}`}
    >
      {/* Top Workspace Header + Original Work Mode Notice */}
      <section className="rounded-2xl border border-white/[0.1] bg-gradient-to-br from-[#101C26] via-[#111218] to-[#0B0C10] p-6 shadow-2xl shadow-black/40 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="select-none max-w-2xl" onCopy={(e) => { e.preventDefault(); triggerBlockedAlert('Copy'); }}>
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#38BDF8]">
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>Sequential Practical Project Lab · {courseTitle}</span>
            </p>
            <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Build Your Real Business Plan Step by Step
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-300 sm:text-sm">
              Define one original business project first, then sequentially submit your SWOT Analysis, TAM/SAM/SOM sizing, and final complete Business Plan for validation and rubric evaluation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/12 px-3 py-1.5 font-mono text-[10.5px] font-semibold text-amber-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Copy &amp; Paste Disabled</span>
            </span>
            {!standalone && (
              <a
                href={`/dashboard/${courseId}/module/0/lesson/${currentLabId}/lab`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
              >
                <span>Open Full Lab Page</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Live blocked clipboard warning banner */}
        {blockedAlert && (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-400/45 bg-rose-500/15 px-4 py-2.5 text-xs font-medium text-rose-100">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-300" />
            <span>{blockedAlert}</span>
          </div>
        )}

        {/* Sequential Lab Stepper */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {STEP_META.map((step) => {
            const unlocked = isStepUnlocked(step.id);
            const active = activeStep === step.id;
            const sub =
              step.id === 'charter' ? undefined : labState.submissions[step.id];
            const done =
              step.id === 'charter' ? hasCharter : sub?.status === 'approved';
            const pending = sub?.status === 'pending_evaluation';

            return (
              <button
                key={step.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  if (unlocked) setActiveStep(step.id);
                }}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                  !unlocked
                    ? 'cursor-not-allowed border-white/[0.06] bg-white/[0.02] text-zinc-500 opacity-70'
                    : active
                      ? 'border-[#38BDF8] bg-[#0B87A6]/20 text-white'
                      : done
                        ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100 hover:border-emerald-400/60'
                        : pending
                          ? 'border-sky-400/35 bg-sky-500/10 text-sky-100'
                          : 'border-white/[0.1] bg-[#16161C] text-zinc-200 hover:border-white/25'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider opacity-80">
                    {step.stepLabel}
                  </span>
                  {!unlocked ? (
                    <Lock className="h-3.5 w-3.5" />
                  ) : done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  ) : pending ? (
                    <Clock className="h-3.5 w-3.5 text-sky-300" />
                  ) : (
                    <Sparkles className="h-3 w-3 text-[#38BDF8]" />
                  )}
                </div>
                <span className="mt-1 text-xs font-semibold leading-tight">
                  {step.title}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Step Workspace */}
      <section className="rounded-2xl border border-white/[0.09] bg-[#111114] p-6 sm:p-8">
        {/* STEP 0: BUSINESS PROJECT CHARTER */}
        {activeStep === 'charter' && (
          <form onSubmit={handleSaveCharter} className="space-y-5">
            <div className="select-none" onCopy={(e) => { e.preventDefault(); triggerBlockedAlert('Copy'); }}>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#38BDF8]">
                Step 0 · Required Foundation
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-white">
                Define Your Business Project
              </h2>
              <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                This single venture will carry forward through your SWOT Analysis, TAM/SAM/SOM sizing, and Final Complete Business Plan. Copy and paste are disabled so every word is yours.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-medium text-zinc-300">
                <span>Business / Project Name *</span>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g., FreshRoute Office Organics"
                  className={inputClass}
                  {...antiClipboardProps}
                />
              </label>
              <label className="space-y-1.5 text-xs font-medium text-zinc-300">
                <span>Industry / Sector *</span>
                <input
                  type="text"
                  required
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="e.g., B2B Food Tech & Logistics"
                  className={inputClass}
                  {...antiClipboardProps}
                />
              </label>
              <label className="space-y-1.5 text-xs font-medium text-zinc-300">
                <span>Primary Target Customer *</span>
                <input
                  type="text"
                  required
                  value={targetCustomer}
                  onChange={(e) => setTargetCustomer(e.target.value)}
                  placeholder="e.g., Mid-sized offices (25–150 staff)"
                  className={inputClass}
                  {...antiClipboardProps}
                />
              </label>
              <label className="space-y-1.5 text-xs font-medium text-zinc-300">
                <span>Launch Region / Market</span>
                <input
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="e.g., Lisbon & Porto Metro"
                  className={inputClass}
                  {...antiClipboardProps}
                />
              </label>
            </div>

            <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
              <span>Core Customer Problem Solved *</span>
              <textarea
                rows={3}
                required
                value={coreProblem}
                onChange={(e) => setCoreProblem(e.target.value)}
                placeholder="Describe the urgent pain, cost, or inefficiency your target buyer faces today..."
                className={inputClass}
                {...antiClipboardProps}
              />
            </label>

            <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
              <span>Proposed Product / Service Solution *</span>
              <textarea
                rows={3}
                required
                value={solutionSummary}
                onChange={(e) => setSolutionSummary(e.target.value)}
                placeholder="Explain how your offer solves the problem and generates revenue..."
                className={inputClass}
                {...antiClipboardProps}
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Original Work Verified · Clipboard commands blocked</span>
              </p>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B87A6] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0D9BBF] disabled:opacity-50 sm:text-sm"
              >
                <span>{hasCharter ? 'Update & Open SWOT Lab' : 'Save Project & Unlock SWOT Lab'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}

        {/* LAB 1: SWOT ANALYSIS */}
        {activeStep === 'swot' && (
          <div className="space-y-5">
            {renderProjectContextBar(labState.charter)}
            <div className="flex flex-wrap items-center justify-between gap-2 select-none" onCopy={(e) => { e.preventDefault(); triggerBlockedAlert('Copy'); }}>
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#38BDF8]">
                  Practical Lab 1 · Sequential Assignment
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-white">
                  SWOT Analysis Builder
                </h2>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  Write at least 2–3 concrete points per quadrant tailored specifically to your project, then synthesize your strategic action plan.
                </p>
              </div>
              <StatusPill status={swotSub?.status} score={swotSub?.score} />
            </div>

            {renderEvaluationCard('swot', swotSub)}

            {(!swotSub || editOverride.swot) && swotSub?.status !== 'pending_evaluation' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitLab('swot', {
                    strengths,
                    weaknesses,
                    opportunities,
                    threats,
                    strategicSummary,
                  });
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {[
                    {
                      label: 'Strengths (Internal)',
                      accent: 'border-emerald-400/35 bg-emerald-500/[0.04]',
                      tag: 'text-emerald-300',
                      values: strengths,
                      setter: setStrengths,
                      placeholder: 'Specific advantage you control...',
                    },
                    {
                      label: 'Weaknesses (Internal)',
                      accent: 'border-amber-400/35 bg-amber-500/[0.04]',
                      tag: 'text-amber-300',
                      values: weaknesses,
                      setter: setWeaknesses,
                      placeholder: 'Internal gap, resource limit, or risk...',
                    },
                    {
                      label: 'Opportunities (External)',
                      accent: 'border-sky-400/35 bg-sky-500/[0.04]',
                      tag: 'text-sky-300',
                      values: opportunities,
                      setter: setOpportunities,
                      placeholder: 'Market trend, demand shift, or gap...',
                    },
                    {
                      label: 'Threats (External)',
                      accent: 'border-rose-400/35 bg-rose-500/[0.04]',
                      tag: 'text-rose-300',
                      values: threats,
                      setter: setThreats,
                      placeholder: 'Competitor move, regulation, or shock...',
                    },
                  ].map((quad) => (
                    <div
                      key={quad.label}
                      className={`space-y-2.5 rounded-xl border p-4 ${quad.accent}`}
                    >
                      <p className={`font-mono text-[11px] font-bold uppercase tracking-wider ${quad.tag}`}>
                        {quad.label}
                      </p>
                      {quad.values.map((val, idx) => (
                        <input
                          key={idx}
                          type="text"
                          value={val}
                          onChange={(e) => {
                            const next = [...quad.values];
                            next[idx] = e.target.value;
                            quad.setter(next);
                          }}
                          placeholder={`${idx + 1}. ${quad.placeholder}`}
                          className={inputClass}
                          {...antiClipboardProps}
                        />
                      ))}
                    </div>
                  ))}
                </div>

                <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
                  <span>Strategic Action Summary (Connect S→O and W→T) *</span>
                  <textarea
                    rows={3}
                    required
                    value={strategicSummary}
                    onChange={(e) => setStrategicSummary(e.target.value)}
                    placeholder="Explain how your core strengths capture your best opportunity while mitigating key weaknesses and threats..."
                    className={inputClass}
                    {...antiClipboardProps}
                  />
                </label>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0B87A6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0D9BBF] disabled:opacity-50 sm:text-sm"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Submit SWOT for Evaluation</span>
                  </button>
                </div>
              </form>
            )}

            {swotSub && (
              <div className="flex justify-end border-t border-white/[0.08] pt-4">
                <button
                  type="button"
                  onClick={() => setActiveStep('tam_sam_som')}
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                >
                  <span>Proceed to Lab 2: TAM / SAM / SOM</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* LAB 2: TAM / SAM / SOM MARKET SIZING */}
        {activeStep === 'tam_sam_som' && (
          <div className="space-y-5">
            {renderProjectContextBar(labState.charter)}
            <div className="flex flex-wrap items-center justify-between gap-2 select-none" onCopy={(e) => { e.preventDefault(); triggerBlockedAlert('Copy'); }}>
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#38BDF8]">
                  Practical Lab 2 · Bottom-Up Market Math
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-white">
                  TAM / SAM / SOM Sizing Lab
                </h2>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  Enter your realistic bottom-up market assumptions, cite verifiable data sources, and justify your Year 3 win rate using your SWOT analysis.
                </p>
              </div>
              <StatusPill status={tamSub?.status} score={tamSub?.score} />
            </div>

            {renderEvaluationCard('tam_sam_som', tamSub)}

            {(!tamSub || editOverride.tam_sam_som) && tamSub?.status !== 'pending_evaluation' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitLab('tam_sam_som', {
                    totalBuyers: parsedBuyers,
                    samPercent: parsedSamPct,
                    somPercentOfSam: parsedSomPct,
                    annualPriceEur: parsedPrice,
                    dataSources,
                    justification,
                    computedTamEur,
                    computedSamEur,
                    computedSomEur,
                  });
                }}
                className="space-y-5"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="space-y-1.5 text-xs font-medium text-zinc-300">
                    <span>Total Eligible Buyers (TAM) *</span>
                    <input
                      type="number"
                      min={1}
                      required
                      value={totalBuyers}
                      onChange={(e) => setTotalBuyers(e.target.value)}
                      className={inputClass}
                      {...antiClipboardProps}
                    />
                  </label>
                  <label className="space-y-1.5 text-xs font-medium text-zinc-300">
                    <span>Reachable Share (SAM %) *</span>
                    <input
                      type="number"
                      min={0.1}
                      max={100}
                      step="0.1"
                      required
                      value={samPercent}
                      onChange={(e) => setSamPercent(e.target.value)}
                      className={inputClass}
                      {...antiClipboardProps}
                    />
                  </label>
                  <label className="space-y-1.5 text-xs font-medium text-zinc-300">
                    <span>3-Yr Win Rate (SOM % of SAM) *</span>
                    <input
                      type="number"
                      min={0.1}
                      max={100}
                      step="0.1"
                      required
                      value={somPercentOfSam}
                      onChange={(e) => setSomPercentOfSam(e.target.value)}
                      className={inputClass}
                      {...antiClipboardProps}
                    />
                  </label>
                  <label className="space-y-1.5 text-xs font-medium text-zinc-300">
                    <span>Avg. Annual Price / Buyer (€) *</span>
                    <input
                      type="number"
                      min={1}
                      required
                      value={annualPriceEur}
                      onChange={(e) => setAnnualPriceEur(e.target.value)}
                      className={inputClass}
                      {...antiClipboardProps}
                    />
                  </label>
                </div>

                {/* Live Computed Funnel Preview Table */}
                <div className="overflow-hidden rounded-xl border border-[#0B87A6]/35 bg-[#0D0D12]">
                  <div className="border-b border-white/[0.08] bg-[#0B87A6]/12 px-4 py-2 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#38BDF8]">
                    Live Bottom-Up Calculation
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/[0.08] text-zinc-400">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Layer</th>
                        <th className="px-4 py-2.5 text-right font-medium">Customers</th>
                        <th className="px-4 py-2.5 text-right font-medium">Annual Price</th>
                        <th className="px-4 py-2.5 text-right font-medium">Annual Revenue Pool</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-white">TAM (Total Addressable)</td>
                        <td className="px-4 py-2.5 text-right font-mono text-zinc-200 tabular-nums">
                          {parsedBuyers.toLocaleString('en-US')}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-zinc-300 tabular-nums">
                          €{parsedPrice.toLocaleString('en-US')}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-white tabular-nums">
                          {formatEurCompact(computedTamEur)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-sky-300">
                          SAM ({parsedSamPct}% reachable)
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-zinc-200 tabular-nums">
                          {computedSamBuyers.toLocaleString('en-US')}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-zinc-300 tabular-nums">
                          €{parsedPrice.toLocaleString('en-US')}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-sky-300 tabular-nums">
                          {formatEurCompact(computedSamEur)}
                        </td>
                      </tr>
                      <tr className="bg-emerald-500/[0.06]">
                        <td className="px-4 py-2.5 font-semibold text-emerald-300">
                          SOM ({parsedSomPct}% of SAM · Yr 3)
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-zinc-200 tabular-nums">
                          {computedSomBuyers.toLocaleString('en-US')}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-zinc-300 tabular-nums">
                          €{parsedPrice.toLocaleString('en-US')}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-emerald-300 tabular-nums">
                          {formatEurCompact(computedSomEur)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
                  <span>Data Sources &amp; Research Evidence *</span>
                  <input
                    type="text"
                    required
                    value={dataSources}
                    onChange={(e) => setDataSources(e.target.value)}
                    placeholder="e.g., National business registry 2026 + 12 buyer interviews..."
                    className={inputClass}
                    {...antiClipboardProps}
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
                  <span>Methodology Justification (Linked to your SWOT) *</span>
                  <textarea
                    rows={3}
                    required
                    value={justification}
                    onChange={(e) => setJustification(e.target.value)}
                    placeholder="Explain why your 3-year SOM win rate is achievable given your strengths, competition, and sales capacity..."
                    className={inputClass}
                    {...antiClipboardProps}
                  />
                </label>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0B87A6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0D9BBF] disabled:opacity-50 sm:text-sm"
                  >
                    <TrendingUp className="h-4 w-4" />
                    <span>Submit Market Sizing for Evaluation</span>
                  </button>
                </div>
              </form>
            )}

            {tamSub && (
              <div className="flex justify-end border-t border-white/[0.08] pt-4">
                <button
                  type="button"
                  onClick={() => setActiveStep('capstone')}
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                >
                  <span>Proceed to Capstone: Complete Business Plan</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* CAPSTONE: COMPLETE BUSINESS PLAN */}
        {activeStep === 'capstone' && (
          <div className="space-y-5">
            {renderProjectContextBar(labState.charter)}
            <div className="flex flex-wrap items-center justify-between gap-3 select-none" onCopy={(e) => { e.preventDefault(); triggerBlockedAlert('Copy'); }}>
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#38BDF8]">
                  Final Capstone Project · End of Course
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-white">
                  Complete Business Plan Submission
                </h2>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  Your validated Project Charter, SWOT Analysis, and TAM/SAM/SOM sizing are automatically attached below. Complete the remaining 7 plan sections to finish the course.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={capstoneSub?.status} score={capstoneSub?.score} />
                <button
                  type="button"
                  onClick={handleDownloadCompletePlan}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-white/30 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export .txt</span>
                </button>
              </div>
            </div>

            {/* Linked Earlier Work Summary */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 select-none" onCopy={(e) => { e.preventDefault(); triggerBlockedAlert('Copy'); }}>
              <div className="rounded-xl border border-white/[0.08] bg-[#16161B] p-4 text-xs">
                <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  <Target className="h-3.5 w-3.5" />
                  <span>Linked Lab 1 · SWOT Analysis</span>
                </p>
                <p className="mt-1.5 text-zinc-300">
                  Status: <strong className="text-white">{swotSub?.status === 'approved' ? `Approved (${swotSub.score}%)` : swotSub?.status ?? 'Pending'}</strong>
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#16161B] p-4 text-xs">
                <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-sky-300">
                  <Layers className="h-3.5 w-3.5" />
                  <span>Linked Lab 2 · TAM / SAM / SOM</span>
                </p>
                <p className="mt-1.5 text-zinc-300">
                  TAM {formatEurCompact(computedTamEur)} · SAM {formatEurCompact(computedSamEur)} · SOM{' '}
                  <strong className="text-emerald-300">{formatEurCompact(computedSomEur)}</strong>
                </p>
              </div>
            </div>

            {renderEvaluationCard('capstone', capstoneSub)}

            {(!capstoneSub || editOverride.capstone) && capstoneSub?.status !== 'pending_evaluation' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitLab('capstone', capstone as unknown as Record<string, unknown>);
                }}
                className="space-y-4"
              >
                {[
                  {
                    key: 'executiveSummary' as const,
                    label: '1. Executive Summary *',
                    placeholder: 'Concise overview: problem, solution, traction proof, model, and funding ask...',
                  },
                  {
                    key: 'valueProposition' as const,
                    label: '2. Value Proposition & Competitive Advantage *',
                    placeholder: 'Use the For/Who/Our/Unlike formula and explain your defensible moat...',
                  },
                  {
                    key: 'marketingStrategy' as const,
                    label: '3. Marketing & Go-to-Market Strategy *',
                    placeholder: 'Target channels, budget allocation, target CAC, LTV:CAC goal, and retention loop...',
                  },
                  {
                    key: 'operationsAndTeam' as const,
                    label: '4. Operations, Key Team & 12-Month Milestones *',
                    placeholder: 'How you deliver, key leadership roles, suppliers/tools, and quarterly milestones...',
                  },
                  {
                    key: 'financialProjections' as const,
                    label: '5. 3-Year Financial Projections & Break-Even *',
                    placeholder: 'Driver-based revenue forecast, fixed vs. variable costs, gross margin %, and break-even point...',
                  },
                  {
                    key: 'sustainabilityAndRisk' as const,
                    label: '6. Sustainability, Ethics & Risk Mitigation *',
                    placeholder: 'Material ESG priorities, ethical standards, top 2 risks, and contingency controls...',
                  },
                  {
                    key: 'fundingAskAndPitch' as const,
                    label: '7. Funding Ask & Final Pitch Summary *',
                    placeholder: 'Exact capital required, Use-of-Funds % split, runway, and expected milestones...',
                  },
                ].map((section) => (
                  <label key={section.key} className="block space-y-1.5 text-xs font-medium text-zinc-300">
                    <span>{section.label}</span>
                    <textarea
                      rows={3}
                      required
                      value={capstone[section.key]}
                      onChange={(e) =>
                        setCapstone((prev) => ({
                          ...prev,
                          [section.key]: e.target.value,
                        }))
                      }
                      placeholder={section.placeholder}
                      className={inputClass}
                      {...antiClipboardProps}
                    />
                  </label>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                  <p className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
                    <FileText className="h-3.5 w-3.5 text-[#38BDF8]" />
                    <span>All copy, cut &amp; paste commands blocked for originality</span>
                  </p>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0B87A6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0D9BBF] disabled:opacity-50 sm:text-sm"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Submit Complete Business Plan</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
