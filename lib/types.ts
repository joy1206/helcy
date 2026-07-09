export type Gender = "male" | "female";

export type BoneDensity = "normal" | "osteopenia" | "osteoporosis" | "not_measured";

export interface HealthInput {
  age: number;
  gender: Gender;

  heightCm: number;
  weightKg: number;
  bmi: number;
  waistCm: number;
  systolicBp: number;
  diastolicBp: number;

  hemoglobin: number;
  fastingGlucose: number;
  ast: number;
  alt: number;
  ggt: number;
  serumCreatinine: number;
  egfr: number;
  totalCholesterol: number;
  hdl: number;
  ldl: number;
  triglycerides: number;

  boneDensity?: BoneDensity;
}

export type NumericHealthItemKey =
  | "bmi"
  | "waistCm"
  | "systolicBp"
  | "diastolicBp"
  | "hemoglobin"
  | "fastingGlucose"
  | "ast"
  | "alt"
  | "ggt"
  | "serumCreatinine"
  | "egfr"
  | "totalCholesterol"
  | "hdl"
  | "ldl"
  | "triglycerides";

export type HealthItemKey = NumericHealthItemKey | "boneDensity";

export type Severity = "reference" | "borderline" | "caution";

export interface ClassifiedItem {
  item: HealthItemKey;
  label: string;
  value: number | BoneDensity;
  unit?: string;
  severity: Severity;
  referenceRangeText?: string;
}

export interface FlaggedItem extends ClassifiedItem {
  explanation: string;
}

export interface SupplementRecommendation {
  name: string;
  relatedItems: HealthItemKey[];
  reasoning: string;
  dosage: string;
  coupangUrl: string;
}

export interface AnalyzeSummary {
  title: string;
  description: string;
}

export interface AnalyzeResponse {
  flaggedItems: FlaggedItem[];
  supplements: SupplementRecommendation[];
  summary: AnalyzeSummary;
  generatedAt: string;
}

export type AnalyzeRequest = HealthInput;

export type SupplementDosageOption = "1" | "2" | "3" | "custom";

export interface CurrentSupplementEntry {
  name: string;
  dosageOption: SupplementDosageOption | undefined;
  customDosage: string;
  perPillAmount: string;
}

export type SupplementReviewStatus = "적합" | "주의" | "불필요" | "용량과다" | "용량부족" | "확인불가";

export interface SupplementReviewItem {
  name: string;
  estimatedDosagePerPill: string;
  dailyIntake: string;
  status: SupplementReviewStatus;
  comment: string;
  recommendation: string;
}

export interface SupplementCheckRecommendation {
  name: string;
  reason: string;
  dosage: string;
  coupangUrl: string;
}

export interface SupplementCheckResponse {
  supplementReview: SupplementReviewItem[];
  additionalRecommendations: SupplementCheckRecommendation[];
  generatedAt: string;
}
