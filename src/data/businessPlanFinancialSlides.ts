import type { BusinessPlanIntroSlide } from './businessPlanIntroSlides';

export const BUSINESS_PLAN_FINANCIAL_SLIDESHOW_ID = 'bpd-v1-l4';

export const BUSINESS_PLAN_FINANCIAL_SLIDES: BusinessPlanIntroSlide[] = [
  {
    id: 'bpd-fin-s1',
    slideNumber: 1,
    sectionLabel: 'Module 1 · Lesson 4',
    layout: 'title',
    title: 'Financial Projections and Feasibility Analysis',
    subtitle: 'Business plan Development - V1',
    accentNote: 'Forecast revenue, separate fixed from variable costs, and stress-test viability in Excel.',
    artKey: 'execution',
    estimatedSec: 28,
    narration:
      'Welcome to Financial Projections and Feasibility Analysis. In this lesson, we turn your market insights into believable numbers that investors, banks, and your leadership team can trust. Following our Content Index, we will cover the class overview, recap feasibility insights from Module three point five, build advanced revenue forecasts, estimate fixed and variable costs, expand financial feasibility with Excel, review key takeaways, and finish with your assignment.',
  },
  {
    id: 'bpd-fin-s2',
    slideNumber: 2,
    sectionLabel: 'Overview',
    layout: 'index',
    title: 'Content Index',
    estimatedSec: 25,
    indexItems: [
      'Class Overview',
      'Building on Feasibility Insights (Recap from Module 3.5)',
      'Advanced Revenue Forecasting',
      'Estimating Fixed and Variable Costs',
      'Expanding Financial Feasibility with Excel',
      'Key Takeaways',
      'Assignment',
    ],
    indexJumpMap: [2, 3, 4, 5, 6, 8, 9],
    narration:
      'Here is our seven-part Content Index. One, Class Overview. Two, Building on Feasibility Insights, recapping Module three point five. Three, Advanced Revenue Forecasting. Four, Estimating Fixed and Variable Costs. Five, Expanding Financial Feasibility with Excel. Six, Key Takeaways. And seven, Assignment. Let us dive right in.',
  },
  {
    id: 'bpd-fin-s3',
    slideNumber: 3,
    sectionLabel: 'Section 1',
    layout: 'split-bullets',
    title: 'Class Overview',
    subtitle: 'Financial Projections & Feasibility',
    artKey: 'execution',
    estimatedSec: 32,
    bulletItems: [
      {
        tag: 'RECAP',
        label: 'Anchor in Feasibility',
        detail: 'Carry forward validated market size, pricing tiers, and capacity constraints from Module 3.5.',
      },
      {
        tag: 'MODEL',
        label: 'Forecast Revenue & Costs',
        detail: 'Build driver-based top-line projections paired with disciplined fixed and variable cost structures.',
      },
      {
        tag: 'STRESS',
        label: 'Excel Feasibility Scenarios',
        detail: 'Evaluate break-even timing, cash trough, and sensitivity across Conservative, Base, and Upside cases.',
      },
    ],
    narration:
      'In our Class Overview, remember that financial projections are simply your strategy expressed in numbers. First, we anchor on feasibility insights carried forward from Module three point five. Next, we build driver-based revenue forecasts and carefully separate fixed from variable costs so gross margin and break-even math stay exact. Finally, we expand everything inside Excel to test Conservative, Base, and Upside scenarios before running into cash surprises.',
  },
  {
    id: 'bpd-fin-s4',
    slideNumber: 4,
    sectionLabel: 'Section 2',
    layout: 'matrix',
    title: 'Building on Feasibility Insights (Recap from Module 3.5)',
    subtitle: 'Verify that your business passes all four feasibility gates before scaling financial projections.',
    estimatedSec: 35,
    matrixCells: [
      {
        title: 'Market Feasibility',
        audience: 'Demand',
        focus: 'Validated SOM buyer count, willingness to pay, and repeatable acquisition channels.',
      },
      {
        title: 'Technical & Operational',
        audience: 'Delivery',
        focus: 'Production capacity, fulfillment partners, software stack, and realistic team bandwidth.',
      },
      {
        title: 'Economic Viability',
        audience: 'Margins',
        focus: 'Positive unit contribution margin so each incremental sale helps pay fixed overhead.',
      },
      {
        title: 'Go / No-Go Threshold',
        audience: 'Decision',
        focus: 'Clear criteria for proceeding, pivoting pricing, trimming scope, or pausing launch.',
      },
    ],
    narration:
      'Section two recaps Building on Feasibility Insights from Module three point five. Before forecasting three years of revenue, check four feasibility gates. Market feasibility confirms real buyers and repeatable demand. Technical and operational feasibility verify you can actually deliver at target volume. Economic viability ensures every sale earns a positive contribution margin after direct costs. And your Go or No-Go threshold defines upfront what metric requires a pivot instead of throwing good cash after bad.',
  },
  {
    id: 'bpd-fin-s5',
    slideNumber: 5,
    sectionLabel: 'Section 3',
    layout: 'concept',
    title: 'Advanced Revenue Forecasting',
    subtitle: 'Move beyond flat percentage growth with driver-based, multi-stream revenue modeling.',
    artKey: 'blueprint',
    estimatedSec: 38,
    bulletItems: [
      {
        label: 'Driver-Based Equation',
        detail: 'Leads × Conversion % × Average Revenue per User (ARPU) × Retention Rate.',
      },
      {
        label: 'Multiple Revenue Streams',
        detail: 'Separate recurring subscriptions, one-time setup fees, services, or upsells into distinct rows.',
      },
      {
        label: 'Seasonality & Ramp Time',
        detail: 'Model slower early months, hiring lag, holiday dips, and realistic sales cycles.',
      },
      {
        label: 'Three-Scenario Forecasting',
        detail: 'Present Conservative (downside), Base (expected), and Upside cases side by side.',
      },
    ],
    accentNote: 'Rule of thumb: Never grow revenue faster than your sales team, marketing budget, or supply capacity allow.',
    dataTable: {
      title: 'Driver-Based Monthly Revenue Scenarios',
      columns: ['Scenario', 'Leads / Mo', 'Conv. %', 'ARPU', 'Mo. Revenue'],
      rows: [
        ['Conservative', '1,000', '3.0%', '€120', '€3,600'],
        ['Base Case', '1,500', '4.0%', '€150', '€9,000'],
        ['Upside', '2,000', '5.0%', '€180', '€18,000'],
      ],
      note: 'Formula: Leads × Conversion % × ARPU = Monthly Revenue.',
    },
    narration:
      'Section three tackles Advanced Revenue Forecasting. Avoid typing arbitrary monthly growth percentages like twenty percent forever. Instead, build a driver-based model: leads multiplied by conversion rate, times average revenue per user, adjusted for customer retention. Split each revenue stream — such as recurring plans, setup fees, and add-ons — into its own row. Reflect real-world seasonality and ramp time, and always present Conservative, Base, and Upside scenarios so decision-makers see you planned for uncertainty.',
  },
  {
    id: 'bpd-fin-s6',
    slideNumber: 6,
    sectionLabel: 'Section 4',
    layout: 'matrix',
    title: 'Estimating Fixed and Variable Costs',
    subtitle: 'Separating cost behavior exposes your true gross margin and exact break-even volume.',
    estimatedSec: 36,
    matrixCells: [
      {
        title: 'Fixed Costs (OpEx)',
        audience: 'Constant',
        focus: 'Core salaries, office rent, insurance, base software licenses, and accounting retainers.',
      },
      {
        title: 'Variable Costs (COGS)',
        audience: 'Per Unit',
        focus: 'Raw materials, packaging, shipping, payment gateway fees, cloud usage, and sales commissions.',
      },
      {
        title: 'Contribution Margin',
        audience: 'Formula',
        focus: 'Unit Price − Variable Cost per Unit. Measures cash left from each sale to pay overhead.',
      },
      {
        title: 'Break-Even Point',
        audience: 'Threshold',
        focus: 'Total Fixed Costs ÷ Contribution Margin per Unit = exact monthly units needed to break even.',
      },
    ],
    dataTable: {
      title: 'Worked Break-Even Example (Monthly)',
      columns: ['Fixed Costs', 'Unit Price', 'Variable Cost', 'Margin / Unit', 'Break-Even'],
      rows: [['€12,000', '€100', '€40', '€60', '200 units']],
    },
    narration:
      'In section four, we focus on Estimating Fixed and Variable Costs. Fixed costs remain roughly stable regardless of sales volume — think core salaries, rent, insurance, and base software. Variable costs rise and fall with every unit sold, including materials, shipping, payment fees, and commissions. Subtracting variable cost per unit from your selling price gives your contribution margin. Divide total fixed costs by that contribution margin to uncover your exact break-even point — the single number every lender and founder must know cold.',
  },
  {
    id: 'bpd-fin-s7',
    slideNumber: 7,
    sectionLabel: 'Section 5 · Part A',
    layout: 'template',
    title: 'Expanding Financial Feasibility with Excel',
    subtitle: 'Build a linked 6-tab workbook where one assumption change updates every statement.',
    estimatedSec: 40,
    templateRows: [
      {
        section: 'Tab 1 · Assumptions & Drivers',
        purpose: 'Blue inputs: pricing, conversion %, churn, salaries & tax',
        length: 'Control panel',
      },
      {
        section: 'Tab 2 · Revenue Forecast',
        purpose: 'Monthly Year 1–3 units × price linked to Tab 1 drivers',
        length: '36 months',
      },
      {
        section: 'Tab 3 · Fixed & Variable Costs',
        purpose: 'COGS per unit, payroll schedule, OpEx & marketing spend',
        length: 'Auto-scaled',
      },
      {
        section: 'Tab 4 · 3-Year P&L Statement',
        purpose: 'Revenue − COGS = Gross Profit − OpEx = EBITDA & Net',
        length: 'Annual + Mo.',
      },
      {
        section: 'Tab 5 · Cash Flow & Runway',
        purpose: 'Track payment timing, capex, working capital & cash trough',
        length: 'Survival view',
      },
      {
        section: 'Tab 6 · Break-Even & Sensitivity',
        purpose: 'Data tables testing price ±10%, churn +2%, & volume −20%',
        length: 'Decision view',
      },
    ],
    narration:
      'Section five shows how to expand financial feasibility inside Excel using six linked tabs. Tab one is your control panel of editable blue-font inputs. Tab two builds a thirty-six-month revenue forecast directly from those drivers. Tab three separates variable costs per unit from fixed operating expenses and payroll. Tab four rolls everything into your three-year Profit and Loss statement. Tab five tracks real cash flow and runway, catching timing gaps even when a company looks profitable on paper. And Tab six runs break-even charts and sensitivity tests.',
  },
  {
    id: 'bpd-fin-s8',
    slideNumber: 8,
    sectionLabel: 'Section 5 · Part B',
    layout: 'pillars',
    title: 'Excel Hygiene & Sensitivity Stress-Testing',
    subtitle: 'Avoid hidden spreadsheet errors and prove your model survives downside surprises.',
    estimatedSec: 34,
    bulletItems: [
      {
        tag: 'HYGIENE',
        label: 'Color-Code Inputs vs. Formulas',
        detail: 'Blue text for hardcoded inputs, black for same-sheet formulas, green for cross-tab links.',
      },
      {
        tag: 'CASH',
        label: 'Find Your Lowest Cash Point',
        detail: 'Identify the exact month with the deepest cash trough so you raise capital before running dry.',
      },
      {
        tag: 'TEST',
        label: 'Run Downside Shock Tests',
        detail: 'Test −20% sales volume, +15% supplier cost, or delayed client payments to quantify buffer needs.',
      },
    ],
    narration:
      'Two habits separate amateur spreadsheets from executive-grade Excel models. First, keep strict formula hygiene: blue font for inputs, black for same-sheet formulas, and green for cross-tab links — never bury numbers inside formulas. Second, stress-test cash survival. Run a downside shock such as twenty percent slower sales, fifteen percent higher supplier costs, or delayed customer invoices so you spot your lowest cash month early and size your funding buffer wisely.',
  },
  {
    id: 'bpd-fin-s9',
    slideNumber: 9,
    sectionLabel: 'Section 6',
    layout: 'takeaways',
    title: 'Key Takeaways',
    subtitle: 'Five financial discipline rules before presenting numbers to stakeholders.',
    estimatedSec: 30,
    bulletItems: [
      {
        tag: '01',
        label: 'Tie forecasts back to feasibility proof',
        detail: 'Every spreadsheet assumption should trace to market research or operational reality.',
      },
      {
        tag: '02',
        label: 'Use driver-based revenue equations',
        detail: 'Show leads, conversion, pricing, and retention — not arbitrary growth percentages.',
      },
      {
        tag: '03',
        label: 'Separate fixed from variable costs cleanly',
        detail: 'Clear cost behavior unlocks accurate gross margin and break-even calculations.',
      },
      {
        tag: '04',
        label: 'Profit does not equal cash in the bank',
        detail: 'Always model payment delays, inventory, and capex inside your Cash Flow tab.',
      },
      {
        tag: '05',
        label: 'Stress-test with Conservative & Downside cases',
        detail: 'Investors trust founders who quantify risk and know their exact runway.',
      },
    ],
    narration:
      'Let us recap our five key takeaways. One, tie every financial forecast directly to your feasibility insights. Two, build driver-based revenue equations rather than flat growth percentages. Three, separate fixed and variable costs cleanly to calculate exact contribution margin and break-even volume. Four, remember that accounting profit is not cash in the bank — always inspect your Cash Flow tab. And five, stress-test your Excel workbook with Conservative and Downside scenarios.',
  },
  {
    id: 'bpd-fin-s10',
    slideNumber: 10,
    sectionLabel: 'Section 7',
    layout: 'assignment',
    title: 'Assignment',
    subtitle: 'Complete Your Excel Financial Feasibility Pack',
    assignmentPrompt:
      'Complete these six modeling milestones inside your Excel feasibility workbook before starting Quiz 4.',
    estimatedSec: 30,
    checklist: [
      'Feasibility Recap Box: Confirm all 4 Go/No-Go gates from Module 3.5.',
      'Driver-Based Revenue Tab: Build Leads × Conversion × ARPU across 12 months.',
      'Fixed vs. Variable Schedule: Classify every expense and verify gross margin %.',
      'Break-Even Formula: Calculate exact monthly units and revenue to hit zero profit.',
      'Cash Runway Check: Highlight your lowest cash month and required funding buffer.',
      'Sensitivity Test: Add a Conservative case (−20% volume) linked to Tab 1 inputs.',
    ],
    narration:
      'Your assignment for this lesson is to finish your Excel Financial Feasibility Pack. Confirm your four feasibility gates from Module three point five, build a twelve-month driver-based revenue tab, classify every expense into fixed or variable costs, calculate your exact break-even point, highlight your lowest cash month and funding buffer, and add one Conservative scenario testing twenty percent lower sales volume. Once this video completes, Quiz Four will unlock automatically. Thanks for watching!',
  },
];
