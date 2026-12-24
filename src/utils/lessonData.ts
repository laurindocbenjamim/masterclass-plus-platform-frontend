import type { DetailedCourseRecord } from '../server/courseDatabase';

export type LessonItemKind =
  | 'video'
  | 'reading'
  | 'practice'
  | 'graded'
  | 'lab'
  | 'peer'
  | 'text';

export interface ModuleLessonItem {
  id: string;
  title: string;
  kind: LessonItemKind;
  durationMin: number;
  durationSec?: number;
  gradeLabel?: string;
  contentPending?: boolean;
}

export interface ModuleLessonGroup {
  id: string;
  title: string;
  items: ModuleLessonItem[];
}

export interface TranscriptCue {
  id: string;
  timeSec: number;
  timeLabel: string;
  speaker: string;
  text: string;
}

export interface LessonFileAsset {
  id: string;
  name: string;
  format: string;
  size: string;
  description: string;
}

export interface DataTableSpec {
  title?: string;
  columns: string[];
  rows: string[][];
  note?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  dataTable?: DataTableSpec;
}

export interface PeerPromptItem {
  id: string;
  label: string;
  context: string;
  boldQuestion: string;
  defaultAnswer: string;
  rubricIntro: string;
  rubricExamples: string[];
  rubricNote: string;
}

export interface LabDetails {
  intro: string;
  launchNote: string;
  appName: string;
  steps: string[];
  starterCode: string;
  sampleOutput: string;
}

export interface OrderingActionCard {
  id: string;
  title: string;
  description: string;
}

export type SignalWaveform = 'steady' | 'dips' | 'nodata' | 'intermittent';

export interface PatternMatchItem {
  letter: 'A' | 'B' | 'C' | 'D';
  title: string;
  subtitle: string;
  waveform: SignalWaveform;
  accentHex: string;
  meaningId: string;
}

export interface PatternMeaningOption {
  id: string;
  label: string;
}

export interface InteractiveTextLessonData {
  eyebrow: string;
  coachLineOrder: string;
  coachLineMatch: string;
  scenario: {
    speaker: string;
    role: string;
    quote: string;
  };
  orderStep: {
    title: string;
    prompt: string;
    initialCards: OrderingActionCard[];
    correctOrderIds: string[];
    explanation: string;
  };
  matchStep: {
    title: string;
    prompt: string;
    graphColumnTitle: string;
    meaningColumnTitle: string;
    patterns: PatternMatchItem[];
    meanings: PatternMeaningOption[];
    explanation: string;
  };
}

export interface LessonProgressSeed {
  completed: Record<string, boolean>;
  grades: Record<string, number | 'pending'>;
}

export function buildModuleGroups(
  courseId: string,
  moduleIdx: number,
  moduleTitle: string,
  category: string
): ModuleLessonGroup[] {
  const base = `${courseId}-m${moduleIdx}`;
  return [
    {
      id: `${base}-g1`,
      title: `${moduleTitle} — Core Foundations`,
      items: [
        {
          id: `${base}-l1`,
          title: `Welcome to ${moduleTitle}`,
          kind: 'video',
          durationMin: 3,
          durationSec: 202,
        },
        {
          id: `${base}-l2`,
          title: `Modern ${category} Ecosystem`,
          kind: 'video',
          durationMin: 5,
          durationSec: 294,
        },
        {
          id: `${base}-l3`,
          title: 'Interactive Check: Triage & Signal Reading',
          kind: 'text',
          durationMin: 6,
          durationSec: 22,
        },
        {
          id: `${base}-l4`,
          title: `Deep-Dive Case Study: ${moduleTitle}`,
          kind: 'video',
          durationMin: 9,
          durationSec: 542,
        },
        {
          id: `${base}-l5`,
          title: 'Summary and Highlights',
          kind: 'reading',
          durationMin: 10,
          durationSec: 64,
        },
        {
          id: `${base}-l6`,
          title: 'Practice Quiz',
          kind: 'practice',
          durationMin: 8,
          gradeLabel: 'Results pending',
        },
        {
          id: `${base}-l7`,
          title: 'Graded Quiz',
          kind: 'graded',
          durationMin: 15,
          gradeLabel: '100%',
        },
      ],
    },
    {
      id: `${base}-g2`,
      title: 'Responsibilities, Workflows & Applied Lab',
      items: [
        {
          id: `${base}-l8`,
          title: `Operating Responsibilities in ${category}`,
          kind: 'video',
          durationMin: 5,
          durationSec: 310,
        },
        {
          id: `${base}-l9`,
          title: 'Diagnostic Walkthrough: Live Signal Patterns',
          kind: 'text',
          durationMin: 6,
          durationSec: 20,
        },
        {
          id: `${base}-l10`,
          title:
            category === 'Data & AI'
              ? 'Lab: Explore Your Dataset Using SQL Queries'
              : category === 'Tech'
                ? 'Lab: Trace Latency & Failover Scenarios'
                : category === 'Design'
                  ? 'Lab: Audit Token Contrast & Hierarchy'
                  : category === 'Business'
                    ? 'Lab: Model Unit Economics & Pricing Leverage'
                    : 'Lab: Run an RFC Alignment Simulation',
          kind: 'lab',
          durationMin: 15,
        },
        {
          id: `${base}-l11`,
          title: 'Summary and Highlights',
          kind: 'reading',
          durationMin: 10,
          durationSec: 78,
        },
        {
          id: `${base}-l12`,
          title: 'Practice Quiz',
          kind: 'practice',
          durationMin: 8,
          gradeLabel: 'Results pending',
        },
        {
          id: `${base}-l13`,
          title: 'Graded Quiz',
          kind: 'graded',
          durationMin: 15,
          gradeLabel: '100%',
        },
      ],
    },
    {
      id: `${base}-g3`,
      title: 'Final Assignment',
      items: [
        {
          id: `${base}-l14`,
          title: 'Peer Reviewed Assignment',
          kind: 'peer',
          durationMin: 25,
          gradeLabel: '100%',
        },
      ],
    },
  ];
}

export function buildAllModuleGroups(record: DetailedCourseRecord): {
  moduleIdx: number;
  moduleTitle: string;
  groups: ModuleLessonGroup[];
}[] {
  return record.seriesCourses.map((mod, idx) => ({
    moduleIdx: idx,
    moduleTitle: mod.title,
    groups:
      mod.customGroups && mod.customGroups.length > 0
        ? mod.customGroups
        : buildModuleGroups(record.id, idx, mod.title, record.course.category),
  }));
}

export function buildInitialProgress(record: DetailedCourseRecord): LessonProgressSeed {
  const completed: Record<string, boolean> = {};
  const grades: Record<string, number | 'pending'> = {};
  const allModules = buildAllModuleGroups(record);
  const startFresh =
    record.id === 'masterclass-data-engineering' ||
    record.id === 'business-plan-development-v1' ||
    Boolean(record.strictSequentialVideos);

  allModules.forEach((mod, mIdx) => {
    mod.groups.forEach((group, gIdx) => {
      group.items.forEach((item, iIdx) => {
        if (!startFresh && mIdx === 0) {
          if (gIdx === 0 && iIdx !== 3) completed[item.id] = true;
          else if (gIdx === 1 || gIdx === 2) completed[item.id] = true;
        }
        if (item.kind === 'practice') {
          grades[item.id] = 'pending';
        } else if (item.kind === 'graded' || item.kind === 'peer') {
          grades[item.id] = startFresh ? 'pending' : 100;
        }
      });
    });
  });

  return { completed, grades };
}

export function buildTranscriptCues(
  lessonTitle: string,
  moduleTitle: string,
  instructor: string,
  partner: string,
  category: string
): TranscriptCue[] {
  return [
    {
      id: 'c1',
      timeSec: 0,
      timeLabel: '0:00',
      speaker: instructor,
      text: `Welcome to "${lessonTitle}". In this briefing from ${partner}, we unpack how high-performing ${category.toLowerCase()} teams make decisions under real production constraints.`,
    },
    {
      id: 'c2',
      timeSec: 38,
      timeLabel: '0:38',
      speaker: instructor,
      text: `Before jumping into tools, focus on the boundaries inside "${moduleTitle}". Clear ownership and observable feedback loops remove most rework before it starts.`,
    },
    {
      id: 'c3',
      timeSec: 86,
      timeLabel: '1:26',
      speaker: 'Faculty Panel',
      text: `Across enterprise rollouts, the strongest operators pair repeatable checklists with lightweight metrics that leadership and engineers can read in under two minutes.`,
    },
    {
      id: 'c4',
      timeSec: 129,
      timeLabel: '2:09',
      speaker: instructor,
      text: `Notice how each subject matter expert approaches trade-offs differently: latency versus reliability, autonomy versus governance, and speed versus maintainability.`,
    },
    {
      id: 'c5',
      timeSec: 168,
      timeLabel: '2:48',
      speaker: instructor,
      text: `Next, review the Summary and Highlights reading and test your understanding in the Practice Quiz before submitting your Graded Quiz for this module.`,
    },
  ];
}

export function buildLessonFiles(
  moduleTitle: string,
  category: string
): LessonFileAsset[] {
  return [
    {
      id: 'f1',
      name: `${category.replace(/\s+/g, '-')}-Reference-Playbook.pdf`,
      format: 'PDF',
      size: '2.4 MB',
      description: `Annotated slide deck and architecture checklist for ${moduleTitle}.`,
    },
    {
      id: 'f2',
      name: 'Decision-Tradeoff-Matrix.xlsx',
      format: 'XLSX',
      size: '480 KB',
      description: 'Editable rubric for comparing options across cost, latency, and risk.',
    },
    {
      id: 'f3',
      name: 'Applied-Review-Template.md',
      format: 'MD',
      size: '18 KB',
      description: 'Team RFC and post-mortem checklist ready to drop into your repo.',
    },
  ];
}

export function buildReadingContent(
  moduleTitle: string,
  category: string,
  tools: string[]
) {
  return {
    intro: `The modern ${category.toLowerCase()} ecosystem combines interconnected systems, governance habits, and cross-functional teams that include:`,
    bullets: [
      `Core foundations across ${tools.slice(0, 3).join(', ')}—staged so raw inputs become trustworthy, actionable outputs.`,
      `Operating environments inside "${moduleTitle}" where reliability, security, and clear ownership are built in from day one.`,
      `Decision-makers such as product leaders, analysts, and principal engineers who consume outcomes to ship measurable impact.`,
    ],
    paragraphs: [
      `Emerging practices including automation, cloud-native orchestration, and rigorous evaluation suites continue to reshape how organizations operate and what high-leverage teams deliver.`,
      `Every role—practitioners, architects, analysts, and executives—plays a distinct part in translating strategy into repeatable production workflows.`,
      `The goal of this module is to help you deliver dependable quality securely: framing the right problem, choosing proportionate trade-offs, verifying results objectively, and communicating conclusions concisely.`,
    ],
  };
}

export function buildQuizQuestions(
  lessonTitle: string,
  moduleTitle: string,
  category: string,
  kind: 'practice' | 'graded'
): QuizQuestion[] {
  const isGraded = kind === 'graded';
  return [
    {
      id: 'q1',
      prompt: isGraded
        ? `When leading a production initiative in "${moduleTitle}", which factor should be established first?`
        : `What is the primary goal of applying structured frameworks in "${lessonTitle}"?`,
      options: [
        'Selecting the newest vendor tool before defining constraints',
        'Defining clear ownership, measurable outcomes, and quality boundaries',
        'Eliminating documentation so teams move without reviews',
        'Optimizing isolated metrics without stakeholder alignment',
      ],
      correctIndex: 1,
      explanation:
        'Strong execution always starts with clear ownership boundaries, measurable targets, and observable quality criteria before selecting tools.',
    },
    {
      id: 'q2',
      prompt: `In modern ${category} teams, why do practitioners rely on lightweight trade-off matrices?`,
      options: [
        'To hide operational risk from executive reviews',
        'To make costs, latency, and reliability assumptions explicit before building',
        'To replace automated testing and peer feedback',
        'To avoid revisiting architectural decisions quarterly',
      ],
      correctIndex: 1,
      explanation:
        'Explicit trade-off matrices surface assumptions early, accelerate cross-functional alignment, and prevent costly rework.',
    },
    {
      id: 'q3',
      prompt: isGraded
        ? `Which practice best sustains long-term quality across distributed ${category.toLowerCase()} workflows?`
        : `After completing a video lesson and reading summary, what reinforces retention most effectively?`,
      options: [
        'Waiting until annual audits to check reliability',
        'Pairing observable feedback loops with repeatable review checklists',
        'Relying solely on tribal knowledge from one team lead',
        'Skipping validation when deadlines feel tight',
      ],
      correctIndex: 1,
      explanation:
        'Observable feedback loops paired with concise checklists keep quality consistent as teams and systems scale.',
    },
  ];
}

export function buildPeerReviewData(
  moduleTitle: string,
  category: string
): PeerPromptItem[] {
  if (category === 'Data & AI') {
    return [
      {
        id: 'p1',
        label: '1',
        context:
          'There are two primary types of data repositories — Transactional and Analytical. Transactional systems (OLTP) are designed for real-time execution of a large number of simultaneous database transactions.',
        boldQuestion:
          'Give two examples of the kind of transactional data for which an OLTP system may be used.',
        defaultAnswer:
          'Banking transactions made from ATMs and airline booking confirmations processed through digital platforms are strong examples of OLTP workloads.',
        rubricIntro:
          'Transactional, or OLTP, systems are designed for handling high-frequency operational data generated in real time. Valid examples include:',
        rubricExamples: [
          'Online banking transactions',
          'Online financial transfers',
          'ATM transactions',
          'Airline or rail bookings',
          'Hotel reservations',
          'Movie or event ticket purchases',
          'eCommerce checkouts',
          'In-store point-of-sale purchases',
        ],
        rubricNote:
          'It is OK for your peer to answer in their own words. Responses outside this list are valid if they describe real-time, high-frequency transactional data.',
      },
      {
        id: 'p2',
        label: '2',
        context: `Inside "${moduleTitle}", teams often pair operational repositories with analytical warehouses or lakehouses.`,
        boldQuestion:
          'Briefly explain one key trade-off when moving data from an operational store to an analytical environment.',
        defaultAnswer:
          'Batch ETL simplifies transformation logic and keeps costs predictable, whereas streaming pipelines lower data freshness latency at the expense of higher operational complexity.',
        rubricIntro:
          'Strong answers identify a concrete architectural trade-off and connect it to business or operational impact, such as:',
        rubricExamples: [
          'Latency vs. engineering complexity',
          'Storage cost vs. query performance',
          'Schema flexibility vs. governance consistency',
          'Compute isolation from live customer traffic',
        ],
        rubricNote:
          'Look for clear reasoning rather than memorizing specific vendor names.',
      },
    ];
  }

  return [
    {
      id: 'p1',
      label: '1',
      context: `Modern ${category} initiatives inside "${moduleTitle}" require balancing speed of delivery with sustainable operating standards.`,
      boldQuestion:
        'Give two concrete examples of high-impact decisions that benefit from a structured review rubric.',
      defaultAnswer:
        'Rolling out a major architectural change across distributed teams and prioritizing quarterly investments against measurable operational outcomes.',
      rubricIntro:
        'Strong responses highlight repeatable, high-leverage decisions where explicit criteria reduce ambiguity. Examples include:',
      rubricExamples: [
        'Quarterly roadmap or capital prioritization',
        'System architecture and failover reviews',
        'Production launch readiness checks',
        'Cross-team ownership handoffs',
        'Design system or brand guideline updates',
      ],
      rubricNote:
        'Answers in the learner’s own words are valid as long as both examples reflect real practitioner decisions.',
    },
    {
      id: 'p2',
      label: '2',
      context: `When communicating outcomes to executive stakeholders in ${category}, raw detail alone rarely drives alignment.`,
      boldQuestion:
        'Describe one leading indicator you would track during the first 30 days after launch.',
      defaultAnswer:
        'Tracking weekly adoption alongside defect or escalation rate ensures speed never masks downstream quality regressions.',
      rubricIntro:
        'Acceptable answers specify a measurable signal paired with clear intent:',
      rubricExamples: [
        'Task completion rate or cycle time',
        'Incident mean time to recovery (MTTR)',
        'Net retention or qualified conversion rate',
        'Adoption paired with error or churn guardrails',
      ],
      rubricNote:
        'Award full credit if the metric is clearly tied to the stated objective.',
    },
  ];
}

export function buildLabData(
  lessonTitle: string,
  moduleTitle: string,
  category: string,
  partner: string
): LabDetails {
  if (category === 'Data & AI') {
    return {
      intro: `In this lab you will explore your dataset with interactive SQL queries inside the ${partner} practice workspace.`,
      launchNote:
        'Clicking on the "Launch App" button opens the guided lab instructions and live sandbox side-by-side right inside your player.',
      appName: `${partner} SQL Lab`,
      steps: [
        'Inspect the transactions and customers table schemas.',
        'Run a grouped query to summarize high-volume daily activity.',
        'Filter records for latency outliers and verify index coverage.',
        'Document two optimization notes for your peer review.',
      ],
      starterCode: `SELECT region, COUNT(*) AS tx_count, ROUND(AVG(latency_ms), 1) AS avg_ms\nFROM transactions\nWHERE created_at >= '2026-01-01'\nGROUP BY region\nORDER BY tx_count DESC;`,
      sampleOutput: `region    | tx_count | avg_ms\n----------+----------+-------\neu-west   | 148,920  | 18.4\nus-east   | 132,410  | 21.7\nap-south  |  89,145  | 24.2\n(3 rows · 12 ms execution)`,
    };
  }

  return {
    intro: `In this hands-on lab for "${moduleTitle}", you will walk through a realistic ${category.toLowerCase()} scenario inside the ${partner} practice environment.`,
    launchNote:
      'Clicking on the "Launch App" button opens the guided checklist and interactive sandbox directly inside your player without leaving ClassHarmony (CH+).',
    appName: `${partner} Studio Lab`,
    steps: [
      `Load the starter baseline for "${lessonTitle}".`,
      'Test two assumption changes and compare the resulting trade-offs.',
      'Validate guardrails against the module quality checklist.',
      'Export or note your final recommendation for peer review.',
    ],
    starterCode: `// ${partner} — ${category} Scenario Check\nconst scenario = {\n  module: "${moduleTitle}",\n  baselineTarget: 0.94,\n  guardrailLatencyMs: 250,\n  ownerAligned: true,\n};\n\nevaluateScenario(scenario);`,
    sampleOutput: `CHECK PASS  • Target attainment: 96.2% (above 94.0% baseline)\nCHECK PASS  • Guardrail latency: 184 ms (< 250 ms limit)\nCHECK PASS  • Stakeholder ownership confirmed\nStatus: Ready for module wrap-up`,
  };
}

export function buildInteractiveTextLessonData(
  moduleTitle: string,
  category: string
): InteractiveTextLessonData {
  const isTechOrData = category === 'Data & AI' || category === 'Tech';
  return {
    eyebrow: isTechOrData ? 'TROUBLESHOOTING' : 'SCENARIO WORKFLOW',
    coachLineOrder: isTechOrData
      ? 'Question 1 of 2. Sequence the triage flow. Sarah says orders stopped flowing during peak traffic. Drag the action cards or use the arrows to put all five steps in operational order.'
      : 'Question 1 of 2. Sequence the executive response. Stakeholders flagged a sudden drop in launch readiness. Drag the cards or use the arrows to order all five actions.',
    coachLineMatch: isTechOrData
      ? 'Question 2 of 2. Read the signal graph. The telemetry panel tracks the last 14 days of heartbeat pings. Select a pattern on the left, then select its matching diagnosis on the right.'
      : 'Question 2 of 2. Read the KPI pulse graph. Compare four recurring metric trajectories over the last 2 weeks. Select a pattern on the left, then match it to its meaning.',
    scenario: isTechOrData
      ? {
          speaker: 'SARAH · OPERATIONS PARTNER',
          role: 'Peak Hour Escalation',
          quote:
            '"It is peak traffic hour and live updates have completely stopped coming through! Your platform appears frozen!"',
        }
      : {
          speaker: 'MARIA · REGIONAL DIRECTOR',
          role: 'Quarterly Review',
          quote:
            '"Adoption stalled right after our rollout milestone and teams are asking which priority comes first today!"',
        },
    orderStep: {
      title: isTechOrData ? 'Fly the plane' : 'Stabilize the rollout',
      prompt: isTechOrData
        ? `Sarah thinks the system crashed during "${moduleTitle}". Put the five actions in the order you work through them on her contact.`
        : `Your director escalated a blocker inside "${moduleTitle}". Put the five response steps in the exact order you execute them.`,
      initialCards: isTechOrData
        ? [
            {
              id: 'fix',
              title: 'Implement the correct fix',
              description:
                'Correct the root issue, or trigger the formal escalation route if it cannot be restored live.',
            },
            {
              id: 'pieces',
              title: 'Identify the moving pieces',
              description:
                'Check hardware, network health, and software versions, and classify the symptom.',
            },
            {
              id: 'continuity',
              title: 'Ensure ongoing continuity',
              description:
                'Explain how to avoid recurrence, and move operations to the fallback route if needed.',
            },
            {
              id: 'record',
              title: 'Leave an actionable record',
              description:
                'Log what was tested, which runbooks you applied, and what was agreed with the partner.',
            },
            {
              id: 'funnel',
              title: 'Apply the questioning funnel',
              description:
                'Test step by step: if check A passes, move to check B, and isolate the underlying cause.',
            },
          ]
        : [
            {
              id: 'fix',
              title: 'Execute the targeted correction',
              description:
                'Ship the prioritized adjustment or escalate executive trade-offs immediately.',
            },
            {
              id: 'pieces',
              title: 'Map the affected stakeholders',
              description:
                'Confirm owners, active constraints, and baseline metrics before intervening.',
            },
            {
              id: 'continuity',
              title: 'Safeguard team continuity',
              description:
                'Establish interim guardrails so customer workflows remain uninterrupted.',
            },
            {
              id: 'record',
              title: 'Publish an actionable memo',
              description:
                'Document assumptions tested, decisions agreed, and follow-up review dates.',
            },
            {
              id: 'funnel',
              title: 'Narrow the root cause',
              description:
                'Validate hypotheses sequentially to separate symptoms from structural gaps.',
            },
          ],
      correctOrderIds: ['pieces', 'funnel', 'fix', 'continuity', 'record'],
      explanation:
        'Start by identifying the moving pieces, narrow down with the questioning funnel, implement the correct fix, ensure ongoing continuity, and close with an actionable record.',
    },
    matchStep: {
      title: isTechOrData ? 'Read the ping graph' : 'Read the pulse graph',
      prompt: isTechOrData
        ? 'In Telemetry › Node Health, the ping graph shows the last 2 weeks of connection status. Match each pattern to what it means.'
        : 'In Workspace › Health Tracker, the pulse graph shows the last 2 weeks of signal cadence. Match each pattern to its diagnosis.',
      graphColumnTitle: isTechOrData
        ? 'PING GRAPH · NODE › TELEMETRY'
        : 'PULSE GRAPH · WORKSPACE › HEALTH',
      meaningColumnTitle: 'WHAT IT MEANS',
      patterns: [
        {
          letter: 'A',
          title: 'Pattern A',
          subtitle: 'Last 2 weeks',
          waveform: 'steady',
          accentHex: '#38BDF8',
          meaningId: 'online',
        },
        {
          letter: 'B',
          title: 'Pattern B',
          subtitle: 'Last 2 weeks',
          waveform: 'dips',
          accentHex: '#F59E0B',
          meaningId: 'missed',
        },
        {
          letter: 'C',
          title: 'Pattern C',
          subtitle: 'Last 2 weeks',
          waveform: 'nodata',
          accentHex: '#34D399',
          meaningId: 'first-login',
        },
        {
          letter: 'D',
          title: 'Pattern D',
          subtitle: 'Last 2 weeks',
          waveform: 'intermittent',
          accentHex: '#A78BFA',
          meaningId: 'offline',
        },
      ],
      meanings: isTechOrData
        ? [
            { id: 'offline', label: 'Offline for the full 15-minute window' },
            { id: 'online', label: 'The node is online and healthy' },
            { id: 'missed', label: 'A few missed heartbeat pings' },
            {
              id: 'first-login',
              label: 'The partner is connecting this device for the first time',
            },
          ]
        : [
            { id: 'offline', label: 'No reporting signal for the full cycle' },
            { id: 'online', label: 'Steady healthy cadence across the sprint' },
            { id: 'missed', label: 'Brief intermittent dips requiring a check-in' },
            {
              id: 'first-login',
              label: 'Team onboarded to the tracker for the first time',
            },
          ],
      explanation:
        'A steady line signals healthy uptime (A), sharp brief dips indicate a few missed pings (B), no recorded data reflects first-time activation (C), and broken gaps show extended offline windows (D).',
    },
  };
}

export function formatTimeSec(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
