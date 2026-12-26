export const BUSINESS_PLAN_LAB_SWOT_ID = 'bpd-v1-lab-swot';
export const BUSINESS_PLAN_LAB_TAM_ID = 'bpd-v1-lab-tam';
export const BUSINESS_PLAN_LAB_CAPSTONE_ID = 'bpd-v1-lab-capstone';

export type BusinessLabType = 'swot' | 'tam_sam_som' | 'capstone';
export type LabSubmissionStatus =
  | 'pending_evaluation'
  | 'approved'
  | 'needs_revision';

export interface BusinessProjectCharter {
  projectName: string;
  industry: string;
  targetCustomer: string;
  region: string;
  coreProblem: string;
  solutionSummary: string;
  updatedAt: string;
}

export interface SwotSubmissionPayload {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  strategicSummary: string;
}

export interface TamSamSomSubmissionPayload {
  totalBuyers: number;
  samPercent: number;
  somPercentOfSam: number;
  annualPriceEur: number;
  dataSources: string;
  justification: string;
  computedTamEur: number;
  computedSamEur: number;
  computedSomEur: number;
}

export interface CapstoneSubmissionPayload {
  executiveSummary: string;
  valueProposition: string;
  marketingStrategy: string;
  operationsAndTeam: string;
  financialProjections: string;
  sustainabilityAndRisk: string;
  fundingAskAndPitch: string;
}

export interface RubricCriterionResult {
  criterion: string;
  earned: number;
  max: number;
  comment: string;
}

export interface LabSubmissionRecord {
  id: string;
  userId: string;
  labType: BusinessLabType;
  status: LabSubmissionStatus;
  submittedAt: string;
  evaluateAt: number;
  evaluatedAt?: string;
  score?: number;
  feedbackSummary?: string;
  rubric?: RubricCriterionResult[];
  payload:
    | SwotSubmissionPayload
    | TamSamSomSubmissionPayload
    | CapstoneSubmissionPayload;
}

export interface UserBusinessLabState {
  charter: BusinessProjectCharter | null;
  submissions: Partial<Record<BusinessLabType, LabSubmissionRecord>>;
}

export function labIdToType(lessonId?: string): BusinessLabType | null {
  if (lessonId === BUSINESS_PLAN_LAB_SWOT_ID) return 'swot';
  if (lessonId === BUSINESS_PLAN_LAB_TAM_ID) return 'tam_sam_som';
  if (lessonId === BUSINESS_PLAN_LAB_CAPSTONE_ID) return 'capstone';
  return null;
}

export function formatEurCompact(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '€0';
  if (amount >= 1_000_000_000) return `€${(amount / 1_000_000_000).toFixed(2)}B`;
  if (amount >= 1_000_000) return `€${(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 1_000) return `€${Math.round(amount).toLocaleString('en-US')}`;
  return `€${Math.round(amount)}`;
}
