import type { DataTableSpec } from '../utils/lessonData';

export type SlideLayout =
  | 'title'
  | 'index'
  | 'concept'
  | 'pillars'
  | 'matrix'
  | 'components'
  | 'template'
  | 'takeaways'
  | 'assignment'
  | 'split-bullets';

export interface IntroSlideItem {
  label: string;
  detail: string;
  tag?: string;
}

export interface IntroSlideMatrixCell {
  title: string;
  audience: string;
  focus: string;
}

export interface IntroSlideTemplateRow {
  section: string;
  purpose: string;
  length: string;
}

export interface BusinessPlanIntroSlide {
  id: string;
  slideNumber: number;
  sectionLabel: string;
  layout: SlideLayout;
  title: string;
  subtitle?: string;
  accentNote?: string;
  artKey?: string;
  estimatedSec: number;
  narration: string;
  indexItems?: string[];
  indexJumpMap?: number[];
  bulletItems?: IntroSlideItem[];
  matrixCells?: IntroSlideMatrixCell[];
  templateRows?: IntroSlideTemplateRow[];
  assignmentPrompt?: string;
  checklist?: string[];
  dataTable?: DataTableSpec;
}

export const BUSINESS_PLAN_INTRO_SLIDESHOW_ID = 'bpd-v1-l1';

export const BUSINESS_PLAN_INTRO_SLIDES: BusinessPlanIntroSlide[] = [
  {
    id: 'bpd-intro-s1',
    slideNumber: 1,
    sectionLabel: 'Module 1 · Lesson 1',
    layout: 'title',
    title: 'Introduction to Business Plans',
    subtitle: 'Business plan Development - V1',
    accentNote: 'Foundations of Strategic Planning, Feasibility & Execution',
    estimatedSec: 26,
    narration:
      'Welcome to Introduction to Business Plans, the opening lesson of Business Plan Development, Version One. Whether you are launching a new venture, pitching investors, or aligning an internal team, a clear business plan transforms an ambitious idea into an executable strategy. In this lesson, we will cover what a business plan really is, why it matters, its core building blocks, a practical template you can reuse, key takeaways, and a focused first assignment.',
  },
  {
    id: 'bpd-intro-s2',
    slideNumber: 2,
    sectionLabel: 'Overview',
    layout: 'index',
    title: 'Content Index',
    estimatedSec: 24,
    indexItems: [
      'What is a Business Plan?',
      'The Purpose and Importance of Business Plans',
      'Key Components of a Business Plan',
      'Introduction to Business Plan Template',
      'Key Takeaways',
      'Assignment',
    ],
    narration:
      'Here is our roadmap for this session. We will move through six focused parts. First, what is a business plan? Second, the purpose and importance of business plans. Third, the key components every strong plan contains. Fourth, an introduction to a reusable business plan template. Fifth, our key takeaways. And sixth, a practical assignment to put these foundations into action right away.',
  },
  {
    id: 'bpd-intro-s3',
    slideNumber: 3,
    sectionLabel: 'Section 1',
    layout: 'concept',
    title: 'What is a Business Plan?',
    subtitle:
      'A structured, living document that translates a business vision into concrete market, operational, and financial decisions.',
    estimatedSec: 36,
    bulletItems: [
      {
        label: 'Strategic Blueprint',
        detail:
          'Defines the problem you solve, who you serve, how you differentiate, and how revenue flows.',
      },
      {
        label: 'Living Document',
        detail:
          'Evolves as you test assumptions with real customers, pricing feedback, and market shifts.',
      },
      {
        label: 'Shared Language',
        detail:
          'Communicates your model clearly across founders, employees, lenders, investors, and partners.',
      },
      {
        label: 'Decision Filter',
        detail:
          'Provides objective criteria for prioritizing budget, hiring, partnerships, and growth milestones.',
      },
    ],
    accentNote: 'Think of it like an architectural blueprint — you validate the structure before pouring concrete.',
    narration:
      'Let us begin with section one: What is a business plan? At its core, a business plan is a structured, living document that turns a vision into concrete market, operational, and financial choices. Rather than a rigid essay written once and forgotten in a drawer, a modern business plan acts like an architectural blueprint. It helps you test how the pieces fit together before committing serious time and capital. It gives founders, employees, lenders, and investors a shared language, and it acts as a practical filter whenever you decide where to spend money or focus next.',
  },
  {
    id: 'bpd-intro-s4',
    slideNumber: 4,
    sectionLabel: 'Section 2 · Part A',
    layout: 'pillars',
    title: 'The Purpose and Importance of Business Plans',
    subtitle: 'Internal benefits: turning intuition into disciplined execution.',
    estimatedSec: 34,
    bulletItems: [
      {
        tag: '01',
        label: 'Clarify Direction',
        detail: 'Forces precise answers on target customers, value proposition, and competitive edge.',
      },
      {
        tag: '02',
        label: 'Test Feasibility Early',
        detail: 'Exposes weak unit economics, hidden costs, or regulatory bottlenecks before launch.',
      },
      {
        tag: '03',
        label: 'Align the Team',
        detail: 'Connects product, marketing, operations, and finance around measurable quarterly goals.',
      },
    ],
    narration:
      'Now let us examine section two: the purpose and importance of business plans. Internally, writing a plan forces clarity. First, it sharpens your direction by requiring clear answers about who your customer is and why they will choose you over existing alternatives. Second, it tests feasibility early — uncovering weak unit economics, hidden operating costs, or bottlenecks while fixing them is still inexpensive. Third, it aligns your entire team so product, marketing, operations, and finance pull toward the same measurable milestones.',
  },
  {
    id: 'bpd-intro-s5',
    slideNumber: 5,
    sectionLabel: 'Section 2 · Part B',
    layout: 'matrix',
    title: 'Who Reads Your Business Plan — And Why',
    subtitle: 'Tailor emphasis to match the decisions each stakeholder must make.',
    estimatedSec: 36,
    matrixCells: [
      {
        title: 'Founders & Leadership',
        audience: 'Internal',
        focus: 'Priorities, resource allocation, hiring sequence, and quarterly milestones.',
      },
      {
        title: 'Equity Investors',
        audience: 'External',
        focus: 'Market size, scalable moat, traction proof, team strength, and return potential.',
      },
      {
        title: 'Banks & Lenders',
        audience: 'External',
        focus: 'Predictable cash flow, collateral, repayment coverage, and downside risk.',
      },
      {
        title: 'Strategic Partners',
        audience: 'Ecosystem',
        focus: 'Operational reliability, distribution fit, compliance, and mutual upside.',
      },
    ],
    narration:
      'A business plan also serves different audiences, and each reader looks for something distinct. Founders and leadership rely on it to sequence hiring, allocate budgets, and track quarterly milestones. Equity investors study market size, defensibility, traction, and long-term return potential. Banks and lenders look closely at predictable cash flow, repayment capacity, and downside protection. Strategic partners focus on operational reliability, compliance, and mutual value. Knowing your reader lets you highlight the evidence that matters most to their decision.',
  },
  {
    id: 'bpd-intro-s6',
    slideNumber: 6,
    sectionLabel: 'Section 3 · Part A',
    layout: 'components',
    title: 'Key Components: Strategy & Market Core',
    subtitle: 'The first four sections explain what you are building and why customers care.',
    estimatedSec: 36,
    bulletItems: [
      {
        tag: '1',
        label: 'Executive Summary',
        detail: 'A crisp 1–2 page snapshot of the opportunity, model, traction, and funding ask.',
      },
      {
        tag: '2',
        label: 'Company Description',
        detail: 'Mission, legal structure, core problem solved, and long-term strategic vision.',
      },
      {
        tag: '3',
        label: 'Market & Competitor Analysis',
        detail: 'Target segments, market sizing (TAM, SAM, SOM), trends, and competitive positioning.',
      },
      {
        tag: '4',
        label: 'Products & Value Proposition',
        detail: 'Core offerings, pricing logic, customer benefits, and defensible differentiation.',
      },
    ],
    narration:
      'Moving into section three, let us walk through the key components of a complete business plan. We can group them into two halves. The first half establishes your strategy and market logic. It opens with the Executive Summary — a crisp one-to-two-page overview written last, yet read first. Next comes the Company Description explaining your mission and structure. Then comes Market and Competitor Analysis, grounding your assumptions with real segment sizes and alternatives. Finally, Products and Value Proposition clarifies what you deliver, how you price it, and why customers prefer it.',
  },
  {
    id: 'bpd-intro-s7',
    slideNumber: 7,
    sectionLabel: 'Section 3 · Part B',
    layout: 'components',
    title: 'Key Components: Execution, Finance & Risk',
    subtitle: 'The final four sections prove you can deliver profitably and resiliently.',
    estimatedSec: 37,
    bulletItems: [
      {
        tag: '5',
        label: 'Marketing & Sales Strategy',
        detail: 'Acquisition channels, conversion funnel, retention loops, and customer acquisition cost.',
      },
      {
        tag: '6',
        label: 'Operations & Team',
        detail: 'Delivery workflows, technology stack, suppliers, key roles, and governance.',
      },
      {
        tag: '7',
        label: 'Financial Projections',
        detail: '3-year income statement, cash flow forecast, break-even analysis, and runway.',
      },
      {
        tag: '8',
        label: 'Risk & Sustainability Plan',
        detail: 'Key operational or market risks, mitigation steps, ethics, and ESG practices.',
      },
    ],
    narration:
      'The second half proves you can actually execute and sustain the business. Marketing and Sales Strategy explains how customers discover, buy, and stay with you. Operations and Team outlines your delivery workflows, suppliers, technology, and leadership capabilities. Financial Projections translate your entire strategy into numbers — revenue assumptions, margins, cash flow, break-even timing, and funding needs. Finally, your Risk and Sustainability Plan shows you have anticipated major threats, ethical responsibilities, and practical mitigation actions.',
  },
  {
    id: 'bpd-intro-s8',
    slideNumber: 8,
    sectionLabel: 'Section 4',
    layout: 'template',
    title: 'Introduction to Business Plan Template',
    subtitle: 'A modular structure you will fill out progressively across this course.',
    estimatedSec: 35,
    templateRows: [
      { section: '1. Executive Summary', purpose: 'High-level snapshot & ask', length: '1–2 pages' },
      { section: '2. Company & Mission', purpose: 'Legal identity & vision', length: '1 page' },
      { section: '3. Market Analysis', purpose: 'Customers, sizing & rivals', length: '2–3 pages' },
      { section: '4. Value Proposition', purpose: 'Offer, pricing & edge', length: '1–2 pages' },
      { section: '5. Go-to-Market Strategy', purpose: 'Acquisition & retention', length: '2 pages' },
      { section: '6. Operations & Team', purpose: 'Delivery, tools & roles', length: '1–2 pages' },
      { section: '7. Financial Plan', purpose: 'P&L, cash flow & break-even', length: '2–4 pages' },
      { section: '8. Risk & Ethics', purpose: 'Mitigation & sustainability', length: '1 page' },
    ],
    narration:
      'In section four, we introduce our reusable Business Plan Template. Rather than starting from a blank page every time, this modular eight-part framework guides you directly from summary through execution, financials, and risk. Notice the recommended length beside each section: aim for concise, evidence-backed writing rather than filler. An investor can read a tight twelve-to-sixteen-page plan in one sitting, whereas a bloated sixty-page document hides your strongest insights. Throughout the remaining lessons of this course, you will build each row step by step.',
  },
  {
    id: 'bpd-intro-s9',
    slideNumber: 9,
    sectionLabel: 'Section 5',
    layout: 'takeaways',
    title: 'Key Takeaways',
    subtitle: 'Five principles to carry forward into your planning work and Quiz 1.',
    estimatedSec: 32,
    bulletItems: [
      {
        tag: '01',
        label: 'A plan is a living tool, not paperwork',
        detail: 'Review and update assumptions as market evidence arrives.',
      },
      {
        tag: '02',
        label: 'Clarity beats length every time',
        detail: 'Specific numbers and verified customer insight outperform dense prose.',
      },
      {
        tag: '03',
        label: 'Tailor emphasis to your reader',
        detail: 'Align narrative and proof points with investors, lenders, or internal teams.',
      },
      {
        tag: '04',
        label: 'Story and numbers must agree',
        detail: 'Every marketing, pricing, or hiring claim should flow directly into your financial model.',
      },
      {
        tag: '05',
        label: 'Build modularly using a template',
        detail: 'Drafting section by section prevents overwhelm and ensures zero blind spots.',
      },
    ],
    narration:
      'Let us recap section five: our key takeaways. First, treat your business plan as a living decision tool, not static paperwork. Second, clarity always beats length — specific numbers and real customer insight carry far more weight than long prose. Third, tailor the emphasis to match the stakeholder reading it. Fourth, ensure your story and your numbers agree, so every strategy flows consistently into your financial projections. And fifth, build modularly using a proven template so nothing critical gets overlooked.',
  },
  {
    id: 'bpd-intro-s10',
    slideNumber: 10,
    sectionLabel: 'Section 6',
    layout: 'assignment',
    title: 'Assignment',
    subtitle: 'Draft Your 1-Page Lean Business Plan Snapshot',
    assignmentPrompt:
      'Choose one real business idea — either your own venture or a local business you know well — and draft a concise one-page snapshot before moving on to Quiz 1.',
    estimatedSec: 36,
    checklist: [
      'Venture Name & Core Problem: State the exact pain point in 1–2 sentences.',
      'Target Customer Segment: Describe who feels the problem most urgently.',
      'Value Proposition: Explain why your solution is better or simpler than alternatives.',
      'Revenue Model: Identify how the business earns money and rough initial pricing.',
      'Top 2 Risks & Mitigations: Name the biggest uncertainties and how you will test them.',
      'Next 30-Day Milestone: Define one measurable action to validate demand.',
    ],
    narration:
      'We conclude with section six: your assignment. Pick one real business idea — your own venture or a local business you understand well — and draft a concise one-page snapshot before taking Quiz One. Cover six essentials: the core problem in one or two sentences, your target customer segment, your distinct value proposition, how the business generates revenue, your top two risks with practical mitigation steps, and one concrete thirty-day validation milestone. Save your draft in your personal notes below the lesson so you can refine it throughout the course. Thank you for watching, and see you in Quiz One.',
  },
];

export const BUSINESS_PLAN_INTRO_TOTAL_EST_SEC = BUSINESS_PLAN_INTRO_SLIDES.reduce(
  (sum, slide) => sum + slide.estimatedSec,
  0
);
