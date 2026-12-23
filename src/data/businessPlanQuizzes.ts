import type { QuizQuestion } from '../utils/lessonData';

export interface QuizMetaConfig {
  timeLimitMin: number;
  passingGradePercent: number;
  totalAttempts: number;
  totalMarks: number;
}

export const DEFAULT_QUIZ_META: QuizMetaConfig = {
  timeLimitMin: 20,
  passingGradePercent: 80,
  totalAttempts: 10,
  totalMarks: 5,
};

export const BUSINESS_PLAN_QUIZ_1_ID = 'bpd-v1-q1';

export const BUSINESS_PLAN_QUIZ_1_META: QuizMetaConfig = {
  timeLimitMin: 20,
  passingGradePercent: 80,
  totalAttempts: 10,
  totalMarks: 5,
};

export const BUSINESS_PLAN_QUIZ_1_QUESTIONS: QuizQuestion[] = [
  {
    id: 'bpd-q1-1',
    prompt: 'What is the primary function of a business plan?',
    options: [
      'To describe daily tasks in detail.',
      'To outline goals and strategies for achieving them.',
      'To manage social media presence.',
      "To list the company's inventory.",
    ],
    correctIndex: 1,
    explanation:
      'A business plan acts as a strategic blueprint that translates a vision into concrete goals, market choices, operations, and financial strategies.',
  },
  {
    id: 'bpd-q1-2',
    prompt: 'Why is a modern business plan considered a "living document"?',
    options: [
      'It must be reprinted every week for legal compliance.',
      'It only tracks employee work schedules.',
      'It evolves as assumptions are tested with real customer and market feedback.',
      'It cannot be changed once shared with a team.',
    ],
    correctIndex: 2,
    explanation:
      'Strong business plans are continuously updated as you validate pricing, demand, costs, and competitive shifts in the real market.',
  },
  {
    id: 'bpd-q1-3',
    prompt:
      'Which stakeholder focuses primarily on predictable cash flow, repayment coverage, and downside risk?',
    options: [
      'Banks and lenders',
      'Early beta testers',
      'Social media influencers',
      'Packaging vendors',
    ],
    correctIndex: 0,
    explanation:
      'Banks and lenders evaluate whether a business generates reliable cash flow to cover loan repayments even under conservative scenarios.',
  },
  {
    id: 'bpd-q1-4',
    prompt:
      'Which component of a business plan is typically written last yet read first as a crisp 1–2 page overview?',
    options: [
      'Risk & Sustainability Plan',
      'Operations & Team',
      'Executive Summary',
      'Market Sizing Appendix',
    ],
    correctIndex: 2,
    explanation:
      'The Executive Summary synthesizes the entire plan — opportunity, model, traction, and ask — so it is best drafted after every other section is solid.',
  },
  {
    id: 'bpd-q1-5',
    prompt:
      'In the opening assignment for this course, what should your 1-page Lean Business Plan Snapshot conclude with?',
    options: [
      'A complete 10-year tax audit',
      'One measurable 30-day milestone to validate demand',
      'A full list of office equipment suppliers',
      'A detailed daily shift calendar',
    ],
    correctIndex: 1,
    explanation:
      'Ending your snapshot with a measurable 30-day validation milestone turns planning into immediate, testable action.',
  },
];

export const BUSINESS_PLAN_QUIZ_2_ID = 'bpd-v1-q2';

export const BUSINESS_PLAN_QUIZ_2_META: QuizMetaConfig = {
  timeLimitMin: 20,
  passingGradePercent: 80,
  totalAttempts: 10,
  totalMarks: 5,
};

export const BUSINESS_PLAN_QUIZ_2_QUESTIONS: QuizQuestion[] = [
  {
    id: 'bpd-q2-1',
    prompt:
      'What is the recommended target length for a concise, investor-ready full business plan?',
    options: [
      '2–3 pages with no financial tables',
      '12–16 focused, evidence-backed pages',
      '50–70 pages covering every operational detail',
      '100+ pages with full raw transcripts',
    ],
    correctIndex: 1,
    explanation:
      'Decision-makers prefer a tight 12–16 page plan where every paragraph earns its space, supported by optional appendices if deeper detail is requested.',
  },
  {
    id: 'bpd-q2-2',
    prompt:
      'In what logical sequence should the four main acts of a business plan flow?',
    options: [
      'Appendices → Risk → Executive Summary → Market',
      'Executive Summary → Market & Value → Execution & Team → Financials & Risk',
      'Financials → Logo Design → Team Bios → Mission',
      'Risk Plan → Marketing Channels → Legal Name → Summary',
    ],
    correctIndex: 1,
    explanation:
      'Start with the high-level hook (Executive Summary), prove market opportunity and value, show how you will execute, and finish by backing the story with numbers and risk mitigation.',
  },
  {
    id: 'bpd-q2-3',
    prompt:
      'Which approach makes an Executive Summary dramatically stronger for busy readers?',
    options: [
      'Opening with generic industry clichés and long history',
      'Quantifying the problem, traction, business model, and exact funding ask upfront',
      'Copying the entire operations manual into paragraph one',
      'Hiding pricing and revenue logic until the final appendix',
    ],
    correctIndex: 1,
    explanation:
      'Busy stakeholders decide in under two minutes whether to keep reading — concrete numbers, clear differentiation, and an explicit ask win immediate credibility.',
  },
  {
    id: 'bpd-q2-4',
    prompt:
      'When presenting your business plan to a bank or lender, which section should receive the strongest emphasis?',
    options: [
      'Mood board and social media hashtags',
      'Predictable cash flow, repayment coverage, and downside risk protection',
      'Long-term futuristic vision statements with no numbers',
      'Unproven viral growth slogans',
    ],
    correctIndex: 1,
    explanation:
      'Lenders earn fixed interest rather than equity upside, so they prioritize steady cash flow, debt-service coverage, collateral, and risk controls.',
  },
  {
    id: 'bpd-q2-5',
    prompt:
      'Where should highly technical specifications, raw survey tables, and legal contracts be placed?',
    options: [
      'Inside the very first paragraph of the Executive Summary',
      'Deleted completely so nobody can verify assumptions',
      'In a cleanly indexed Appendix at the end of the plan',
      'Scattered randomly between financial charts',
    ],
    correctIndex: 2,
    explanation:
      'Placing dense supporting evidence in an indexed Appendix keeps the core narrative scannable while proving thoroughness to readers who want to verify the details.',
  },
];

export const BUSINESS_PLAN_QUIZ_3_ID = 'bpd-v1-q3';

export const BUSINESS_PLAN_QUIZ_3_META: QuizMetaConfig = {
  timeLimitMin: 20,
  passingGradePercent: 80,
  totalAttempts: 10,
  totalMarks: 5,
};

export const BUSINESS_PLAN_QUIZ_3_QUESTIONS: QuizQuestion[] = [
  {
    id: 'bpd-q3-1',
    prompt:
      'Which element is MOST essential for turning a vague tagline into a compelling value proposition?',
    options: [
      'Using buzzwords like "innovative" and "world-class"',
      'Specifying a clear target customer, urgent pain relieved, and measurable outcome',
      'Listing every internal software tool your team uses',
      'Claiming your product appeals equally to everyone worldwide',
    ],
    correctIndex: 1,
    explanation:
      'A persuasive value proposition names a specific buyer segment, clarifies the pain solved, quantifies the benefit, and contrasts against current alternatives.',
  },
  {
    id: 'bpd-q3-2',
    prompt:
      'When conducting primary customer interviews, which question best avoids polite hypothetical bias?',
    options: [
      '"Do you think our idea sounds awesome?"',
      '"Would you probably buy this next year if we built it?"',
      '"How did you handle and pay to solve this problem the last time it occurred?"',
      '"Would you recommend this to your friends?"',
    ],
    correctIndex: 2,
    explanation:
      'Asking about real past actions and actual spending reveals true urgency and willingness to pay instead of polite compliments.',
  },
  {
    id: 'bpd-q3-3',
    prompt:
      'Using the market sizing table below, what is the business’s realistic Year 3 SOM revenue?',
    dataTable: {
      title: 'Market Sizing Inputs (Bottom-Up)',
      columns: ['Input Metric', 'Value'],
      rows: [
        ['Metro Offices (TAM)', '10,000 firms'],
        ['Reachable Service Zone (SAM)', '4,000 firms'],
        ['Avg. Annual Contract Value', '€2,500 / yr'],
        ['3-Year Realistic Win Rate (of SAM)', '5%'],
      ],
      note: 'SOM = SAM Firms × Realistic Win Rate × Average Annual Contract Value.',
    },
    options: [
      '€250,000 / yr',
      '€500,000 / yr',
      '€1,250,000 / yr',
      '€10,000,000 / yr',
    ],
    correctIndex: 1,
    explanation:
      'SOM targets 5% of the 4,000 reachable SAM firms = 200 customers. Multiplied by €2,500 per year equals €500,000 / yr in realistic Year 3 SOM revenue.',
  },
  {
    id: 'bpd-q3-4',
    prompt:
      'Using the weighted Excel competitor scorecard below, what is Our Product’s weighted total score?',
    dataTable: {
      title: 'Excel Competitor Scorecard (SUMPRODUCT)',
      columns: ['Criterion', 'Weight', 'Our Product', 'Rival A'],
      rows: [
        ['Delivery Speed', '50%', '8 / 10', '6 / 10'],
        ['Price Value', '30%', '9 / 10', '5 / 10'],
        ['Customer Support', '20%', '7 / 10', '8 / 10'],
      ],
      note: 'Weighted Score = Σ (Weight × Score).',
    },
    options: ['7.6 / 10', '8.0 / 10', '8.1 / 10', '8.5 / 10'],
    correctIndex: 2,
    explanation:
      'Our Product scores (0.50 × 8) + (0.30 × 9) + (0.20 × 7) = 4.0 + 2.7 + 1.4 = 8.1 / 10, beating Rival A at 6.1 / 10.',
  },
  {
    id: 'bpd-q3-5',
    prompt:
      'In the Excel Market Insights template, why should editable assumptions (buyer counts, price, win rate) live in a dedicated blue-font inputs tab?',
    options: [
      'So charts, TAM/SAM/SOM calculations, and competitor scorecards update automatically without editing formulas',
      'Because Excel forbids running multiplication formulas on more than one sheet',
      'To hide pricing assumptions from potential investors and teammates',
      'To replace the need for conducting any primary customer interviews',
    ],
    correctIndex: 0,
    explanation:
      'Centralizing editable inputs in one tab keeps the entire Excel model dynamic, auditable, and effortless to scenario-test across pricing and market size.',
  },
];

export const BUSINESS_PLAN_QUIZ_4_ID = 'bpd-v1-q4';

export const BUSINESS_PLAN_QUIZ_4_META: QuizMetaConfig = {
  timeLimitMin: 20,
  passingGradePercent: 80,
  totalAttempts: 10,
  totalMarks: 5,
};

export const BUSINESS_PLAN_QUIZ_4_QUESTIONS: QuizQuestion[] = [
  {
    id: 'bpd-q4-1',
    prompt:
      'Using the driver-based revenue table below, what is the forecasted monthly revenue?',
    dataTable: {
      title: 'Monthly Revenue Drivers',
      columns: ['Driver', 'Monthly Value'],
      rows: [
        ['Qualified Leads', '1,200'],
        ['Lead-to-Customer Conversion', '5%'],
        ['Average Monthly Price (ARPU)', '€150'],
      ],
      note: 'Revenue = Qualified Leads × Conversion % × ARPU.',
    },
    options: ['€6,000', '€9,000', '€12,000', '€18,000'],
    correctIndex: 1,
    explanation:
      '1,200 leads × 5% conversion = 60 new paying customers. Multiply 60 customers × €150 ARPU = €9,000 forecasted monthly revenue.',
  },
  {
    id: 'bpd-q4-2',
    prompt:
      'Which expense is the clearest example of a VARIABLE cost rather than a fixed cost?',
    options: [
      'Monthly office lease rent',
      'Base accounting software subscription',
      'Payment gateway fees and shipping cost per unit sold',
      'Annual general liability insurance',
    ],
    correctIndex: 2,
    explanation:
      'Variable costs rise and fall directly with each sale or unit delivered, whereas fixed costs stay relatively constant over the near term.',
  },
  {
    id: 'bpd-q4-3',
    prompt:
      'Using the cost structure table below, how many units must sell each month to break even?',
    dataTable: {
      title: 'Monthly Cost & Pricing Schedule',
      columns: ['Metric', 'Amount'],
      rows: [
        ['Monthly Fixed Costs (OpEx)', '€18,000'],
        ['Selling Price per Unit', '€120'],
        ['Variable Cost per Unit (COGS)', '€70'],
      ],
      note: 'Break-Even Units = Fixed Costs ÷ (Unit Price − Variable Cost).',
    },
    options: ['150 units', '257 units', '360 units', '450 units'],
    correctIndex: 2,
    explanation:
      'Contribution margin per unit is €120 − €70 = €50. Dividing €18,000 fixed costs by €50 gives exactly 360 units/month to break even.',
  },
  {
    id: 'bpd-q4-4',
    prompt:
      'Based on the Month 1 cash flow table below, what is the net change in cash balance (ignoring taxes)?',
    dataTable: {
      title: 'Month 1 Cash Flow Snapshot',
      columns: ['Cash Line Item', 'Amount'],
      rows: [
        ['Cash Collected from Sales', '€22,000'],
        ['Supplier & Variable Payments', '−€9,000'],
        ['Fixed Operating Expenses', '−€11,000'],
        ['Equipment Purchase (CapEx)', '−€6,000'],
      ],
      note: 'Compare Operating Profit vs. actual Ending Cash impact after CapEx.',
    },
    options: ['+€2,000', '−€4,000', '−€2,000', '+€4,000'],
    correctIndex: 1,
    explanation:
      'Operating profit is +€2,000 (€22,000 − €9,000 − €11,000), but after spending €6,000 on equipment (CapEx), net cash actually drops by −€4,000.',
  },
  {
    id: 'bpd-q4-5',
    prompt:
      'When expanding financial feasibility in Excel, what is standard color-coding hygiene for model clarity?',
    options: [
      'Red for revenue, yellow for formulas, purple for headers',
      'Blue for hardcoded inputs, black for same-sheet formulas, green for cross-tab links',
      'White text on light backgrounds for all sensitive assumptions',
      'Random colors per cell so reviewers check each row manually',
    ],
    correctIndex: 1,
    explanation:
      'Color-coding inputs (blue), same-sheet formulas (black), and cross-sheet links (green) lets any reviewer audit assumptions in seconds.',
  },
];

export const BUSINESS_PLAN_QUIZ_5_ID = 'bpd-v1-q5';

export const BUSINESS_PLAN_QUIZ_5_META: QuizMetaConfig = {
  timeLimitMin: 20,
  passingGradePercent: 80,
  totalAttempts: 10,
  totalMarks: 5,
};

export const BUSINESS_PLAN_QUIZ_5_QUESTIONS: QuizQuestion[] = [
  {
    id: 'bpd-q5-1',
    prompt:
      'What makes a marketing plan genuinely integrated with a company’s overall business strategy?',
    options: [
      'Running campaigns on every available social platform simultaneously',
      'Connecting every channel, message, and budget directly to measurable revenue, margin, and retention goals',
      'Setting the ad budget independently from financial projections and cash runway',
      'Measuring campaign success purely by total impressions and follower count',
    ],
    correctIndex: 1,
    explanation:
      'Integrated marketing links channel investments straight to strategic goals such as qualified leads, average order value, CAC payback, and customer retention.',
  },
  {
    id: 'bpd-q5-2',
    prompt:
      'Using the monthly acquisition table below, what is the Customer Acquisition Cost (CAC)?',
    dataTable: {
      title: 'Monthly Acquisition Cost Breakdown',
      columns: ['Line Item', 'Value'],
      rows: [
        ['Paid Advertising Spend', '€6,000'],
        ['Marketing Salaries & Tools', '€4,000'],
        ['New Paying Customers Acquired', '80 customers'],
      ],
      note: 'CAC = (Ad Spend + Marketing Salaries & Tools) ÷ New Customers.',
    },
    options: ['€75', '€100', '€125', '€200'],
    correctIndex: 2,
    explanation:
      'Total sales and marketing spend is €6,000 + €4,000 = €10,000. Divided by 80 new customers gives a CAC of €125 per customer.',
  },
  {
    id: 'bpd-q5-3',
    prompt:
      'Using the unit-economics table below, what is the company’s LTV : CAC ratio?',
    dataTable: {
      title: 'Customer Unit Economics',
      columns: ['Metric', 'Value'],
      rows: [
        ['Avg. Monthly Revenue / Customer', '€60'],
        ['Gross Margin %', '80%'],
        ['Avg. Customer Lifespan', '20 months'],
        ['Customer Acquisition Cost (CAC)', '€240'],
      ],
      note: 'LTV = Monthly Revenue × Gross Margin % × Lifespan (months).',
    },
    options: ['2.0 : 1', '3.2 : 1', '4.0 : 1', '5.0 : 1'],
    correctIndex: 2,
    explanation:
      'Monthly gross profit is €60 × 80% = €48. Over 20 months, LTV = €48 × 20 = €960. Dividing €960 by €240 CAC equals a healthy 4.0 : 1 ratio.',
  },
  {
    id: 'bpd-q5-4',
    prompt:
      'Based on the channel performance table below, which channel delivers the lowest CAC — and what is it?',
    dataTable: {
      title: '30-Day Channel Performance Comparison',
      columns: ['Channel', 'Monthly Spend', 'Leads', 'New Customers'],
      rows: [
        ['Email Nurture', '€1,200', '200', '24'],
        ['Search Ads', '€3,000', '250', '30'],
        ['Paid Social', '€4,000', '500', '25'],
      ],
      note: 'Channel CAC = Monthly Spend ÷ New Customers.',
    },
    options: [
      'Email Nurture at €50 / customer',
      'Search Ads at €100 / customer',
      'Paid Social at €160 / customer',
      'Email Nurture at €120 / customer',
    ],
    correctIndex: 0,
    explanation:
      'Email Nurture costs €1,200 ÷ 24 = €50 per customer, beating Search Ads (€100) and Paid Social (€160).',
  },
  {
    id: 'bpd-q5-5',
    prompt:
      'When refining a full-funnel marketing strategy every 30 days, what is the smartest FIRST step before increasing top-of-funnel ad spend?',
    options: [
      'Double the budget on the highest-cost channel immediately',
      'Diagnose and fix leaks in landing-page conversion, sales follow-up, and early customer retention',
      'Stop measuring CAC and focus exclusively on website pageviews',
      'Remove all pricing and proof elements from product pages',
    ],
    correctIndex: 1,
    explanation:
      'Fixing conversion and retention bottlenecks multiplies the return of every future ad euro, whereas scaling into a leaky funnel wastes cash.',
  },
];

export const BUSINESS_PLAN_QUIZ_6_ID = 'bpd-v1-q6';

export const BUSINESS_PLAN_QUIZ_6_META: QuizMetaConfig = {
  timeLimitMin: 20,
  passingGradePercent: 80,
  totalAttempts: 10,
  totalMarks: 5,
};

export const BUSINESS_PLAN_QUIZ_6_QUESTIONS: QuizQuestion[] = [
  {
    id: 'bpd-q6-1',
    prompt:
      'Why do modern investors and lenders evaluate sustainability metrics inside a business plan?',
    options: [
      'Sustainability only matters for charitable non-profit organizations',
      'Well-executed ESG practices lower operating waste, regulatory exposure, and cost of capital while strengthening retention',
      'ESG reporting replaces the need for financial statements and cash flow forecasts',
      'Investors prefer companies that hide supply-chain risks until after IPO',
    ],
    correctIndex: 1,
    explanation:
      'Measurable sustainability initiatives directly strengthen unit economics, reduce regulatory penalties, improve loyalty, and unlock lower-cost financing.',
  },
  {
    id: 'bpd-q6-2',
    prompt:
      'Using the emissions reduction table below, how many total tonnes of CO₂e are saved per year?',
    dataTable: {
      title: 'Annual Carbon Footprint Reduction Plan',
      columns: ['Emission Source', 'Baseline (tCO₂e)', 'Target Cut %'],
      rows: [
        ['Electricity & Facilities', '120 tCO₂e', '30%'],
        ['Delivery Fleet Routes', '80 tCO₂e', '25%'],
      ],
      note: 'Total Savings = Σ (Baseline Emissions × Target Cut %).',
    },
    options: ['44 tCO₂e', '50 tCO₂e', '56 tCO₂e', '64 tCO₂e'],
    correctIndex: 2,
    explanation:
      'Electricity saves 120 × 30% = 36 tCO₂e, and fleet routing saves 80 × 25% = 20 tCO₂e. Together, that totals 56 tCO₂e saved annually.',
  },
  {
    id: 'bpd-q6-3',
    prompt:
      'Based on the green investment table below, what is the simple payback period for the solar and LED upgrade?',
    dataTable: {
      title: 'Green Equipment CapEx & Annual Savings',
      columns: ['Financial Item', 'Amount'],
      rows: [
        ['Upfront Upgrade Cost (CapEx)', '€45,000'],
        ['Annual Electricity Savings', '€12,000 / yr'],
        ['Annual Maintenance Savings', '€3,000 / yr'],
      ],
      note: 'Payback Period = Upfront Cost ÷ Total Annual Savings.',
    },
    options: ['2.0 years', '3.0 years', '3.75 years', '4.5 years'],
    correctIndex: 1,
    explanation:
      'Total annual savings equal €12,000 + €3,000 = €15,000 per year. Dividing €45,000 upfront cost by €15,000 gives an exact 3.0-year payback period.',
  },
  {
    id: 'bpd-q6-4',
    prompt:
      'Using the weighted ESG supplier scorecard below, what is Supplier A’s weighted total score?',
    dataTable: {
      title: 'Weighted ESG Supplier Scorecard',
      columns: ['ESG Pillar', 'Weight', 'Supplier A', 'Supplier B'],
      rows: [
        ['Environmental', '50%', '8 / 10', '6 / 10'],
        ['Social & Fair Labor', '30%', '7 / 10', '9 / 10'],
        ['Governance & Ethics', '20%', '9 / 10', '5 / 10'],
      ],
      note: 'Weighted Score = Σ (Weight × Score).',
    },
    options: ['6.7 / 10', '7.5 / 10', '7.9 / 10', '8.0 / 10'],
    correctIndex: 2,
    explanation:
      'Supplier A scores (0.50 × 8) + (0.30 × 7) + (0.20 × 9) = 4.0 + 2.1 + 1.8 = 7.9 / 10, ahead of Supplier B at 6.7 / 10.',
  },
  {
    id: 'bpd-q6-5',
    prompt:
      'Which statement best protects a business against accusations of "greenwashing"?',
    options: [
      'Calling every product "100% green and eco-friendly" without publishing supporting data',
      'Replacing vague slogans with exact, audited metrics and transparently disclosing remaining gaps',
      'Keeping supplier labor standards and packaging materials strictly confidential',
      'Using green packaging imagery without changing manufacturing practices',
    ],
    correctIndex: 1,
    explanation:
      'Specific numbers backed by independent audits and honest reporting of progress build credible trust and eliminate misleading claims.',
  },
];

export const BUSINESS_PLAN_QUIZ_7_ID = 'bpd-v1-q7';

export const BUSINESS_PLAN_QUIZ_7_META: QuizMetaConfig = {
  timeLimitMin: 20,
  passingGradePercent: 80,
  totalAttempts: 10,
  totalMarks: 5,
};

export const BUSINESS_PLAN_QUIZ_7_QUESTIONS: QuizQuestion[] = [
  {
    id: 'bpd-q7-1',
    prompt:
      'Why does addressing realistic risks openly strengthen a business plan for investors and lenders?',
    options: [
      'It proves the business faces no real threats or competition',
      'It demonstrates disciplined preparation, realistic downside planning, and lower execution blind spots',
      'It removes the need for cash flow forecasts or insurance coverage',
      'It guarantees zero unexpected costs during the first five years',
    ],
    correctIndex: 1,
    explanation:
      'Every venture carries uncertainty; transparently identifying threats alongside budgeted mitigations signals mature, trustworthy leadership.',
  },
  {
    id: 'bpd-q7-2',
    prompt:
      'Using the risk scoring table below (Score = Likelihood × Impact), which risk has the highest priority score?',
    dataTable: {
      title: 'Risk Register Priority Scores (1–5 Scale)',
      columns: ['Risk Event', 'Likelihood', 'Impact'],
      rows: [
        ['Cloud Server Outage', '3', '5'],
        ['Key Supplier Delay', '4', '4'],
        ['FX Rate Fluctuation', '3', '3'],
        ['Minor Office Leak', '2', '2'],
      ],
      note: 'Priority Score = Likelihood × Impact (max 25).',
    },
    options: [
      'Cloud Server Outage (15)',
      'Key Supplier Delay (16)',
      'FX Rate Fluctuation (9)',
      'Minor Office Leak (4)',
    ],
    correctIndex: 1,
    explanation:
      'Key Supplier Delay scores 4 × 4 = 16, ranking above Cloud Server Outage (15), FX Rate Fluctuation (9), and Minor Office Leak (4).',
  },
  {
    id: 'bpd-q7-3',
    prompt:
      'Using the risk exposure table below, what is the annual Expected Monetary Loss?',
    dataTable: {
      title: 'Expected Loss Exposure Calculation',
      columns: ['Input Metric', 'Value'],
      rows: [
        ['Potential Financial Loss (if triggered)', '€80,000'],
        ['Annual Probability of Occurrence', '15%'],
      ],
      note: 'Expected Monetary Loss = Probability % × Potential Financial Loss.',
    },
    options: ['€8,000', '€12,000', '€16,000', '€20,000'],
    correctIndex: 1,
    explanation:
      'Multiplying €80,000 potential loss by a 15% annual probability gives an expected monetary loss of €12,000 per year.',
  },
  {
    id: 'bpd-q7-4',
    prompt:
      'Based on the mitigation cost-benefit table below, what is the Net Annual Benefit of implementing the control?',
    dataTable: {
      title: 'Mitigation Control ROI Check (Annual)',
      columns: ['Line Item', 'Amount'],
      rows: [
        ['Unmitigated Expected Annual Loss', '€25,000'],
        ['Residual Expected Loss (After Control)', '€5,000'],
        ['Annual Cost of Mitigation Control', '€6,000'],
      ],
      note: 'Net Benefit = (Unmitigated Loss − Residual Loss) − Control Cost.',
    },
    options: ['+€14,000', '+€19,000', '+€20,000', '−€1,000'],
    correctIndex: 0,
    explanation:
      'The control avoids €20,000 of expected loss (€25,000 − €5,000). Subtracting the €6,000 annual control cost yields a +€14,000 net benefit.',
  },
  {
    id: 'bpd-q7-5',
    prompt:
      'A small business buys cyber-liability insurance to cover rare, catastrophic data-breach losses. Which risk response strategy is this?',
    options: [
      'Avoid',
      'Reduce',
      'Transfer',
      'Accept',
    ],
    correctIndex: 2,
    explanation:
      'Purchasing insurance or shifting liability through vendor SLAs transfers part of the financial downside to a third party.',
  },
];

export const BUSINESS_PLAN_QUIZ_8_ID = 'bpd-v1-q8';

export const BUSINESS_PLAN_QUIZ_8_META: QuizMetaConfig = {
  timeLimitMin: 20,
  passingGradePercent: 80,
  totalAttempts: 10,
  totalMarks: 5,
};

export const BUSINESS_PLAN_QUIZ_8_QUESTIONS: QuizQuestion[] = [
  {
    id: 'bpd-q8-1',
    prompt:
      'Which approach makes a pitch presentation slide immediately clearer for busy executives and investors?',
    options: [
      'Copying four dense paragraphs of the business plan onto every slide',
      'Using an action headline showing the takeaway alongside one clean visual or key metric',
      'Hiding pricing, traction, and funding ask until an email two weeks later',
      'Using the exact same slide order and tone regardless of audience type',
    ],
    correctIndex: 1,
    explanation:
      'Action headlines (e.g., "Retention hit 94% in Q3") paired with a single crisp chart or metric let decision-makers absorb insights in seconds.',
  },
  {
    id: 'bpd-q8-2',
    prompt:
      'Using the Use-of-Funds slide table below, how many euros are allocated to Sales & Marketing?',
    dataTable: {
      title: 'Seed Funding Ask & Allocation',
      columns: ['Category', 'Share of Ask'],
      rows: [
        ['Total Funding Ask', '€500,000'],
        ['Product & Engineering', '45%'],
        ['Sales & Marketing', '35%'],
        ['Operations & Cash Buffer', '20%'],
      ],
      note: 'Allocation (€) = Total Funding Ask × Category Share %.',
    },
    options: ['€100,000', '€150,000', '€175,000', '€225,000'],
    correctIndex: 2,
    explanation:
      '35% of €500,000 equals €175,000 allocated to Sales & Marketing (€225,000 goes to Product, €100,000 to Operations & Buffer).',
  },
  {
    id: 'bpd-q8-3',
    prompt:
      'Based on the pitch timing table below, how many minutes remain for live Q&A?',
    dataTable: {
      title: '20-Minute Investor Pitch Slot Breakdown',
      columns: ['Segment', 'Planned Time'],
      rows: [
        ['Total Meeting Slot', '20 min'],
        ['Opening & Hook', '2 min'],
        ['Problem, Solution & Market', '5 min'],
        ['Model, Traction & Financials', '5 min'],
        ['Team & Funding Ask', '2 min'],
      ],
      note: 'Remaining Q&A = Total Meeting Slot − Planned Presentation Minutes.',
    },
    options: ['4 minutes', '5 minutes', '6 minutes', '8 minutes'],
    correctIndex: 2,
    explanation:
      'Planned speaking time totals 2 + 5 + 5 + 2 = 14 minutes, leaving exactly 6 minutes (30% of the meeting) for live Q&A.',
  },
  {
    id: 'bpd-q8-4',
    prompt:
      'Using the valuation table below, what equity percentage does the new investor receive after investing?',
    dataTable: {
      title: 'Financing Round Snapshot',
      columns: ['Term', 'Value'],
      rows: [
        ['Pre-Money Valuation', '€2,000,000'],
        ['New Investor Capital (Ask)', '€500,000'],
      ],
      note: 'Post-Money = Pre-Money + New Investment. Investor Equity % = Investment ÷ Post-Money.',
    },
    options: ['15%', '20%', '25%', '33%'],
    correctIndex: 1,
    explanation:
      'Post-money valuation equals €2,000,000 + €500,000 = €2,500,000. Dividing €500,000 by €2,500,000 yields exactly 20% equity.',
  },
  {
    id: 'bpd-q8-5',
    prompt:
      'What is the best response during Q&A when an investor asks for a detailed metric you do not recall with certainty?',
    options: [
      'Guess a flattering estimate quickly so you appear confident',
      'Change the topic back to your logo and brand vision',
      'Acknowledge it honestly and promise to verify and follow up promptly with the exact figure',
      'Tell the investor that financial details do not matter at this stage',
    ],
    correctIndex: 2,
    explanation:
      'Bluffing destroys credibility during due diligence; owning an unknown and following up swiftly with accurate data builds lasting trust.',
  },
];

export const BUSINESS_PLAN_QUIZZES: Record<
  string,
  { meta: QuizMetaConfig; questions: QuizQuestion[] }
> = {
  [BUSINESS_PLAN_QUIZ_1_ID]: {
    meta: BUSINESS_PLAN_QUIZ_1_META,
    questions: BUSINESS_PLAN_QUIZ_1_QUESTIONS,
  },
  [BUSINESS_PLAN_QUIZ_2_ID]: {
    meta: BUSINESS_PLAN_QUIZ_2_META,
    questions: BUSINESS_PLAN_QUIZ_2_QUESTIONS,
  },
  [BUSINESS_PLAN_QUIZ_3_ID]: {
    meta: BUSINESS_PLAN_QUIZ_3_META,
    questions: BUSINESS_PLAN_QUIZ_3_QUESTIONS,
  },
  [BUSINESS_PLAN_QUIZ_4_ID]: {
    meta: BUSINESS_PLAN_QUIZ_4_META,
    questions: BUSINESS_PLAN_QUIZ_4_QUESTIONS,
  },
  [BUSINESS_PLAN_QUIZ_5_ID]: {
    meta: BUSINESS_PLAN_QUIZ_5_META,
    questions: BUSINESS_PLAN_QUIZ_5_QUESTIONS,
  },
  [BUSINESS_PLAN_QUIZ_6_ID]: {
    meta: BUSINESS_PLAN_QUIZ_6_META,
    questions: BUSINESS_PLAN_QUIZ_6_QUESTIONS,
  },
  [BUSINESS_PLAN_QUIZ_7_ID]: {
    meta: BUSINESS_PLAN_QUIZ_7_META,
    questions: BUSINESS_PLAN_QUIZ_7_QUESTIONS,
  },
  [BUSINESS_PLAN_QUIZ_8_ID]: {
    meta: BUSINESS_PLAN_QUIZ_8_META,
    questions: BUSINESS_PLAN_QUIZ_8_QUESTIONS,
  },
};
