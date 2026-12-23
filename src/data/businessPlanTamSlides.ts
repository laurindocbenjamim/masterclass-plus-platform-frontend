import type { BusinessPlanIntroSlide } from './businessPlanIntroSlides';

export const BUSINESS_PLAN_TAM_SLIDESHOW_ID = 'bpd-v1-l-tam';

export const BUSINESS_PLAN_TAM_SLIDES: BusinessPlanIntroSlide[] = [
  {
    id: 'bpd-tam-s1',
    slideNumber: 1,
    sectionLabel: 'Module 1 · Pre-Lab 2 Guide',
    layout: 'title',
    title: 'TAM, SAM & SOM Market Sizing',
    subtitle: 'Business plan Development - V1',
    accentNote: 'Build credible bottom-up revenue ceilings that survive investor scrutiny.',
    artKey: 'tam-sam-som',
    estimatedSec: 27,
    narration:
      'Welcome to TAM, SAM, and SOM Market Sizing. Earlier we introduced these three acronyms briefly inside Market Analysis — now we go deep into the exact formulas, filtering ratios, credible data sources, sanity checks, and sensitivity tables you need to complete Practical Lab Two with confidence.',
  },
  {
    id: 'bpd-tam-s2',
    slideNumber: 2,
    sectionLabel: 'Overview',
    layout: 'index',
    title: 'Content Index',
    estimatedSec: 22,
    indexItems: [
      'Class Overview',
      'What Are TAM, SAM & SOM?',
      'Top-Down vs. Bottom-Up Sizing',
      'Step-by-Step Bottom-Up Calculation',
      'Data Sources & Filtering Criteria',
      'Sanity Checks & Sensitivity Table',
      'Key Takeaways',
      'Assignment',
    ],
    indexJumpMap: [2, 3, 4, 5, 6, 7, 8, 9],
    narration:
      'Here is our eight-part Content Index. One, Class Overview. Two, What Are TAM, SAM, and SOM. Three, Top-Down versus Bottom-Up Sizing. Four, Step-by-Step Bottom-Up Calculation. Five, Data Sources and Filtering Criteria. Six, Sanity Checks and Sensitivity Table. Seven, Key Takeaways. And eight, your Practical Lab Two Assignment.',
  },
  {
    id: 'bpd-tam-s3',
    slideNumber: 3,
    sectionLabel: 'Section 1',
    layout: 'split-bullets',
    title: 'Class Overview',
    subtitle: 'Market Sizing Deep Dive',
    artKey: 'vp-hero',
    estimatedSec: 28,
    bulletItems: [
      {
        label: 'Size Every Layer Precisely',
        detail: 'Distinguish total demand (TAM), reachable segment (SAM), and realistic share (SOM).',
      },
      {
        label: 'Master Bottom-Up Math',
        detail: 'Compute annual value from countable buyers, pricing, and defensible conversion ratios.',
      },
      {
        label: 'Pressure-Test Assumptions',
        detail: 'Cite real sources and test bear, base, and bull scenarios before pitching.',
      },
    ],
    narration:
      'Here is our Class Overview. First, distinguish clearly between total demand, your reachable segment, and your realistic obtainable share. Second, master bottom-up calculations built on buyer counts and annual pricing. Third, cite verifiable data sources and run bear, base, and bull sensitivity tests.',
  },
  {
    id: 'bpd-tam-s4',
    slideNumber: 4,
    sectionLabel: 'Section 2',
    layout: 'concept',
    title: 'What Are TAM, SAM & SOM?',
    subtitle: 'Three nested concentric rings moving from total ceiling to Year 1–3 execution.',
    artKey: 'tam-sam-som',
    estimatedSec: 34,
    bulletItems: [
      {
        label: 'TAM · Total Addressable Market',
        detail: '100% annual revenue if every eligible buyer in your full scope bought your offer.',
      },
      {
        label: 'SAM · Serviceable Available Market',
        detail: 'The slice of TAM matching your region, language, channel, and product specs.',
      },
      {
        label: 'SOM · Serviceable Obtainable Market',
        detail: 'The realistic fraction of SAM you can win in Years 1–3 given rivals and budget.',
      },
    ],
    dataTable: {
      title: 'The Three Sizing Formulas (Annualized)',
      columns: ['Metric', 'Formula', 'What Question It Answers'],
      rows: [
        ['TAM', 'Total Eligible Buyers × Annual Price', 'How big is the full prize?'],
        ['SAM', 'TAM × SAM Reachable %', 'Who can we actually serve now?'],
        ['SOM', 'SAM × Realistic Win Rate %', 'What can we capture in 1–3 yrs?'],
      ],
      note: 'Notice: SOM is strictly a percentage of SAM — not of TAM.',
    },
    narration:
      'Think of TAM, SAM, and SOM as three nested rings. TAM multiplies every eligible buyer by annual price to show the maximum theoretical ceiling. SAM applies a reachable percentage reflecting your geography, product scope, and language. SOM applies your realistic three-year win rate strictly to SAM — answering what your sales team can genuinely win.',
  },
  {
    id: 'bpd-tam-s5',
    slideNumber: 5,
    sectionLabel: 'Section 3',
    layout: 'concept',
    title: 'Top-Down vs. Bottom-Up Sizing',
    subtitle: 'Use top-down only to cross-check — always pitch bottom-up math.',
    artKey: 'comp-matrix',
    estimatedSec: 34,
    bulletItems: [
      {
        label: 'The "1% Fallacy" Warning',
        detail: 'Saying "if we win just 1% of a €10B market" signals lazy research to investors.',
      },
      {
        label: 'Bottom-Up Builds Credibility',
        detail: 'Starts with real countable businesses or households × verified annual spend.',
      },
      {
        label: 'Best Practice: Triangulate',
        detail: 'Build bottom-up first, then compare against an industry report to confirm sanity.',
      },
    ],
    dataTable: {
      title: 'Sizing Method Comparison',
      columns: ['Dimension', 'Top-Down Method', 'Bottom-Up Method'],
      rows: [
        ['Starting Point', 'Macro report (€B global figure)', 'Exact buyer count × unit price'],
        ['Key Weakness', 'Hides reach & pricing gaps', 'Needs careful buyer filtering'],
        ['Investor Trust', 'Low (best as sanity check)', 'High (ties to sales capacity)'],
        ['Use in Lab 2', 'Cross-check citation only', 'Primary calculation engine'],
      ],
      note: 'Bottom-up SOM also links straight into your Year 1–3 financial forecast.',
    },
    narration:
      'Never pitch the classic one-percent fallacy: claiming you only need one percent of a massive ten-billion-euro market proves nothing about how you win customers. Bottom-up sizing starts with countable target buyers multiplied by real annual pricing. Investors trust bottom-up numbers because they link directly to sales capacity and conversion rates.',
  },
  {
    id: 'bpd-tam-s6',
    slideNumber: 6,
    sectionLabel: 'Section 4',
    layout: 'concept',
    title: 'Step-by-Step Bottom-Up Calculation',
    subtitle: 'Exact worked walkthrough matching the live calculator in Practical Lab 2.',
    artKey: 'execution',
    estimatedSec: 38,
    bulletItems: [
      {
        label: 'Step 1 · Count Eligible Buyers',
        detail: 'Pull total qualifying businesses or customers inside your target scope (e.g., 12,000 cafés).',
      },
      {
        label: 'Step 2 · Set Annual Price / ACV',
        detail: 'Multiply monthly subscription by 12 or use average annual spend per customer (€1,068/yr).',
      },
      {
        label: 'Step 3 · Apply SAM & SOM Filters',
        detail: 'Keep SAM tied to serviceability (e.g., 30%) and SOM to win rate (e.g., 6% of SAM).',
      },
    ],
    dataTable: {
      title: 'Worked Example: FreshLoop Café SaaS',
      columns: ['Layer', 'Input / Filter', 'Customers', 'Annual Revenue (€)'],
      rows: [
        ['TAM', '12,000 cafés × €1,068/yr', '12,000', '€12,816,000'],
        ['SAM', '30% in metro POS zone', '3,600', '€3,844,800'],
        ['SOM', '6% realistic Yr 3 share of SAM', '216', '€230,688'],
      ],
      note: 'Sanity check: Winning 216 cafés in 36 months ≈ 6 net new cafés/month — realistic!',
    },
    accentNote: 'Always convert SOM revenue back into customer count to verify sales feasibility.',
    narration:
      'Walk through the FreshLoop example matching your Lab Two calculator. Twelve thousand cafés paying eighty-nine euros a month — one thousand sixty-eight euros a year — yields a TAM of twelve point eight million euros. Filtering to the thirty percent inside metro POS zones leaves three thousand six hundred SAM cafés, worth three point eight million. Winning six percent of SAM over three years equals two hundred sixteen customers — roughly six new cafés per month — for two hundred thirty thousand euros in annual SOM revenue.',
  },
  {
    id: 'bpd-tam-s7',
    slideNumber: 7,
    sectionLabel: 'Section 5',
    layout: 'template',
    title: 'Data Sources & Filtering Criteria',
    subtitle: 'Cite verifiable sources for both buyer counts and pricing assumptions.',
    estimatedSec: 30,
    templateRows: [
      {
        section: 'National Statistics / Census',
        purpose: 'Official business registries by industry code (NACE/NAICS) & region',
        length: 'Buyer Count',
      },
      {
        section: 'Trade Associations',
        purpose: 'Sector counts, average revenue, adoption benchmarks, churn rates',
        length: 'SAM Filter',
      },
      {
        section: 'Competitor Pricing Pages',
        purpose: 'Published SaaS tiers, per-seat pricing, annual discounts',
        length: 'Annual Price',
      },
      {
        section: 'Customer Discovery Calls',
        purpose: 'Direct willingness-to-pay validation from 10–25 target buyers',
        length: 'SOM Win %',
      },
      {
        section: 'Analyst / Market Reports',
        purpose: 'Growth rate (CAGR) and macro ceiling cross-check',
        length: 'Cross-Check',
      },
    ],
    narration:
      'Strong market sizing names exactly where every number came from. Pull buyer counts from national registries and census codes, refine SAM filters using trade associations, benchmark annual price on competitor websites, ground your win rate in buyer discovery interviews, and cross-check your total ceiling against published industry reports.',
  },
  {
    id: 'bpd-tam-s8',
    slideNumber: 8,
    sectionLabel: 'Section 6',
    layout: 'concept',
    title: 'Sanity Checks & Sensitivity Table',
    subtitle: 'Test how sensitive your Year 3 SOM is to small changes in win rate or price.',
    artKey: 'blueprint',
    estimatedSec: 32,
    bulletItems: [
      {
        label: 'Check Unit Velocity',
        detail: 'Divide SOM customers by 36 months — can your team actually close that pace?',
      },
      {
        label: 'Check SAM Ratio Discipline',
        detail: 'An unusually high SAM (e.g., 95% of TAM) needs strong justification.',
      },
      {
        label: 'Show Bear / Base / Bull',
        detail: 'Presenting downside resilience builds immediate credibility in Q&A.',
      },
    ],
    dataTable: {
      title: 'SOM Sensitivity Analysis (SAM = 3,600 Cafés)',
      columns: ['Scenario', 'Win Rate of SAM', 'Price / Yr', 'SOM Revenue (€)'],
      rows: [
        ['Bear Case', '3% (108 cafés)', '€900', '€97,200'],
        ['Base Case', '6% (216 cafés)', '€1,068', '€230,688'],
        ['Bull Case', '10% (360 cafés)', '€1,200', '€432,000'],
      ],
      note: 'Make sure your business still survives or hits break-even near the Bear-to-Base range.',
    },
    narration:
      'Always stress-test your base case with a simple sensitivity table. If your SAM stays fixed at three thousand six hundred cafés, cutting your win rate in half to three percent and lowering price drops SOM to ninety-seven thousand euros. Seeing both bear and bull bounds lets you plan hiring, cash runway, and break-even realistically.',
  },
  {
    id: 'bpd-tam-s9',
    slideNumber: 9,
    sectionLabel: 'Section 7',
    layout: 'takeaways',
    title: 'Key Takeaways',
    subtitle: 'Three principles for defensible market sizing.',
    estimatedSec: 22,
    bulletItems: [
      {
        label: 'Build Bottom-Up First',
        detail: 'Start from countable buyers × annual price; never rely on the 1% fallacy.',
      },
      {
        label: 'Keep Filters Strict & Cited',
        detail: 'Tie SAM % to real reach limits and SOM % to honest 3-year sales capacity.',
      },
      {
        label: 'Sanity-Check Monthly Velocity',
        detail: 'Always check how many customers per month your SOM target requires.',
      },
    ],
    narration:
      'Remember these three takeaways: build bottom-up from countable buyers and price, cite real sources for every filter ratio, and sanity-check your SOM against realistic monthly customer acquisition.',
  },
  {
    id: 'bpd-tam-s10',
    slideNumber: 10,
    sectionLabel: 'Section 8',
    layout: 'assignment',
    title: 'Assignment',
    subtitle: 'Complete Practical Lab 2: TAM / SAM / SOM Sizing',
    artKey: 'assignment',
    estimatedSec: 22,
    assignmentPrompt:
      'Open Practical Lab 2: TAM / SAM / SOM Sizing directly after this lesson. Enter your bottom-up inputs, inspect the auto-calculated table, cite your data sources, and explain why your SAM and SOM ratios are realistic.',
    checklist: [
      'Ensure your SWOT Analysis Lab (Lab 1) has been submitted first.',
      'Input realistic Total Buyers, Annual Price (€), SAM %, and SOM % of SAM.',
      'Name concrete Data Sources backing both buyer counts and pricing.',
      'Write a clear Justification covering geographic scope, competitors, and sales pace.',
    ],
    narration:
      'Now proceed to Practical Lab Two: TAM, SAM, and SOM Sizing. Enter your bottom-up assumptions, verify the calculated customer counts and revenue table, document your sources, and submit your sizing model for validation and evaluation. Once approved, you are ready to advance into Financial Projections and your final Business Plan Capstone!',
  },
];
