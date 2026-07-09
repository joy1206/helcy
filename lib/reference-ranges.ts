import type { ClassifiedItem, Gender, HealthInput, HealthItemKey, NumericHealthItemKey, Severity } from "./types";

interface RangeContext {
  age: number;
  gender: Gender;
}

interface NumericRangeRule {
  kind: "numeric";
  label: string;
  unit: string;
  isNormal: (value: number, ctx: RangeContext) => boolean;
  severityRules: Array<{
    severity: Severity;
    matches: (value: number, ctx: RangeContext) => boolean;
  }>;
  describeNormalRange: (ctx: RangeContext) => string;
}

interface CategoricalRangeRule {
  kind: "categorical";
  label: string;
  severityFor: Record<string, Severity | null>;
}

type RangeRule = NumericRangeRule | CategoricalRangeRule;

export const REFERENCE_RANGES: Record<HealthItemKey, RangeRule> = {
  bmi: {
    kind: "numeric",
    label: "체질량지수(BMI)",
    unit: "kg/m²",
    isNormal: (v) => v >= 18.5 && v < 23,
    severityRules: [
      { severity: "caution", matches: (v) => v >= 30 || v < 18.5 },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: () => "18.5~22.9 kg/m²",
  },
  waistCm: {
    kind: "numeric",
    label: "허리둘레",
    unit: "cm",
    isNormal: (v, ctx) => v < (ctx.gender === "male" ? 90 : 85),
    severityRules: [
      { severity: "caution", matches: (v, ctx) => v >= (ctx.gender === "male" ? 100 : 95) },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: (ctx) => (ctx.gender === "male" ? "90cm 미만" : "85cm 미만"),
  },
  systolicBp: {
    kind: "numeric",
    label: "혈압 수축기",
    unit: "mmHg",
    isNormal: (v) => v < 120,
    severityRules: [
      { severity: "caution", matches: (v) => v >= 140 },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: () => "120 미만",
  },
  diastolicBp: {
    kind: "numeric",
    label: "혈압 이완기",
    unit: "mmHg",
    isNormal: (v) => v < 80,
    severityRules: [
      { severity: "caution", matches: (v) => v >= 90 },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: () => "80 미만",
  },
  hemoglobin: {
    kind: "numeric",
    label: "혈색소",
    unit: "g/dL",
    isNormal: (v, ctx) => (ctx.gender === "male" ? v >= 13 && v <= 16.5 : v >= 12 && v <= 15.5),
    severityRules: [
      { severity: "caution", matches: (v, ctx) => v < (ctx.gender === "male" ? 11 : 10) },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: (ctx) => (ctx.gender === "male" ? "13.0~16.5 g/dL" : "12.0~15.5 g/dL"),
  },
  fastingGlucose: {
    kind: "numeric",
    label: "공복혈당",
    unit: "mg/dL",
    isNormal: (v) => v < 100,
    severityRules: [
      { severity: "caution", matches: (v) => v >= 126 },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: () => "100 미만",
  },
  ast: {
    kind: "numeric",
    label: "AST",
    unit: "U/L",
    isNormal: (v) => v <= 40,
    severityRules: [
      { severity: "caution", matches: (v) => v >= 80 },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: () => "40 이하",
  },
  alt: {
    kind: "numeric",
    label: "ALT",
    unit: "U/L",
    isNormal: (v) => v <= 40,
    severityRules: [
      { severity: "caution", matches: (v) => v >= 80 },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: () => "40 이하",
  },
  ggt: {
    kind: "numeric",
    label: "γ-GTP",
    unit: "U/L",
    isNormal: (v, ctx) => v <= (ctx.gender === "male" ? 63 : 35),
    severityRules: [
      { severity: "caution", matches: (v, ctx) => v >= (ctx.gender === "male" ? 126 : 70) },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: (ctx) => (ctx.gender === "male" ? "63 이하" : "35 이하"),
  },
  serumCreatinine: {
    kind: "numeric",
    label: "혈청크레아티닌",
    unit: "mg/dL",
    isNormal: (v, ctx) => v <= (ctx.gender === "male" ? 1.2 : 1.0),
    severityRules: [
      { severity: "caution", matches: (v, ctx) => v > (ctx.gender === "male" ? 1.5 : 1.3) },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: (ctx) => (ctx.gender === "male" ? "1.2 이하" : "1.0 이하"),
  },
  egfr: {
    kind: "numeric",
    label: "신사구체여과율(eGFR)",
    unit: "mL/min",
    isNormal: (v) => v >= 90,
    severityRules: [
      { severity: "caution", matches: (v) => v < 60 },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: () => "90 이상",
  },
  totalCholesterol: {
    kind: "numeric",
    label: "총콜레스테롤",
    unit: "mg/dL",
    isNormal: (v) => v < 200,
    severityRules: [
      { severity: "caution", matches: (v) => v >= 240 },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: () => "200 미만",
  },
  hdl: {
    kind: "numeric",
    label: "HDL 콜레스테롤",
    unit: "mg/dL",
    isNormal: (v, ctx) => v >= (ctx.gender === "male" ? 40 : 50),
    severityRules: [
      { severity: "caution", matches: (v, ctx) => v < (ctx.gender === "male" ? 30 : 40) },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: (ctx) => (ctx.gender === "male" ? "40 이상" : "50 이상"),
  },
  ldl: {
    kind: "numeric",
    label: "LDL 콜레스테롤",
    unit: "mg/dL",
    isNormal: (v) => v < 130,
    severityRules: [
      { severity: "caution", matches: (v) => v >= 160 },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: () => "130 미만",
  },
  triglycerides: {
    kind: "numeric",
    label: "중성지방",
    unit: "mg/dL",
    isNormal: (v) => v < 150,
    severityRules: [
      { severity: "caution", matches: (v) => v >= 200 },
      { severity: "borderline", matches: () => true },
    ],
    describeNormalRange: () => "150 미만",
  },
  boneDensity: {
    kind: "categorical",
    label: "골밀도",
    severityFor: {
      normal: null,
      not_measured: null,
      osteopenia: "borderline",
      osteoporosis: "caution",
    },
  },
};

export const NUMERIC_HEALTH_ITEM_KEYS: NumericHealthItemKey[] = [
  "bmi",
  "waistCm",
  "systolicBp",
  "diastolicBp",
  "hemoglobin",
  "fastingGlucose",
  "ast",
  "alt",
  "ggt",
  "serumCreatinine",
  "egfr",
  "totalCholesterol",
  "hdl",
  "ldl",
  "triglycerides",
];

export function classifyHealthInput(input: HealthInput): ClassifiedItem[] {
  const ctx = { age: input.age, gender: input.gender };
  const flagged: ClassifiedItem[] = [];

  for (const key of NUMERIC_HEALTH_ITEM_KEYS) {
    const rule = REFERENCE_RANGES[key];
    if (rule.kind !== "numeric") continue;

    const value = input[key];
    if (rule.isNormal(value, ctx)) continue;

    const matchedTier = rule.severityRules.find((r) => r.matches(value, ctx));
    flagged.push({
      item: key,
      label: rule.label,
      value,
      unit: rule.unit,
      severity: matchedTier?.severity ?? "reference",
      referenceRangeText: rule.describeNormalRange(ctx),
    });
  }

  const boneDensity = input.boneDensity ?? "not_measured";
  const boneRule = REFERENCE_RANGES.boneDensity;
  if (boneRule.kind === "categorical") {
    const severity = boneRule.severityFor[boneDensity];
    if (severity) {
      flagged.push({
        item: "boneDensity",
        label: boneRule.label,
        value: boneDensity,
        severity,
      });
    }
  }

  return flagged;
}
