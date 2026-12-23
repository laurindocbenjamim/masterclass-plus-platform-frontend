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
};
