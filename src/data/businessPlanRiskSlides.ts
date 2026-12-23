import type { BusinessPlanIntroSlide } from './businessPlanIntroSlides';

export const BUSINESS_PLAN_RISK_SLIDESHOW_ID = 'bpd-v1-l7';

export const BUSINESS_PLAN_RISK_SLIDES: BusinessPlanIntroSlide[] = [
  {
    id: 'bpd-risk-s1',
    slideNumber: 1,
    sectionLabel: 'Module 1 · Lesson 7',
    layout: 'title',
    title: 'Risk Assessment and Mitigation Strategies',
    subtitle: 'Business plan Development - V1',
    accentNote: 'Spot vulnerabilities early, score exposure objectively, and protect your business plan.',
    artKey: 'execution',
    estimatedSec: 28,
    narration:
      'Welcome to Risk Assessment and Mitigation Strategies. Every business plan carries uncertainty — addressing risks honestly makes your plan dramatically more credible to investors, lenders, and your own team. Following our Content Index, we will cover the Class Overview, identifying potential business risks, evaluating and prioritizing risks, developing mitigation strategies, key takeaways, and your practical assignment.',
  },
  {
    id: 'bpd-risk-s2',
    slideNumber: 2,
    sectionLabel: 'Overview',
    layout: 'index',
    title: 'Content Index',
    estimatedSec: 24,
    indexItems: [
      'Class Overview',
      'Identifying Potential Business Risks',
      'Evaluating and Prioritizing Risks',
      'Developing Mitigation Strategies',
      'Key Takeaways',
      'Assignment',
    ],
    indexJumpMap: [2, 3, 4, 6, 8, 9],
    narration:
      'Here is our six-part Content Index. One, Class Overview. Two, Identifying Potential Business Risks. Three, Evaluating and Prioritizing Risks. Four, Developing Mitigation Strategies. Five, Key Takeaways. And six, Assignment. Let us get started.',
  },
  {
    id: 'bpd-risk-s3',
    slideNumber: 3,
    sectionLabel: 'Section 1',
    layout: 'split-bullets',
    title: 'Class Overview',
    subtitle: 'Risk Assessment & Mitigation',
    artKey: 'comp-matrix',
    estimatedSec: 31,
    bulletItems: [
      {
        tag: 'SCAN',
        label: 'Identify Blind Spots Early',
        detail: 'Surface market, financial, operational, legal, and cyber risks systematically.',
      },
      {
        tag: 'SCORE',
        label: 'Prioritize by Data',
        detail: 'Multiply likelihood by impact (1–5) and estimate expected monetary loss objectively.',
      },
      {
        tag: 'ACT',
        label: 'Build Cost-Effective Controls',
        detail: 'Assign owners, mitigation budgets, and early-warning triggers for every top risk.',
      },
    ],
    narration:
      'In our Class Overview, risk management boils down to three disciplined habits. First, scan systematically across every department to uncover blind spots early. Second, score risks using numbers — multiplying likelihood by impact and estimating expected financial loss. Third, build cost-effective controls with clear owners and early-warning triggers so surprises never sink your execution.',
  },
  {
    id: 'bpd-risk-s4',
    slideNumber: 4,
    sectionLabel: 'Section 2',
    layout: 'matrix',
    title: 'Identifying Potential Business Risks',
    subtitle: 'Audit all four core risk categories so your business plan leaves no major exposure hidden.',
    estimatedSec: 35,
    matrixCells: [
      {
        title: 'Market & Competitive',
        audience: 'Demand',
        focus: 'Slower adoption, aggressive price wars, substitute tech, or shifting customer budgets.',
      },
      {
        title: 'Financial & Liquidity',
        audience: 'Cash',
        focus: 'Cash shortfalls, late customer payments, rising interest rates, or currency swings.',
      },
      {
        title: 'Operational & Supply',
        audience: 'Delivery',
        focus: 'Single-vendor outages, staffing turnover, quality defects, or cloud downtime.',
      },
      {
        title: 'Legal, Regulatory & Cyber',
        audience: 'Compliance',
        focus: 'Licensing delays, data breaches, IP disputes, tax audits, or privacy fines.',
      },
    ],
    narration:
      'Section two covers Identifying Potential Business Risks across four core buckets. Market risks include weaker demand, price wars, or disruptive substitutes. Financial risks capture cash flow squeezes, late client payments, or rising borrowing costs. Operational risks involve supplier outages, key-person turnover, or downtime. And legal and cyber risks encompass regulatory fines, licensing delays, and data breaches.',
  },
  {
    id: 'bpd-risk-s5',
    slideNumber: 5,
    sectionLabel: 'Section 3 · Part A',
    layout: 'concept',
    title: 'Evaluating and Prioritizing Risks',
    subtitle: 'Use a 5×5 scoring grid (Likelihood × Impact) so your team fixes critical threats first.',
    artKey: 'comp-matrix',
    estimatedSec: 38,
    bulletItems: [
      {
        label: 'Likelihood (1–5)',
        detail: 'How probable is the risk within the next 12 months based on history and data?',
      },
      {
        label: 'Impact (1–5)',
        detail: 'How severely would it damage revenue, cash runway, safety, or reputation?',
      },
      {
        label: 'Priority Score (1–25)',
        detail: 'Score = Likelihood × Impact. Items at 15–25 demand immediate executive action.',
      },
      {
        label: 'Expected Loss (€)',
        detail: 'Annual Probability % × Potential Financial Loss quantifies exact dollar exposure.',
      },
    ],
    dataTable: {
      title: 'Sample Risk Priority Matrix (1–25 Scale)',
      columns: ['Risk Event', 'Likelihood', 'Impact', 'Score'],
      rows: [
        ['Supplier Outage', '4 / 5', '5 / 5', '20 (Critical)'],
        ['Price War / Churn', '3 / 5', '4 / 5', '12 (High)'],
        ['FX Rate Swing', '2 / 5', '3 / 5', '6 (Medium)'],
      ],
      note: 'Score = Likelihood × Impact. Focus mitigation spend on highest-scoring threats first.',
    },
    accentNote: 'Rule of thumb: Never spend €20,000 preventing a risk whose expected loss is €2,000.',
    narration:
      'Section three focuses on Evaluating and Prioritizing Risks. Not every threat deserves the same attention. Score each risk on a one-to-five scale for both likelihood and impact, then multiply them together. In the priority matrix beside the graphic, a supplier outage scores four times five equals twenty — critical priority requiring immediate backup planning. A price war scores twelve, while a minor currency swing scores six. Pair qualitative scores with expected monetary loss so your budget protects real value.',
  },
  {
    id: 'bpd-risk-s6',
    slideNumber: 6,
    sectionLabel: 'Section 3 · Part B',
    layout: 'pillars',
    title: 'Four Classic Risk Response Options',
    subtitle: 'Choose the right strategic response based on severity, probability, and control cost.',
    estimatedSec: 32,
    bulletItems: [
      {
        tag: 'AVOID',
        label: 'Exit or Redesign',
        detail: 'Walk away from extreme, unrewarded threats by changing scope, market, or contract terms.',
      },
      {
        tag: 'REDUCE',
        label: 'Mitigate & Control',
        detail: 'Lower odds or damage with backup vendors, QA checks, training, and security controls.',
      },
      {
        tag: 'TRANSFER / ACCEPT',
        label: 'Insure or Monitor',
        detail: 'Shift rare severe losses via insurance/SLAs, or consciously accept low-impact risks.',
      },
    ],
    narration:
      'Once risks are ranked, pick one of four classic responses. Avoid a threat entirely when the downside dwarfs the upside. Reduce or mitigate probability and impact through backup vendors, quality checks, or security controls. Transfer catastrophic low-frequency risks through insurance, warranties, or vendor service-level agreements. Or accept minor risks knowingly while monitoring them on a simple watchlist.',
  },
  {
    id: 'bpd-risk-s7',
    slideNumber: 7,
    sectionLabel: 'Section 4 · Part A',
    layout: 'concept',
    title: 'Developing Mitigation Strategies',
    subtitle: 'Compare the cost of each control directly against the expected financial loss it avoids.',
    artKey: 'blueprint',
    estimatedSec: 38,
    bulletItems: [
      {
        label: 'Preventive Controls',
        detail: 'Stop incidents before they occur — audits, diversification, and automated alerts.',
      },
      {
        label: 'Contingency Plans',
        detail: 'Pre-scripted playbook if a risk hits: failover server, credit line, or crisis comms.',
      },
      {
        label: 'Single Named Owner',
        detail: 'Every mitigation action must have one accountable owner and completion deadline.',
      },
      {
        label: 'Early-Warning KPIs',
        detail: 'Monitor leading triggers (e.g., cash runway < 6 mo, vendor SLA < 97%) weekly.',
      },
    ],
    dataTable: {
      title: 'Mitigation Cost-Benefit Example (Annual)',
      columns: ['Option', 'Calculation', 'Annual Impact'],
      rows: [
        ['Unmitigated Exposure', '20% × €50,000 loss', '−€10,000 expected'],
        ['Backup Vendor Retainer', 'Fixed retainer contract', '−€3,500 cost'],
        ['Net Value Protected', 'Exposure − Retainer', '+€6,500 saved'],
      ],
      note: 'Invest in controls whose avoided loss exceeds the annual cost of mitigation.',
    },
    accentNote: 'Strong contingency plans reassure banks and investors even under conservative stress tests.',
    narration:
      'Section four guides Developing Mitigation Strategies. Effective plans combine preventive controls that lower odds with contingency playbooks ready to execute on day one. Look at the cost-benefit example beside the illustration: an unmitigated supplier risk with a twenty percent chance of costing fifty thousand euros carries an expected annual loss of ten thousand euros. Paying three thousand five hundred euros for a backup vendor retainer yields a net positive protection value of six thousand five hundred euros per year.',
  },
  {
    id: 'bpd-risk-s8',
    slideNumber: 8,
    sectionLabel: 'Section 4 · Part B',
    layout: 'template',
    title: 'Risk Register Template for Your Business Plan',
    subtitle: 'Keep one scannable 6-column table updated quarterly inside your plan appendix.',
    estimatedSec: 33,
    templateRows: [
      {
        section: 'Risk ID & Description',
        purpose: 'Clear event summary + root cause (e.g., single supplier)',
        length: '1 sentence',
      },
      {
        section: 'Category & Owner',
        purpose: 'Market, Financial, Ops, or Legal + accountable leader',
        length: '1 name',
      },
      {
        section: 'Likelihood × Impact',
        purpose: 'Score each 1–5 to compute priority (1–25 scale)',
        length: 'Numeric rank',
      },
      {
        section: 'Expected Loss (€)',
        purpose: 'Annual probability % × estimated financial damage',
        length: '€ exposure',
      },
      {
        section: 'Mitigation Action',
        purpose: 'Preventive step + contingency trigger & response',
        length: 'Budgeted cost',
      },
      {
        section: 'Residual Score & Status',
        purpose: 'Updated risk score after controls; reviewed quarterly',
        length: 'Green / Amber / Red',
      },
    ],
    narration:
      'To keep risk management practical inside your business plan, use this six-row Risk Register template. Capture the clear risk statement, category and single accountable owner, numerical Likelihood times Impact score, estimated expected monetary loss, concrete mitigation action with budget, and updated residual score reviewed every quarter.',
  },
  {
    id: 'bpd-risk-s9',
    slideNumber: 9,
    sectionLabel: 'Section 5',
    layout: 'takeaways',
    title: 'Key Takeaways',
    subtitle: 'Five habits that turn risk planning into a competitive advantage.',
    estimatedSec: 29,
    bulletItems: [
      {
        tag: '01',
        label: 'Scan all four core risk categories',
        detail: 'Check Market, Financial, Operational, and Legal/Cyber exposures thoroughly.',
      },
      {
        tag: '02',
        label: 'Rank objectively using Likelihood × Impact',
        detail: 'Numeric 1–25 scores prevent loud opinions from distorting priorities.',
      },
      {
        tag: '03',
        label: 'Calculate expected monetary loss',
        detail: 'Probability × Potential Loss tells you how much mitigation is justified.',
      },
      {
        tag: '04',
        label: 'Match responses to ROI',
        detail: 'Choose Avoid, Reduce, Transfer, or Accept based on clear cost-benefit math.',
      },
      {
        tag: '05',
        label: 'Review your Risk Register quarterly',
        detail: 'Update early-warning KPIs and owners as your business scales.',
      },
    ],
    narration:
      'Here are five key takeaways. One, systematically scan market, financial, operational, and legal or cyber risks. Two, score threats objectively using Likelihood times Impact. Three, calculate expected monetary loss before allocating budget. Four, choose avoid, reduce, transfer, or accept based on solid return on mitigation. And five, update your Risk Register every quarter with named owners and live warning triggers.',
  },
  {
    id: 'bpd-risk-s10',
    slideNumber: 10,
    sectionLabel: 'Section 6',
    layout: 'assignment',
    title: 'Assignment',
    subtitle: 'Build Your Top-5 Business Risk Register',
    assignmentPrompt:
      'Complete these six items in your personal notes before starting Quiz 7.',
    estimatedSec: 29,
    checklist: [
      'Identify 4 Risks: Add 1 Market, 1 Financial, 1 Operational, and 1 Legal/Cyber threat.',
      'Score Each Threat: Assign Likelihood (1–5) × Impact (1–5) to rank priorities.',
      'Compute Expected Loss: Multiply annual probability % by estimated euro loss for your #1 risk.',
      'Choose a Response: Tag each risk as Avoid, Reduce, Transfer, or Accept.',
      'Assign Mitigation & Cost: Pair 1 concrete action, owner, and budget estimate.',
      'Set 1 Warning Trigger: Define the metric threshold that activates your contingency plan.',
    ],
    narration:
      'Complete your lesson with this practical assignment. List four risks — one each from Market, Financial, Operational, and Legal or Cyber — score every threat on the one-to-twenty-five grid, calculate expected annual loss for your top risk, select a clear response strategy, assign an owner and mitigation budget, and set one early-warning trigger. Once this video finishes, Quiz Seven unlocks automatically. Thanks for watching!',
  },
];
