import type { BusinessPlanIntroSlide } from './businessPlanIntroSlides';

export const BUSINESS_PLAN_MARKETING_SLIDESHOW_ID = 'bpd-v1-l5';

export const BUSINESS_PLAN_MARKETING_SLIDES: BusinessPlanIntroSlide[] = [
  {
    id: 'bpd-mkt-s1',
    slideNumber: 1,
    sectionLabel: 'Module 1 · Lesson 5',
    layout: 'title',
    title: 'Marketing and Strategy Integration',
    subtitle: 'Business plan Development - V1',
    accentNote: 'Turn your business strategy into targeted acquisition, retention, and measurable ROI.',
    artKey: 'stakeholders',
    estimatedSec: 28,
    narration:
      'Welcome to Marketing and Strategy Integration. A winning product and a solid financial forecast still stall if customers never discover, trust, and choose your offer. In this lesson, we will walk through our Class Overview, understand the strategic role of marketing in business success, craft a targeted marketing plan with real channel budgets, measure and refine performance using unit-economic metrics, review key takeaways, and finish with your practical assignment.',
  },
  {
    id: 'bpd-mkt-s2',
    slideNumber: 2,
    sectionLabel: 'Overview',
    layout: 'index',
    title: 'Content Index',
    estimatedSec: 24,
    indexItems: [
      'Class Overview',
      'Understanding the Role of Marketing in Business Success',
      'Crafting a Targeted Marketing Plan',
      'Measuring and Refining Your Marketing Strategies',
      'Key Takeaways',
      'Assignment',
    ],
    indexJumpMap: [2, 3, 5, 7, 8, 9],
    narration:
      'Here is our six-part Content Index. One, Class Overview. Two, Understanding the Role of Marketing in Business Success. Three, Crafting a Targeted Marketing Plan. Four, Measuring and Refining Your Marketing Strategies. Five, Key Takeaways. And six, Assignment. Let us dive right in.',
  },
  {
    id: 'bpd-mkt-s3',
    slideNumber: 3,
    sectionLabel: 'Section 1',
    layout: 'split-bullets',
    title: 'Class Overview',
    subtitle: 'Marketing & Strategy Integration',
    artKey: 'stakeholders',
    estimatedSec: 32,
    bulletItems: [
      {
        tag: 'ALIGN',
        label: 'Strategy Before Tactics',
        detail: 'Every campaign, message, and channel budget must support your core business plan objectives.',
      },
      {
        tag: 'TARGET',
        label: 'Focused Channel Execution',
        detail: 'Pick high-intent channels where your ideal customer already searches, learns, and buys.',
      },
      {
        tag: 'MEASURE',
        label: 'Data-Driven Optimization',
        detail: 'Track CAC, LTV, payback, and conversion rates so spend shifts toward winning channels.',
      },
    ],
    narration:
      'In our Class Overview, remember three pillars. First, align strategy before jumping into tactics — random social posts never replace a focused plan. Second, target the specific buyer channels that match your value proposition and budget. Third, measure every euro spent against real customer acquisition cost, lifetime value, and conversion metrics so your marketing improves every quarter.',
  },
  {
    id: 'bpd-mkt-s4',
    slideNumber: 4,
    sectionLabel: 'Section 2 · Part A',
    layout: 'concept',
    title: 'Understanding the Role of Marketing in Business Success',
    subtitle: 'Marketing is not just promotion — it is the revenue engine connecting value creation to customer adoption.',
    artKey: 'vp-canvas',
    estimatedSec: 36,
    bulletItems: [
      {
        label: 'Demand Generation',
        detail: 'Attract qualified buyers who urgently feel the pain your product solves.',
      },
      {
        label: 'Brand Credibility',
        detail: 'Lower sales friction through proof, positioning, and consistent customer trust.',
      },
      {
        label: 'Pricing Power',
        detail: 'Strong differentiation protects healthy margins instead of forcing discount wars.',
      },
      {
        label: 'Market Feedback Loop',
        detail: 'Campaign insights tell product and ops teams what buyers actually value.',
      },
    ],
    dataTable: {
      title: 'Strategy-to-Marketing Alignment Matrix',
      columns: ['Business Goal', 'Marketing Lever', 'Primary KPI'],
      rows: [
        ['Fast Market Entry', 'Paid Search & Partnerships', 'Qualified Leads / Mo'],
        ['Higher Gross Margin', 'Value Positioning & Proof', 'Avg. Order Value'],
        ['Predictable Cash Flow', 'Lifecycle Email & Referrals', 'Retention / Churn %'],
      ],
      note: 'Tie every marketing program directly to a measurable business plan objective.',
    },
    accentNote: 'Rule of thumb: Never budget marketing separately from your revenue forecast.',
    narration:
      'Section two explores Understanding the Role of Marketing in Business Success. Marketing is far more than running ads or posting online. It acts as your strategic bridge between product value and commercial revenue. Look at the alignment table beside the illustration: fast market entry relies on high-intent search and partnerships tracked by qualified leads; protecting gross margin depends on clear value positioning measured by average order value; and predictable cash flow comes from lifecycle email and referrals tracked by retention rate.',
  },
  {
    id: 'bpd-mkt-s5',
    slideNumber: 5,
    sectionLabel: 'Section 2 · Part B',
    layout: 'matrix',
    title: 'Integrating Marketing Across Your Business',
    subtitle: 'High-performing companies align marketing tightly with product, sales, finance, and operations.',
    estimatedSec: 34,
    matrixCells: [
      {
        title: 'Product Alignment',
        audience: 'Feedback',
        focus: 'Share top customer objections and win reasons to prioritize the next roadmap features.',
      },
      {
        title: 'Sales Enablement',
        audience: 'Pipeline',
        focus: 'Equip reps with battlecards, ROI calculators, case studies, and clear qualification criteria.',
      },
      {
        title: 'Finance Discipline',
        audience: 'Budget',
        focus: 'Match monthly acquisition spend to gross margin, cash runway, and target CAC payback.',
      },
      {
        title: 'Customer Success',
        audience: 'Retention',
        focus: 'Turn onboarded buyers into repeat customers, upsells, testimonials, and referrals.',
      },
    ],
    narration:
      'Marketing delivers the highest return when integrated across all four business functions. With Product, it relays real buyer objections so features solve actual demand. With Sales, it supplies crisp case studies and ROI tools that shorten deal cycles. With Finance, it links monthly budgets directly to cash runway and payback targets. And with Customer Success, it turns happy clients into repeat buyers and referrals.',
  },
  {
    id: 'bpd-mkt-s6',
    slideNumber: 6,
    sectionLabel: 'Section 3 · Part A',
    layout: 'concept',
    title: 'Crafting a Targeted Marketing Plan',
    subtitle: 'Focus budget on a disciplined mix of channels rather than spreading thin everywhere.',
    artKey: 'comp-matrix',
    estimatedSec: 38,
    bulletItems: [
      {
        label: 'Ideal Customer Profile',
        detail: 'Document role, budget, buying trigger, and trusted information sources.',
      },
      {
        label: 'Core Messaging Pillars',
        detail: 'Translate your value proposition into proof-backed headlines for each segment.',
      },
      {
        label: 'Disciplined Channel Mix',
        detail: 'Double down on 2–3 repeatable channels before experimenting with new bets.',
      },
      {
        label: 'Monthly Budget Table',
        detail: 'Assign expected leads, conversion rate, and target CPA to every line item.',
      },
    ],
    dataTable: {
      title: 'Sample €10,000 Monthly Channel Allocation Plan',
      columns: ['Channel', 'Budget', 'Target CPA', 'Customers'],
      rows: [
        ['Search & SEO (35%)', '€3,500', '€70', '50'],
        ['Paid Social (30%)', '€3,000', '€100', '30'],
        ['Email & Partners (20%)', '€2,000', '€50', '40'],
        ['Events & Outreach (15%)', '€1,500', '€150', '10'],
      ],
      note: 'Total: €10,000 spend → 130 new customers (Blended CPA ≈ €76.92).',
    },
    accentNote: 'Start focused: win 1–2 profitable acquisition channels before scaling spend.',
    narration:
      'Section three shows how to craft a targeted marketing plan. Avoid scattering budget across ten channels at once. Define your ideal customer profile, sharpen three proof-backed messaging pillars, and map a clear channel budget table like the ten-thousand-euro example beside the graphic. Here, thirty-five percent goes to Search and SEO at seventy euros per customer, thirty percent to Paid Social at one hundred euros, twenty percent to Email and Partners at fifty euros, and fifteen percent to Events and Outreach — yielding one hundred thirty total new customers at a blended acquisition cost near seventy-seven euros.',
  },
  {
    id: 'bpd-mkt-s7',
    slideNumber: 7,
    sectionLabel: 'Section 3 · Part B',
    layout: 'pillars',
    title: 'Full-Funnel Execution: Attract, Convert, Retain',
    subtitle: 'Fix leaks in conversion and retention before pouring extra cash into top-of-funnel ads.',
    estimatedSec: 32,
    bulletItems: [
      {
        tag: 'TOFU',
        label: 'Attract Qualified Attention',
        detail: 'Educational content, search visibility, targeted ads, and partner co-marketing.',
      },
      {
        tag: 'MOFU',
        label: 'Nurture & Convert Trust',
        detail: 'Clear landing pages, live demos, social proof, case studies, and transparent pricing.',
      },
      {
        tag: 'BOFU+',
        label: 'Retain & Expand Accounts',
        detail: 'Fast onboarding, lifecycle email sequences, referral rewards, and renewal check-ins.',
      },
    ],
    narration:
      'Every strong marketing plan orchestrates three funnel stages. At the top, attract qualified attention through search, helpful content, and targeted partnerships. In the middle, convert curiosity into trust with crystal-clear landing pages, case studies, and transparent pricing. And after the first purchase, prioritize onboarding, retention emails, and referral incentives — because keeping and expanding an existing customer is far cheaper than buying a new one.',
  },
  {
    id: 'bpd-mkt-s8',
    slideNumber: 8,
    sectionLabel: 'Section 4',
    layout: 'template',
    title: 'Measuring and Refining Your Marketing Strategies',
    subtitle: 'Use six disciplined unit-economics metrics to decide where to scale, fix, or cut spend.',
    estimatedSec: 38,
    templateRows: [
      {
        section: 'CAC (Customer Acquisition Cost)',
        purpose: '(Ad Spend + Marketing Payroll & Tools) ÷ New Customers',
        length: 'Lower is better',
      },
      {
        section: 'LTV (Customer Lifetime Value)',
        purpose: 'Avg. Monthly Revenue × Gross Margin % × Lifespan (mo)',
        length: 'Higher is better',
      },
      {
        section: 'LTV : CAC Ratio',
        purpose: 'Lifetime Value ÷ Acquisition Cost — core sustainability check',
        length: 'Target ≥ 3 : 1',
      },
      {
        section: 'CAC Payback Period',
        purpose: 'CAC ÷ Monthly Gross Profit per Customer',
        length: 'Target < 12 mo',
      },
      {
        section: 'Conversion Rate (CVR)',
        purpose: '(Customers Acquired ÷ Qualified Leads) × 100%',
        length: 'By channel',
      },
      {
        section: 'Monthly Sprint Review',
        purpose: 'Pause bottom 20% campaigns; reallocate into top ROI winners',
        length: 'Every 30 days',
      },
    ],
    narration:
      'Section four covers Measuring and Refining Your Marketing Strategies. Replace vanity likes with six core unit-economics formulas. Track Customer Acquisition Cost — total sales and marketing spend divided by new customers won. Compare it to Customer Lifetime Value, calculated using gross margin, not just raw revenue. Aim for an L T V to C A C ratio of at least three to one and a payback period under twelve months. Finally, run a thirty-day review cadence: pause underperforming campaigns and shift budget into your highest-converting channels.',
  },
  {
    id: 'bpd-mkt-s9',
    slideNumber: 9,
    sectionLabel: 'Section 5',
    layout: 'takeaways',
    title: 'Key Takeaways',
    subtitle: 'Five habits that keep marketing accountable to your broader business plan.',
    estimatedSec: 29,
    bulletItems: [
      {
        tag: '01',
        label: 'Align every campaign to strategy & revenue',
        detail: 'Tie channel plans directly to lead, margin, and retention goals.',
      },
      {
        tag: '02',
        label: 'Integrate marketing across all teams',
        detail: 'Product, Sales, Finance, and Success amplify every campaign dollar.',
      },
      {
        tag: '03',
        label: 'Concentrate on 2–3 repeatable channels',
        detail: 'Win focus first instead of spreading budget thinly everywhere.',
      },
      {
        tag: '04',
        label: 'Use gross margin inside LTV calculations',
        detail: 'Gross profit — never raw revenue — reveals what you can afford to spend.',
      },
      {
        tag: '05',
        label: 'Review and reallocate spend every 30 days',
        detail: 'Continuous testing compounds acquisition efficiency over time.',
      },
    ],
    narration:
      'Let us wrap up with five key takeaways. One, connect every marketing initiative directly to strategic revenue goals. Two, integrate marketing with Product, Sales, Finance, and Customer Success. Three, focus your budget on two or three repeatable channels before branching out. Four, always calculate Lifetime Value using gross margin, not top-line revenue. And five, run a disciplined thirty-day optimization review to scale what works.',
  },
  {
    id: 'bpd-mkt-s10',
    slideNumber: 10,
    sectionLabel: 'Section 6',
    layout: 'assignment',
    title: 'Assignment',
    subtitle: 'Draft Your Targeted Channel Plan & Unit-Economics Sheet',
    assignmentPrompt:
      'Complete these six items in your personal notes and spreadsheet before starting Quiz 5.',
    estimatedSec: 29,
    checklist: [
      'Strategy Link: Map 1 business goal to 1 primary marketing lever and KPI.',
      'Ideal Customer Profile: Document buyer role, trigger event, and top 2 channels.',
      'Channel Budget Table: Allocate 100% of a sample monthly budget with target CPAs.',
      'CAC Equation: Calculate blended acquisition cost including ad spend + tools.',
      'LTV : CAC Check: Verify your ratio meets the 3:1 sustainability benchmark.',
      '30-Day Experiment: Define 1 A/B test to lift landing page or email conversion.',
    ],
    narration:
      'Finish this lesson with your six-step assignment. Link one business goal to a concrete marketing lever, document your ideal customer profile, build a monthly channel budget table with target C P As, compute your blended Customer Acquisition Cost, check that your L T V to C A C ratio reaches at least three to one, and write down one thirty-day A B test to improve conversion. When the video finishes, Quiz Five will unlock automatically. Thanks for watching!',
  },
];
