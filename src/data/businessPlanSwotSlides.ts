import type { BusinessPlanIntroSlide } from './businessPlanIntroSlides';

export const BUSINESS_PLAN_SWOT_SLIDESHOW_ID = 'bpd-v1-l-swot';

export const BUSINESS_PLAN_SWOT_SLIDES: BusinessPlanIntroSlide[] = [
  {
    id: 'bpd-swot-s1',
    slideNumber: 1,
    sectionLabel: 'Module 1 · Pre-Lab 1 Guide',
    layout: 'title',
    title: 'SWOT Analysis & Strategic Matrix',
    subtitle: 'Business plan Development - V1',
    accentNote: 'Audit internal capabilities and external market forces before committing capital.',
    artKey: 'comp-matrix',
    estimatedSec: 27,
    narration:
      'Welcome to SWOT Analysis and Strategic Matrix. A SWOT analysis is one of the most widely used strategic tools in business planning — yet it is often filled with vague clichés that fail to guide real decisions. In this lesson, we will separate internal from external factors, build evidence-backed Strengths, Weaknesses, Opportunities, and Threats, translate them into TOWS strategic actions, and prepare you for Practical Lab One.',
  },
  {
    id: 'bpd-swot-s2',
    slideNumber: 2,
    sectionLabel: 'Overview',
    layout: 'index',
    title: 'Content Index',
    estimatedSec: 22,
    indexItems: [
      'Class Overview',
      'Internal vs. External Factors',
      'Strengths & Weaknesses (Internal Audit)',
      'Opportunities & Threats (External Scan)',
      'From SWOT to Strategy: TOWS Matrix',
      'Common SWOT Mistakes & Fixes',
      'Key Takeaways',
      'Assignment',
    ],
    indexJumpMap: [2, 3, 4, 5, 6, 7, 8, 9],
    narration:
      'Here is our eight-part Content Index. One, Class Overview. Two, Internal versus External Factors. Three, Strengths and Weaknesses. Four, Opportunities and Threats. Five, converting SWOT to action via the TOWS Matrix. Six, Common SWOT Mistakes and Fixes. Seven, Key Takeaways. And eight, your Practical Lab One Assignment.',
  },
  {
    id: 'bpd-swot-s3',
    slideNumber: 3,
    sectionLabel: 'Section 1',
    layout: 'split-bullets',
    title: 'Class Overview',
    subtitle: 'SWOT Analysis Essentials',
    artKey: 'vp-hero',
    estimatedSec: 28,
    bulletItems: [
      {
        label: 'Separate Control vs. Context',
        detail: 'Keep internal factors you control strictly distinct from external market forces.',
      },
      {
        label: 'Back Items With Proof',
        detail: 'Tie every quadrant point to capabilities, metrics, trends, or competitor moves.',
      },
      {
        label: 'Turn Lists Into Choices',
        detail: 'Synthesize your four quadrants into a concrete strategic action summary.',
      },
    ],
    narration:
      'Here is our Class Overview. First, learn to separate internal factors inside your control from external forces happening in the market. Second, back every bullet with specific proof rather than generic praise. Third, transform your four-quadrant list into clear strategic decisions using a concise summary and the TOWS matrix.',
  },
  {
    id: 'bpd-swot-s4',
    slideNumber: 4,
    sectionLabel: 'Section 2',
    layout: 'matrix',
    title: 'Internal vs. External Factors',
    subtitle: 'Every valid SWOT item belongs to exactly one quadrant.',
    estimatedSec: 32,
    matrixCells: [
      {
        title: 'S · Strengths (Internal + Helpful)',
        audience: 'Inside your control',
        focus: 'Assets, proprietary tech, unit economics, team skills, brand trust, or supplier exclusives.',
      },
      {
        title: 'W · Weaknesses (Internal + Harmful)',
        audience: 'Inside your control',
        focus: 'Skill gaps, thin cash runway, manual operations, narrow awareness, or high churn.',
      },
      {
        title: 'O · Opportunities (External + Helpful)',
        audience: 'Market environment',
        focus: 'Growing demand, regulatory incentives, underserved niches, tech shifts, or weak rivals.',
      },
      {
        title: 'T · Threats (External + Harmful)',
        audience: 'Market environment',
        focus: 'New entrants, price wars, input inflation, stricter laws, or changing buyer habits.',
      },
    ],
    accentNote: 'Fast test: Can your team directly change this item next quarter? Yes = Internal (S/W). No = External (O/T).',
    narration:
      'Use one fast test to classify every factor cleanly. Ask: can our team directly change this next quarter? If yes, it is internal — either a Strength if it helps you win, or a Weakness if it slows you down. If no, it belongs to the outside market — either an Opportunity you can ride, or a Threat you must defend against.',
  },
  {
    id: 'bpd-swot-s5',
    slideNumber: 5,
    sectionLabel: 'Section 3',
    layout: 'concept',
    title: 'Strengths & Weaknesses (Internal Audit)',
    subtitle: 'Honesty in the Weakness column builds far more investor trust than perfection.',
    artKey: 'execution',
    estimatedSec: 34,
    bulletItems: [
      {
        label: 'Benchmark Against Alternatives',
        detail: 'A strength only counts if it outperforms what competitors or spreadsheets deliver.',
      },
      {
        label: 'Quantify Wherever Possible',
        detail: 'Cite onboarding speed, gross margin %, patents, years of domain experience, or cost gaps.',
      },
      {
        label: 'Pair Weaknesses With Awareness',
        detail: 'Never hide constraints like limited sales capacity — flag them so you can mitigate them.',
      },
    ],
    dataTable: {
      title: 'Example Internal Audit (FreshLoop Café SaaS)',
      columns: ['Quadrant', 'Evidence-Backed Factor', 'Impact'],
      rows: [
        ['Strength', 'Founder ran 6 cafés; 4 pilot letters signed', 'High'],
        ['Strength', 'Direct POS sync cuts setup under 20 mins', 'High'],
        ['Weakness', 'Single-engineer team limits uptime SLA', 'High'],
        ['Weakness', 'Zero paid acquisition history or brand reach', 'Medium'],
      ],
      note: 'Aim for at least 3 concrete, non-overlapping points per quadrant.',
    },
    narration:
      'A common trap is listing every nice trait as a strength. Instead, compare yourself against real alternatives and quantify the edge. Look at the FreshLoop audit: four signed pilot letters and twenty-minute POS setup are verifiable strengths. Meanwhile, acknowledging a single-engineer bottleneck and zero paid marketing history proves self-awareness that investors respect.',
  },
  {
    id: 'bpd-swot-s6',
    slideNumber: 6,
    sectionLabel: 'Section 4',
    layout: 'concept',
    title: 'Opportunities & Threats (External Scan)',
    subtitle: 'Scan macro trends, regulation, buyers, and competitor blind spots.',
    artKey: 'tam-sam-som',
    estimatedSec: 34,
    bulletItems: [
      {
        label: 'Demand & Demographic Shifts',
        detail: 'Growing budgets, remote adoption, sustainability mandates, or aging segments.',
      },
      {
        label: 'Competitive Moves & Barriers',
        detail: 'Incumbent pricing friction, poor UX, new low-cost entrants, or switching costs.',
      },
      {
        label: 'Economic & Regulatory Forces',
        detail: 'Input inflation, interest rates, data-privacy rules, tariffs, or green tax credits.',
      },
    ],
    dataTable: {
      title: 'Example External Scan (FreshLoop Café SaaS)',
      columns: ['Quadrant', 'Observable Market Force', 'Horizon'],
      rows: [
        ['Opportunity', 'EU food-waste rules push cafés to track loss', '12–24 mo'],
        ['Opportunity', 'Wholesale dairy costs up 18%, raising ROI', 'Now'],
        ['Threat', 'Legacy POS vendors may bundle basic tracking', '12–18 mo'],
        ['Threat', 'Independent café closures rise in downturns', 'Ongoing'],
      ],
      note: 'Never confuse an internal task ("launch a blog") with a market Opportunity.',
    },
    narration:
      'External scans look strictly outside your company walls. Notice the table distinguishes real market forces: EU food-waste rules and rising dairy prices create urgent ROI opportunities right now, while legacy POS bundling and café downturn closures represent real threats. Never put an internal action item like launching an ad campaign inside Opportunities.',
  },
  {
    id: 'bpd-swot-s7',
    slideNumber: 7,
    sectionLabel: 'Section 5',
    layout: 'concept',
    title: 'From SWOT to Strategy: The TOWS Matrix',
    subtitle: 'A SWOT table only informs — TOWS turns insights into concrete strategic moves.',
    artKey: 'blueprint',
    estimatedSec: 36,
    bulletItems: [
      {
        label: 'SO · Growth Moves',
        detail: 'Use your strongest advantages to capture high-urgency market opportunities.',
      },
      {
        label: 'WO · Capability Builds',
        detail: 'Close key internal weaknesses to unlock promising external growth paths.',
      },
      {
        label: 'ST · Defensive Shields',
        detail: 'Deploy strengths to neutralize or outmaneuver competitor and macro threats.',
      },
      {
        label: 'WT · Risk Avoidance',
        detail: 'Minimize exposure where internal gaps collide directly with severe threats.',
      },
    ],
    dataTable: {
      title: 'TOWS Strategic Action Summary (Example)',
      columns: ['Pairing', 'Strategic Action', 'Owner / Priority'],
      rows: [
        ['S + O', 'Pitch 20-min waste ROI audit to dairy-heavy cafés', 'Founder · P1'],
        ['W + O', 'Partner with café accountants to overcome zero brand', 'Growth · P1'],
        ['S + T', 'Lock annual plans & multi-supplier links before POS rivals', 'Product · P2'],
        ['W + T', 'Add automated cloud backups to reduce solo-dev outage risk', 'Tech · P2'],
      ],
      note: 'Include 1–2 sentences from TOWS inside the Strategic Summary of Lab 1.',
    },
    narration:
      'Listing four boxes is only half the job. The TOWS matrix pairs internal factors against external forces to generate actionable moves. Pair Strengths with Opportunities for growth pushes, Weaknesses with Opportunities for capability partnerships, Strengths with Threats for defense, and Weaknesses with Threats to reduce critical exposure. Summarize those priorities in your lab strategic summary.',
  },
  {
    id: 'bpd-swot-s8',
    slideNumber: 8,
    sectionLabel: 'Section 6',
    layout: 'template',
    title: 'Common SWOT Mistakes & Fixes',
    subtitle: 'Spot and upgrade weak bullet points before you submit Lab 1.',
    estimatedSec: 28,
    templateRows: [
      {
        section: 'Mistake: Generic praise',
        purpose: 'Replace "Good quality" with verifiable metrics (e.g., "99.4% on-time delivery")',
        length: 'Fix S',
      },
      {
        section: 'Mistake: Action as Opportunity',
        purpose: 'Replace "Hire sales rep" with real external trend ("Mid-market demand up 14% YoY")',
        length: 'Fix O',
      },
      {
        section: 'Mistake: Empty Weakness box',
        purpose: 'Replace "We work too hard" with real risk ("Single supplier holds 80% COGS")',
        length: 'Fix W',
      },
      {
        section: 'Mistake: Missing Competitors',
        purpose: 'Name concrete rivals, substitutes, or switching costs inside Threats',
        length: 'Fix T',
      },
      {
        section: 'Mistake: Stopping at lists',
        purpose: 'Close with a 3–5 sentence strategic summary tying quadrants to action',
        length: 'Fix All',
      },
    ],
    narration:
      'Before submitting any SWOT analysis, check for these five classic errors. Replace generic praise with numbers, stop disguising internal tasks as opportunities, admit genuine operational weaknesses, name concrete threats, and always conclude with a decisive strategic summary connecting your quadrants.',
  },
  {
    id: 'bpd-swot-s9',
    slideNumber: 9,
    sectionLabel: 'Section 7',
    layout: 'takeaways',
    title: 'Key Takeaways',
    subtitle: 'Checklist for an evaluation-ready SWOT submission.',
    estimatedSec: 22,
    bulletItems: [
      {
        label: 'Control Test First',
        detail: 'S/W are internal and controllable; O/T are external market forces.',
      },
      {
        label: 'Depth Beats Volume',
        detail: '3–5 specific, evidence-backed items per quadrant outscore vague wish lists.',
      },
      {
        label: 'Always Synthesize With TOWS',
        detail: 'Explain how you will use strengths to seize opportunities and guard against threats.',
      },
    ],
    narration:
      'Key takeaways: run the control test on every bullet, aim for three to five specific and evidence-backed entries per quadrant, and finish with a sharp strategic summary explaining your highest-priority moves.',
  },
  {
    id: 'bpd-swot-s10',
    slideNumber: 10,
    sectionLabel: 'Section 8',
    layout: 'assignment',
    title: 'Assignment',
    subtitle: 'Complete Practical Lab 1: SWOT Analysis',
    artKey: 'assignment',
    estimatedSec: 22,
    assignmentPrompt:
      'Advance to Practical Lab 1: SWOT Analysis right after this lesson. Build a balanced SWOT matrix tied directly to your saved Business Project Charter and submit it for rubric validation and evaluation.',
    checklist: [
      'Provide 3+ concrete Strengths and 3+ honest Weaknesses.',
      'Provide 3+ external Opportunities and 3+ realistic Threats.',
      'Write a focused Strategic Summary translating quadrants into priorities.',
      'Submit directly in the lab (copy/paste blocked) and review your rubric score.',
    ],
    narration:
      'Now open Practical Lab One: SWOT Analysis. Using the Business Project Charter you saved in Step Zero, author at least three specific entries for every quadrant, add your strategic summary, and submit your work for rubric validation and evaluation. See you in the TAM, SAM, and SOM lesson next!',
  },
];
