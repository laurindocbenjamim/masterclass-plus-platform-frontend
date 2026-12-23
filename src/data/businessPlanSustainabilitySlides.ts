import type { BusinessPlanIntroSlide } from './businessPlanIntroSlides';

export const BUSINESS_PLAN_SUSTAINABILITY_SLIDESHOW_ID = 'bpd-v1-l6';

export const BUSINESS_PLAN_SUSTAINABILITY_SLIDES: BusinessPlanIntroSlide[] = [
  {
    id: 'bpd-sus-s1',
    slideNumber: 1,
    sectionLabel: 'Module 1 · Lesson 6',
    layout: 'title',
    title: 'Sustainability and Ethical Considerations',
    subtitle: 'Business plan Development - V1',
    accentNote: 'Build resilient, compliant, and trusted businesses that win customers and capital.',
    artKey: 'blueprint',
    estimatedSec: 28,
    narration:
      'Welcome to Sustainability and Ethical Considerations. Modern investors, regulators, and buyers increasingly evaluate how a company makes money — not just how much. Following our Content Index, we will cover the Class Overview, the role of sustainability in business success, ethical decision-making frameworks, practical tools for embedding sustainability and ethics, key takeaways, and your assignment.',
  },
  {
    id: 'bpd-sus-s2',
    slideNumber: 2,
    sectionLabel: 'Overview',
    layout: 'index',
    title: 'Content Index',
    estimatedSec: 24,
    indexItems: [
      'Class Overview',
      'The Role of Sustainability in Business Success',
      'Ethical Decision-Making in Business',
      'Practical Tools for Incorporating Sustainability and Ethics',
      'Key Takeaways',
      'Assignment',
    ],
    indexJumpMap: [2, 3, 5, 6, 8, 9],
    narration:
      'Here is our six-part Content Index. One, Class Overview. Two, The Role of Sustainability in Business Success. Three, Ethical Decision-Making in Business. Four, Practical Tools for Incorporating Sustainability and Ethics. Five, Key Takeaways. And six, Assignment. Let us begin.',
  },
  {
    id: 'bpd-sus-s3',
    slideNumber: 3,
    sectionLabel: 'Section 1',
    layout: 'split-bullets',
    title: 'Class Overview',
    subtitle: 'Sustainability & Ethics',
    artKey: 'blueprint',
    estimatedSec: 31,
    bulletItems: [
      {
        tag: 'VALUE',
        label: 'Profit Meets Resilience',
        detail: 'Cut energy waste, reduce supply risks, and unlock preferential financing and loyal buyers.',
      },
      {
        tag: 'ETHICS',
        label: 'Principled Choices',
        detail: 'Establish transparent standards for pricing, data privacy, labor practices, and marketing claims.',
      },
      {
        tag: 'TOOLS',
        label: 'Measurable ESG Tracking',
        detail: 'Use weighted scorecards, materiality maps, and payback math inside your business plan.',
      },
    ],
    narration:
      'In our Class Overview, we frame sustainability and ethics across three lenses. First, value creation: sustainable operations routinely cut waste, strengthen supply resilience, and improve access to capital. Second, ethical governance: clear rules protect trust across data privacy, fair labor, and honest marketing. Third, practical measurement tools like E S G scorecards and payback analysis keep every promise verifiable inside your plan.',
  },
  {
    id: 'bpd-sus-s4',
    slideNumber: 4,
    sectionLabel: 'Section 2 · Part A',
    layout: 'concept',
    title: 'The Role of Sustainability in Business Success',
    subtitle: 'Well-designed sustainability programs strengthen unit economics, retention, and long-term valuation.',
    artKey: 'execution',
    estimatedSec: 37,
    bulletItems: [
      {
        label: 'Lower Operating Costs',
        detail: 'Energy efficiency, reusable packaging, and route optimization cut recurring OpEx.',
      },
      {
        label: 'Stronger Brand Loyalty',
        detail: 'Customers and enterprise buyers pay a premium for transparent, low-impact partners.',
      },
      {
        label: 'Lower Cost of Capital',
        detail: 'Green loans and ESG-mandated funds favor verified sustainability metrics.',
      },
      {
        label: 'Regulatory Readiness',
        detail: 'Early compliance avoids sudden carbon penalties, recalls, and reporting scrambles.',
      },
    ],
    dataTable: {
      title: 'Sample Sustainability Financial Impact (Annual)',
      columns: ['Initiative', 'Operational Effect', 'Yearly Impact'],
      rows: [
        ['Energy & Waste Cuts', '−18% utility & scrap', '€36,000 saved'],
        ['Green Loan Discount', '−0.75% APR rate', '€11,250 saved'],
        ['Retention Lift', '+6% repeat buyers', '€48,000 revenue'],
      ],
      note: 'Measurable ESG improvements directly strengthen cash flow and risk profile.',
    },
    accentNote: 'Triple Bottom Line: Track People, Planet, and Profit together inside your plan.',
    narration:
      'Section two explores The Role of Sustainability in Business Success. Contrary to outdated myths, responsible practices often improve financial performance. Look at the annual impact table beside the graphic: cutting energy and waste by eighteen percent can save thirty-six thousand euros a year; green financing discounts lower interest expense by over eleven thousand euros; and higher customer trust lifts repeat retention. Combined with regulatory readiness, sustainability directly protects margins and long-term enterprise value.',
  },
  {
    id: 'bpd-sus-s5',
    slideNumber: 5,
    sectionLabel: 'Section 2 · Part B',
    layout: 'matrix',
    title: 'Ethical Decision-Making in Business',
    subtitle: 'Use a repeatable four-gate framework whenever profit targets collide with stakeholder trust.',
    estimatedSec: 35,
    matrixCells: [
      {
        title: '1. Stakeholder Impact',
        audience: 'Assess',
        focus: 'Identify who benefits and who could be harmed — customers, staff, suppliers, or community.',
      },
      {
        title: '2. Transparency & Claims',
        audience: 'Honesty',
        focus: 'Verify environmental or AI claims with proof to eliminate greenwashing and hidden fees.',
      },
      {
        title: '3. Data & Labor Ethics',
        audience: 'Fairness',
        focus: 'Protect customer privacy, obtain consent, audit supplier wages, and ensure safe workplaces.',
      },
      {
        title: '4. Long-Term Test',
        audience: 'Integrity',
        focus: 'Ask: "Would we still endorse this decision if it appeared on tomorrow’s front page?"',
      },
    ],
    narration:
      'Section three addresses Ethical Decision-Making in Business. High-pressure quarters test values, so build a four-gate checklist before conflicts arise. One, map who is affected — customers, employees, suppliers, and communities. Two, enforce strict honesty so environmental and product claims never cross into greenwashing. Three, protect customer data privacy and fair labor across your supply chain. And four, apply the transparency test: only pursue choices you would defend proudly in public.',
  },
  {
    id: 'bpd-sus-s6',
    slideNumber: 6,
    sectionLabel: 'Section 4 · Part A',
    layout: 'concept',
    title: 'Practical Tools for Incorporating Sustainability and Ethics',
    subtitle: 'Operationalize commitments using measurable frameworks, audits, and weighted ESG scorecards.',
    artKey: 'stakeholders',
    estimatedSec: 38,
    bulletItems: [
      {
        label: 'Materiality Matrix',
        detail: 'Rank ESG issues by stakeholder urgency and direct business financial impact.',
      },
      {
        label: 'Weighted ESG Scorecard',
        detail: 'Score suppliers and internal teams numerically across Environmental, Social, and Governance.',
      },
      {
        label: 'Carbon & Waste Audit',
        detail: 'Baseline Scope 1, 2, and key Scope 3 emissions before setting annual targets.',
      },
      {
        label: 'Code of Conduct & Whistleblowing',
        detail: 'Document clear policies and anonymous reporting channels for staff and vendors.',
      },
    ],
    dataTable: {
      title: 'Sample Weighted ESG Scorecard (1–5 Scale)',
      columns: ['Pillar', 'Weight', 'Score', 'Weighted'],
      rows: [
        ['Environmental', '40%', '4.0 / 5', '1.60'],
        ['Social & Labor', '35%', '4.2 / 5', '1.47'],
        ['Governance', '25%', '3.8 / 5', '0.95'],
      ],
      note: 'Weighted Total = 1.60 + 1.47 + 0.95 = 4.02 / 5.00.',
    },
    accentNote: 'Rule of thumb: Every sustainability goal needs a baseline, owner, target date, and metric.',
    narration:
      'Section four introduces Practical Tools for Incorporating Sustainability and Ethics. Start with a materiality matrix so you focus effort on the highest-impact risks rather than low-value checkboxes. Then build a weighted E S G scorecard like the table beside the visual. Here, Environmental carries forty percent weight with a score of four point zero, Social carries thirty-five percent at four point two, and Governance carries twenty-five percent at three point eight — producing a transparent composite score of four point zero two out of five.',
  },
  {
    id: 'bpd-sus-s7',
    slideNumber: 7,
    sectionLabel: 'Section 4 · Part B',
    layout: 'pillars',
    title: 'Avoiding Greenwashing & Building Verified Trust',
    subtitle: 'Credibility comes from publishing numbers, gaps, and third-party checks — not perfection.',
    estimatedSec: 32,
    bulletItems: [
      {
        tag: 'SPECIFY',
        label: 'Ban Vague Buzzwords',
        detail: 'Replace "eco-friendly" with exact figures like "62% recycled aluminum, audited annually".',
      },
      {
        tag: 'VERIFY',
        label: 'Use Independent Standards',
        detail: 'Align reporting with ISO 14001, B Corp, GRI, or certified supplier audits.',
      },
      {
        tag: 'DISCLOSE',
        label: 'Share Progress & Trade-Offs',
        detail: 'Publish both wins and misses so investors and buyers trust your roadmap.',
      },
    ],
    narration:
      'One fast way to destroy trust is greenwashing — exaggerating sustainability claims without proof. Avoid vague labels like eco-friendly and substitute exact, verifiable percentages. Anchor claims to independent standards such as I S O fourteen thousand one, B Corp, or G R I reporting. And share honest trade-offs: stakeholders respect transparent progress far more than staged perfection.',
  },
  {
    id: 'bpd-sus-s8',
    slideNumber: 8,
    sectionLabel: 'Section 4 · Part C',
    layout: 'template',
    title: 'Adding Sustainability to Your Business Plan',
    subtitle: 'Six concise rows to weave directly into your plan and financial model.',
    estimatedSec: 33,
    templateRows: [
      {
        section: 'Material ESG Priorities',
        purpose: 'Top 3 risks/opportunities affecting cost, buyers, or law',
        length: '0.5 page',
      },
      {
        section: 'Baseline Metrics',
        purpose: 'Current energy, waste, packaging, or supplier labor stats',
        length: '1 table',
      },
      {
        section: 'Green CapEx & Payback',
        purpose: 'Upfront upgrade cost ÷ annual savings = payback years',
        length: 'Financial tie-in',
      },
      {
        section: 'Supplier Code of Ethics',
        purpose: 'Minimum labor, safety, and environmental standards',
        length: 'Policy summary',
      },
      {
        section: 'Data Privacy & AI Guardrails',
        purpose: 'Consent, security, bias review, and human oversight',
        length: 'Governance note',
      },
      {
        section: 'Annual Impact Scorecard',
        purpose: 'Publicly track 4 KPIs with target vs. actual progress',
        length: 'Quarterly review',
      },
    ],
    narration:
      'When embedding sustainability into your business plan, keep it crisp and measurable across six rows: your top three material priorities, honest baseline metrics, green capital expenditure payback math tied straight into your financial model, a concise supplier code of ethics, modern data privacy and A I guardrails, and an annual impact scorecard tracking target versus actual results.',
  },
  {
    id: 'bpd-sus-s9',
    slideNumber: 9,
    sectionLabel: 'Section 5',
    layout: 'takeaways',
    title: 'Key Takeaways',
    subtitle: 'Five principles linking sustainability, ethics, and durable profitability.',
    estimatedSec: 29,
    bulletItems: [
      {
        tag: '01',
        label: 'Sustainability drives real financial value',
        detail: 'Lower OpEx, stronger loyalty, and lower borrowing costs compound over time.',
      },
      {
        tag: '02',
        label: 'Decide ethics before crises hit',
        detail: 'Use a four-gate stakeholder and transparency check on tough trade-offs.',
      },
      {
        tag: '03',
        label: 'Quantify ESG with weighted scorecards',
        detail: 'Numeric baselines turn vague intentions into trackable management KPIs.',
      },
      {
        tag: '04',
        label: 'Calculate green payback rigorously',
        detail: 'Tie energy or waste upgrades directly into your cash flow and P&L model.',
      },
      {
        tag: '05',
        label: 'Eliminate greenwashing with verified proof',
        detail: 'Honest metrics and third-party audits build lasting stakeholder trust.',
      },
    ],
    narration:
      'Here are our five key takeaways. One, sustainability strengthens operating costs, loyalty, and access to capital. Two, lock in ethical decision gates before high-pressure moments hit. Three, quantify E S G commitments with weighted scorecards and clear owners. Four, run disciplined payback calculations on every green upgrade. And five, replace vague buzzwords with audited, transparent data.',
  },
  {
    id: 'bpd-sus-s10',
    slideNumber: 10,
    sectionLabel: 'Section 6',
    layout: 'assignment',
    title: 'Assignment',
    subtitle: 'Draft Your 1-Page ESG & Ethics Action Sheet',
    assignmentPrompt:
      'Complete these six items in your personal notes before starting Quiz 6.',
    estimatedSec: 29,
    checklist: [
      'Materiality Top 3: List the 3 highest-impact ESG issues for your business.',
      'Cost-Saving Idea: Quantify 1 energy, waste, or packaging reduction target.',
      'Payback Equation: Divide upgrade cost by expected annual euro savings.',
      'Ethical Gate Rule: Write 1 clear non-negotiable standard (pricing, labor, or data).',
      'Supplier Scorecard: Draft 3 weighted criteria summing to 100%.',
      'Anti-Greenwashing Audit: Rewrite 1 vague claim with an exact, verifiable metric.',
    ],
    narration:
      'Finish with this practical assignment. Identify your top three material E S G issues, quantify one cost-saving reduction target, compute the payback period on a sustainability upgrade, write one non-negotiable ethical rule, draft a three-criterion weighted supplier scorecard summing to one hundred percent, and rewrite one vague marketing claim using exact proof. Once this video completes, Quiz Six unlocks automatically. Thanks for watching!',
  },
];
