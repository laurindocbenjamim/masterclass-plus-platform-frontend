import type { BusinessPlanIntroSlide } from './businessPlanIntroSlides';

export const BUSINESS_PLAN_VALUE_PROP_SLIDESHOW_ID = 'bpd-v1-l3';

export const BUSINESS_PLAN_VALUE_PROP_SLIDES: BusinessPlanIntroSlide[] = [
  {
    id: 'bpd-vp-s1',
    slideNumber: 1,
    sectionLabel: 'Module 1 · Lesson 3',
    layout: 'title',
    title: 'Incorporating Value Proposition and Market Analysis',
    subtitle: 'Business plan Development - V1',
    accentNote: 'Prove real customer demand, sharpen differentiation, and organize insights inside Excel.',
    artKey: 'vp-hero',
    estimatedSec: 28,
    narration:
      'Welcome to Incorporating Value Proposition and Market Analysis. Even the cleanest business plan fails if it solves a weak problem or relies on guesswork for market demand. In this lesson, we will cover our class overview, sharpen your value proposition, master market analysis essentials, walk step by step through using the Excel template for market insights, review our key takeaways, and finish with your practical assignment.',
  },
  {
    id: 'bpd-vp-s2',
    slideNumber: 2,
    sectionLabel: 'Overview',
    layout: 'index',
    title: 'Content Index',
    estimatedSec: 24,
    indexItems: [
      'Class Overview',
      'Understanding Value Proposition',
      'Market Analysis Essentials',
      'Using the Excel Template for Market Insights',
      'Key Takeaways',
      'Assignment',
    ],
    indexJumpMap: [2, 3, 5, 7, 8, 9],
    narration:
      'Here is our six-part Content Index. One, Class Overview. Two, Understanding Value Proposition. Three, Market Analysis Essentials. Four, Using the Excel Template for Market Insights. Five, Key Takeaways. And six, Assignment. You can also click any section on the screen to jump directly once you have watched through the lesson.',
  },
  {
    id: 'bpd-vp-s3',
    slideNumber: 3,
    sectionLabel: 'Section 1',
    layout: 'split-bullets',
    title: 'Class Overview',
    subtitle: 'Value Proposition & Market Analysis',
    artKey: 'vp-hero',
    estimatedSec: 32,
    bulletItems: [
      {
        tag: 'GOAL',
        label: 'Connect Value to Demand',
        detail: 'Show exactly why buyers choose your offer and back every claim with real market evidence.',
      },
      {
        tag: 'TOOL',
        label: 'Excel Market Insights Model',
        detail: 'Turn interview notes, pricing assumptions, and TAM/SAM/SOM inputs into live formulas.',
      },
      {
        tag: 'OUTCOME',
        label: 'Decision-Ready Market Section',
        detail: 'Leave with a structured value card, competitor matrix, and bottom-up revenue pool ready for Quiz 3.',
      },
    ],
    narration:
      'Let us begin with our Class Overview. Today has three clear goals. First, connect your value proposition directly to real customer demand so every product promise solves a measurable problem. Second, translate raw research into a structured Excel market insights model using live formulas rather than static guesses. Third, leave with a decision-ready market analysis that feeds smoothly into your financial projections in the next lesson.',
  },
  {
    id: 'bpd-vp-s4',
    slideNumber: 4,
    sectionLabel: 'Section 2 · Part A',
    layout: 'concept',
    title: 'Understanding Value Proposition',
    subtitle:
      'A sharp promise explaining who you serve, the urgent pain you relieve, and why you beat current alternatives.',
    artKey: 'vp-canvas',
    estimatedSec: 36,
    bulletItems: [
      {
        label: 'Target Customer Clarity',
        detail: 'Name a specific buyer persona instead of claiming "everyone needs this".',
      },
      {
        label: 'Measurable Outcome',
        detail: 'Quantify time saved, revenue gained, risk reduced, or cost cut.',
      },
      {
        label: 'Clear Alternative Fit',
        detail: 'Explain what customers do today — including doing nothing — and why you win.',
      },
      {
        label: 'Proof & Believability',
        detail: 'Back bold claims with pilot metrics, case results, or technical advantage.',
      },
    ],
    accentNote: 'Formula: For [target customer] who [pain], our [product] delivers [measurable outcome] unlike [alternative].',
    dataTable: {
      title: 'Sample Quantified Value Promise',
      columns: ['Buyer Metric', 'Current Baseline', 'With Our Offer'],
      rows: [
        ['Onboarding Time', '4.0 hrs', '20 min'],
        ['Monthly Waste Cost', '€420', '€110'],
        ['Payback Period', '9.0 mo', '2.5 mo'],
      ],
      note: 'Quantified before-and-after metrics turn vague slogans into credible proof.',
    },
    narration:
      'Section two focuses on Understanding Value Proposition. It is never a vague slogan like world-class quality. A strong value proposition nails four essentials: specific target customer clarity, a measurable outcome such as time or money saved, a candid comparison against what buyers do today, and believable proof. Use this formula inside your business plan: For a specific target customer who struggles with a clear pain, our offering delivers a measurable result unlike the current alternative.',
  },
  {
    id: 'bpd-vp-s5',
    slideNumber: 5,
    sectionLabel: 'Section 2 · Part B',
    layout: 'pillars',
    title: 'Customer Profile: Jobs, Pains & Gains',
    subtitle: 'Build your value proposition from the customer side first — never from features alone.',
    estimatedSec: 33,
    bulletItems: [
      {
        tag: 'JOBS',
        label: 'What They Try to Get Done',
        detail: 'Functional tasks, workflow goals, and social outcomes customers pursue every week.',
      },
      {
        tag: 'PAINS',
        label: 'Frictions & Risks',
        detail: 'Wasted hours, hidden fees, errors, slow onboarding, or fear of choosing wrong.',
      },
      {
        tag: 'GAINS',
        label: 'Desired Outcomes',
        detail: 'Faster speed, higher profit, predictable reliability, peace of mind, or prestige.',
      },
    ],
    narration:
      'To test whether your value proposition resonates, map your buyer across Jobs, Pains, and Gains. Jobs capture the real tasks customers already try to complete. Pains highlight the frictions, hidden costs, or delays blocking them today. Gains describe the results that delight them and justify switching to you. When your product features directly eliminate top pains and unlock urgent gains, you achieve genuine problem-solution fit.',
  },
  {
    id: 'bpd-vp-s6',
    slideNumber: 6,
    sectionLabel: 'Section 3 · Part A',
    layout: 'matrix',
    title: 'Market Analysis Essentials: Research & Rivals',
    subtitle: 'Combine broad industry benchmarks with direct customer proof and honest competitor mapping.',
    estimatedSec: 36,
    matrixCells: [
      {
        title: 'Primary Research',
        audience: 'First-Hand',
        focus: 'Customer interviews, surveys, waitlists, landing-page tests, and paid pilot trials.',
      },
      {
        title: 'Secondary Research',
        audience: 'Published',
        focus: 'Government census data, industry reports, public filings, and trade association benchmarks.',
      },
      {
        title: 'Direct vs. Indirect Rivals',
        audience: 'Competition',
        focus: 'Track both identical competitors and substitutes like spreadsheets, agencies, or manual habits.',
      },
      {
        title: 'Bias Guardrail',
        audience: 'Quality',
        focus: 'Ask about past buying behavior — not hypothetical compliments like "would you buy this?".',
      },
    ],
    narration:
      'Section three covers Market Analysis Essentials. Strong plans blend secondary research — such as census databases and trade reports — with primary research directly from prospective buyers through structured interviews and pilots. Always avoid polite bias by asking what buyers actually paid or did last month rather than hypothetical questions. And never write that you have no competitors: map both direct rivals and indirect workarounds like spreadsheets or manual processes.',
  },
  {
    id: 'bpd-vp-s7',
    slideNumber: 7,
    sectionLabel: 'Section 3 · Part B',
    layout: 'concept',
    title: 'Market Sizing: TAM, SAM & SOM',
    subtitle: 'Replace inflated top-down guesses with transparent, bottom-up layered market math.',
    artKey: 'tam-sam-som',
    estimatedSec: 36,
    bulletItems: [
      {
        label: 'TAM — Total Addressable Market',
        detail: 'Total annual revenue opportunity if 100% of every eligible buyer used your category.',
      },
      {
        label: 'SAM — Serviceable Available Market',
        detail: 'The portion within your target geography, language, channel, and product scope.',
      },
      {
        label: 'SOM — Serviceable Obtainable Market',
        detail: 'Realistic share you can capture in Years 1–3 given budget, team, and rivals.',
      },
      {
        label: '2×2 Positioning Connection',
        detail: 'Plot rivals on two buyer-valued axes to prove why your SOM target is defensible.',
      },
    ],
    accentNote: 'Investors prefer bottom-up SOM math (# target buyers × annual price × realistic win rate).',
    dataTable: {
      title: 'Bottom-Up Market Sizing Example (Metro Region)',
      columns: ['Layer', 'Target Firms', 'Avg. Annual Price', 'Revenue Pool'],
      rows: [
        ['TAM (All Eligible)', '30,000', '€4,440', '€133.2M'],
        ['SAM (40% Reachable)', '12,000', '€4,440', '€53.3M'],
        ['SOM (Yr 3 · 2% Share)', '240', '€4,440', '€1.07M'],
      ],
      note: 'Formula: Target Firms × Avg. Annual Contract = Annual Revenue Pool.',
    },
    narration:
      'The second essential of market analysis is layered market sizing: T A M, S A M, and S O M. T A M measures total category demand. S A M narrows that to the segment, region, and channels you can serve. S O M estimates the realistic slice you can win in years one to three. Claiming you only need one percent of a billion-dollar market fails scrutiny. Instead, compute bottom-up numbers anchored to verifiable buyer counts, pricing, and clear competitive positioning.',
  },
  {
    id: 'bpd-vp-s8',
    slideNumber: 8,
    sectionLabel: 'Section 4',
    layout: 'template',
    title: 'Using the Excel Template for Market Insights',
    subtitle: 'Turn raw market research into structured tabs, dynamic formulas, and investor-ready charts.',
    estimatedSec: 40,
    templateRows: [
      {
        section: 'Tab 1 · Buyer & Assumptions',
        purpose: 'Blue-font inputs: region count, ARPU, churn, growth %',
        length: 'Single source',
      },
      {
        section: 'Tab 2 · Interview Tracker',
        purpose: 'Log pain severity (1–5), current spend & switching triggers',
        length: '10+ interviews',
      },
      {
        section: 'Tab 3 · TAM / SAM / SOM Calc',
        purpose: '=Eligible Buyers × Annual Price × Reach % × Win Rate',
        length: 'Live formulas',
      },
      {
        section: 'Tab 4 · Competitor Scorecard',
        purpose: 'Weighted SUMPRODUCT across price, speed, trust & UX',
        length: 'Score / 10',
      },
      {
        section: 'Tab 5 · Pricing & Demand Grid',
        purpose: 'Compare Low / Target / Premium tier willingness to pay',
        length: '3 scenarios',
      },
      {
        section: 'Tab 6 · Insights Dashboard',
        purpose: 'Auto-linked funnel chart, bar comparisons & summary KPIs',
        length: 'Deck-ready',
      },
    ],
    narration:
      'Section four walks through Using the Excel Template for Market Insights. Organizing your research inside a six-tab spreadsheet keeps every assumption auditable and ready for financial modeling. Tab one holds all editable blue-font inputs like buyer counts, annual price, and growth rate so you never hardcode numbers inside formulas. Tab two logs primary interview scores for pain severity and current spend. Tab three calculates T A M, S A M, and S O M dynamically. Tab four scores competitors using weighted formulas such as SUMPRODUCT. Tab five tests three pricing tiers across demand scenarios. Finally, Tab six pulls auto-linked charts straight into your business plan deck.',
  },
  {
    id: 'bpd-vp-s9',
    slideNumber: 9,
    sectionLabel: 'Section 5',
    layout: 'takeaways',
    title: 'Key Takeaways',
    subtitle: 'Five habits that keep your value proposition and market model credible.',
    estimatedSec: 30,
    bulletItems: [
      {
        tag: '01',
        label: 'Lead with customer jobs, pains, and gains',
        detail: 'Features only persuade when they solve urgent, validated problems.',
      },
      {
        tag: '02',
        label: 'Pair secondary data with primary proof',
        detail: 'Published reports size the trend; real interviews verify willingness to pay.',
      },
      {
        tag: '03',
        label: 'Calculate TAM, SAM, and SOM bottom-up',
        detail: 'Verifiable buyer counts and pricing beat arbitrary market percentages.',
      },
      {
        tag: '04',
        label: 'Centralize market assumptions in Excel',
        detail: 'One clean input tab keeps formulas consistent across competitors, pricing, and finance.',
      },
      {
        tag: '05',
        label: 'Map indirect substitutes honestly',
        detail: 'Show exactly why buyers abandon spreadsheets, agencies, or manual habits for you.',
      },
    ],
    narration:
      'Here are our five key takeaways. One, build your value proposition around customer jobs, pains, and gains. Two, pair secondary industry reports with primary conversations that test past spending. Three, calculate T A M, S A M, and S O M bottom-up with clear math. Four, centralize all market inputs inside one Excel assumptions tab so charts and competitor scores update automatically. And five, acknowledge indirect competitors honestly so your differentiation feels grounded.',
  },
  {
    id: 'bpd-vp-s10',
    slideNumber: 10,
    sectionLabel: 'Section 6',
    layout: 'assignment',
    title: 'Assignment',
    subtitle: 'Build Your Value Proposition & Market Insights Excel Workbook',
    assignmentPrompt:
      'Complete these six action items inside your notes and Excel market template before launching Quiz 3.',
    estimatedSec: 30,
    checklist: [
      'One-Sentence Value Proposition: Draft it with the For/Who/Our/Unlike formula.',
      'Customer Profile Card: Document top 2 pains, 2 gains, and core buyer job.',
      'Primary Research Log: Record 5 interviews focusing on past spending behavior.',
      'Excel TAM / SAM / SOM Tab: Populate blue input cells and dynamic formulas.',
      'Competitor Scorecard: Rate 3 direct rivals plus 1 indirect workaround on 4 criteria.',
      'Export 1 Chart or KPI Block: Ready to drop into your business plan & financial model.',
    ],
    narration:
      'To finish, complete this lesson assignment. Draft your one-sentence value proposition, capture your customer profile across jobs, pains, and gains, log five primary interviews in Tab two of your Excel template, link your dynamic T A M, S A M, and S O M formulas in Tab three, score three direct rivals plus one indirect workaround, and export one clean market insight chart for your plan. Once you finish watching, Quiz Three will unlock automatically. Thanks for watching!',
  },
];
