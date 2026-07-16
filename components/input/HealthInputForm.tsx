"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { healthInputSchema } from "@/lib/validation";
import {
  saveAnalyzeResult,
  savePendingHealthInput,
} from "@/lib/session-storage";
import AnalysisLoadingOverlay from "@/components/shared/AnalysisLoadingOverlay";
import type {
  AnalyzeResponse,
  BoneDensity,
  Gender,
  HealthInput,
} from "@/lib/types";

const ANALYZE_LOADING_MESSAGES = [
  "건강검진 수치를 확인하고 있어요...",
  "이상 항목을 분석하고 있어요...",
  "맞춤 영양제를 선별하고 있어요...",
];

interface FormState {
  age: string;
  gender: Gender | undefined;
  heightCm: string;
  weightKg: string;
  bmi: string;
  waistCm: string;
  systolicBp: string;
  diastolicBp: string;
  hemoglobin: string;
  fastingGlucose: string;
  ast: string;
  alt: string;
  ggt: string;
  totalCholesterol: string;
  hdl: string;
  ldl: string;
  triglycerides: string;
  serumCreatinine: string;
  egfr: string;
  boneDensity: BoneDensity;
}

const EMPTY_STATE: FormState = {
  age: "",
  gender: undefined,
  heightCm: "",
  weightKg: "",
  bmi: "",
  waistCm: "",
  systolicBp: "",
  diastolicBp: "",
  hemoglobin: "",
  fastingGlucose: "",
  ast: "",
  alt: "",
  ggt: "",
  totalCholesterol: "",
  hdl: "",
  ldl: "",
  triglycerides: "",
  serumCreatinine: "",
  egfr: "",
  boneDensity: "not_measured",
};

const DEV_PREFILL_STATE: FormState = {
  age: "53",
  gender: "female",
  heightCm: "168.3",
  weightKg: "60",
  bmi: "21.2",
  waistCm: "76",
  systolicBp: "109",
  diastolicBp: "57",
  hemoglobin: "13.4",
  fastingGlucose: "94",
  ast: "20",
  alt: "15",
  ggt: "13",
  totalCholesterol: "208",
  hdl: "59",
  ldl: "127",
  triglycerides: "112",
  serumCreatinine: "0.68",
  egfr: "100",
  boneDensity: "not_measured",
};

const INITIAL_STATE: FormState =
  process.env.NODE_ENV !== "production" ? DEV_PREFILL_STATE : EMPTY_STATE;

type NumericFieldKey = Exclude<keyof FormState, "gender" | "boneDensity">;

function toNumberOrUndefined(value: string): number | undefined {
  if (value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="mb-5 flex items-center gap-2">
      <span className="h-5 w-1 rounded-full bg-teal-500" />
      <h2 className="text-lg font-bold text-gray-900">{title}</h2>
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

function NumberField({
  label,
  unit,
  value,
  onChange,
  error,
}: NumberFieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-gray-900">
        {label}
      </span>
      <span className="flex items-center gap-3">
        <input
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-xl border bg-white px-4 py-3 text-lg text-gray-900 outline-none focus:border-teal-500 ${
            error ? "border-red-400" : "border-teal-100"
          }`}
        />
        <span className="w-14 shrink-0 text-sm text-gray-400">{unit}</span>
      </span>
      {error && (
        <span className="mt-1 block text-xs text-red-500">{error}</span>
      )}
    </label>
  );
}

interface ToggleOption<T extends string> {
  value: T;
  label: string;
}

interface ToggleButtonGroupProps<T extends string> {
  options: ToggleOption<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  columns?: 2 | 4;
}

function ToggleButtonGroup<T extends string>({
  options,
  value,
  onChange,
}: ToggleButtonGroupProps<T>) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-xl border px-4 py-3 text-base font-semibold transition-colors ${
              selected
                ? "border-teal-500 bg-teal-500 text-white"
                : "border-teal-100 bg-white text-gray-400"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

interface RadioCardOption<T extends string> {
  value: T;
  label: string;
  description: string;
}

interface RadioCardGroupProps<T extends string> {
  options: RadioCardOption<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
}

function RadioCardGroup<T extends string>({
  options,
  value,
  onChange,
}: RadioCardGroupProps<T>) {
  return (
    <div className="flex flex-col gap-3">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`flex items-center gap-4 rounded-xl border px-5 py-4 text-left transition-colors ${
              selected
                ? "border-teal-500 bg-teal-50"
                : "border-teal-100 bg-white"
            }`}
          >
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                selected ? "border-teal-500" : "border-gray-300"
              }`}
            >
              {selected && (
                <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
              )}
            </span>
            <span>
              <span className="block text-lg font-bold text-gray-900">
                {option.label}
              </span>
              <span className="block text-sm text-gray-400">
                {option.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function HealthInputForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [takingSupplements, setTakingSupplements] = useState<
    boolean | undefined
  >(undefined);

  function setField(key: NumericFieldKey, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const candidate: Partial<HealthInput> = {
      age: toNumberOrUndefined(form.age),
      gender: form.gender,
      heightCm: toNumberOrUndefined(form.heightCm),
      weightKg: toNumberOrUndefined(form.weightKg),
      bmi: toNumberOrUndefined(form.bmi),
      waistCm: toNumberOrUndefined(form.waistCm),
      systolicBp: toNumberOrUndefined(form.systolicBp),
      diastolicBp: toNumberOrUndefined(form.diastolicBp),
      hemoglobin: toNumberOrUndefined(form.hemoglobin),
      fastingGlucose: toNumberOrUndefined(form.fastingGlucose),
      ast: toNumberOrUndefined(form.ast),
      alt: toNumberOrUndefined(form.alt),
      ggt: toNumberOrUndefined(form.ggt),
      totalCholesterol: toNumberOrUndefined(form.totalCholesterol),
      hdl: toNumberOrUndefined(form.hdl),
      ldl: toNumberOrUndefined(form.ldl),
      triglycerides: toNumberOrUndefined(form.triglycerides),
      serumCreatinine: toNumberOrUndefined(form.serumCreatinine),
      egfr: toNumberOrUndefined(form.egfr),
      boneDensity: form.boneDensity,
    };

    const result = healthInputSchema.safeParse(candidate);

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof FormState, string>> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FormState;
        fieldErrors[key] = "필수 항목이에요";
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setSubmitError(null);

    if (takingSupplements === undefined) {
      setSubmitError("현재 영양제 복용 여부를 선택해주세요.");
      return;
    }

    if (takingSupplements) {
      savePendingHealthInput(result.data);
      router.push("/current-supplements");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });

      if (!res.ok) {
        setSubmitError("일시적인 오류가 발생했습니다. 다시 시도해주세요.");
        setSubmitting(false);
        return;
      }

      const analyzeResponse: AnalyzeResponse = await res.json();
      saveAnalyzeResult(analyzeResponse);
      router.push("/result");
    } catch {
      setSubmitError("일시적인 오류가 발생했습니다. 다시 시도해주세요.");
      setSubmitting(false);
    }
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-3xl px-6 py-10 w-full"
      >
        <h1 className="text-3xl font-bold leading-snug text-gray-900">
          건강검진 결과를 입력하면
          <br />
          <span className="text-teal-600">맞춤 영양제</span>를 추천해드려요
        </h1>
        <p className="mt-3 text-gray-400">
          골밀도를 제외한 모든 항목은 필수예요
        </p>

        <section className="mt-10">
          <SectionHeader title="기본 정보" />
          <div className="grid grid-cols-2 gap-4">
            <NumberField
              label="나이"
              unit="세"
              value={form.age}
              onChange={(v) => setField("age", v)}
              error={errors.age}
            />
            <div>
              <span className="mb-2 block text-sm font-semibold text-gray-900">
                성별
              </span>
              <ToggleButtonGroup
                options={[
                  { value: "female", label: "여성" },
                  { value: "male", label: "남성" },
                ]}
                value={form.gender}
                onChange={(v) => setForm((prev) => ({ ...prev, gender: v }))}
              />
              {errors.gender && (
                <span className="mt-1 block text-xs text-red-500">
                  {errors.gender}
                </span>
              )}
            </div>
          </div>
        </section>

        <section className="mt-10">
          <SectionHeader title="계측검사" />
          <div className="grid grid-cols-2 gap-4">
            <NumberField
              label="키"
              unit="cm"
              value={form.heightCm}
              onChange={(v) => setField("heightCm", v)}
              error={errors.heightCm}
            />
            <NumberField
              label="몸무게"
              unit="kg"
              value={form.weightKg}
              onChange={(v) => setField("weightKg", v)}
              error={errors.weightKg}
            />
            <NumberField
              label="체질량지수(BMI)"
              unit="kg/m²"
              value={form.bmi}
              onChange={(v) => setField("bmi", v)}
              error={errors.bmi}
            />
            <NumberField
              label="허리둘레"
              unit="cm"
              value={form.waistCm}
              onChange={(v) => setField("waistCm", v)}
              error={errors.waistCm}
            />
            <NumberField
              label="혈압 수축기"
              unit="mmHg"
              value={form.systolicBp}
              onChange={(v) => setField("systolicBp", v)}
              error={errors.systolicBp}
            />
            <NumberField
              label="혈압 이완기"
              unit="mmHg"
              value={form.diastolicBp}
              onChange={(v) => setField("diastolicBp", v)}
              error={errors.diastolicBp}
            />
          </div>
        </section>

        <section className="mt-10">
          <SectionHeader title="혈액검사" />
          <div className="grid grid-cols-2 gap-4">
            <NumberField
              label="혈색소"
              unit="g/dL"
              value={form.hemoglobin}
              onChange={(v) => setField("hemoglobin", v)}
              error={errors.hemoglobin}
            />
            <NumberField
              label="공복혈당"
              unit="mg/dL"
              value={form.fastingGlucose}
              onChange={(v) => setField("fastingGlucose", v)}
              error={errors.fastingGlucose}
            />
            <NumberField
              label="AST"
              unit="U/L"
              value={form.ast}
              onChange={(v) => setField("ast", v)}
              error={errors.ast}
            />
            <NumberField
              label="ALT"
              unit="U/L"
              value={form.alt}
              onChange={(v) => setField("alt", v)}
              error={errors.alt}
            />
            <NumberField
              label="γ-GTP"
              unit="U/L"
              value={form.ggt}
              onChange={(v) => setField("ggt", v)}
              error={errors.ggt}
            />
            <NumberField
              label="총콜레스테롤"
              unit="mg/dL"
              value={form.totalCholesterol}
              onChange={(v) => setField("totalCholesterol", v)}
              error={errors.totalCholesterol}
            />
            <NumberField
              label="HDL 콜레스테롤"
              unit="mg/dL"
              value={form.hdl}
              onChange={(v) => setField("hdl", v)}
              error={errors.hdl}
            />
            <NumberField
              label="LDL 콜레스테롤"
              unit="mg/dL"
              value={form.ldl}
              onChange={(v) => setField("ldl", v)}
              error={errors.ldl}
            />
            <NumberField
              label="중성지방"
              unit="mg/dL"
              value={form.triglycerides}
              onChange={(v) => setField("triglycerides", v)}
              error={errors.triglycerides}
            />
            <NumberField
              label="혈청크레아티닌"
              unit="mg/dL"
              value={form.serumCreatinine}
              onChange={(v) => setField("serumCreatinine", v)}
              error={errors.serumCreatinine}
            />
            <NumberField
              label="신사구체여과율 eGFR"
              unit="mL/min"
              value={form.egfr}
              onChange={(v) => setField("egfr", v)}
              error={errors.egfr}
            />
          </div>
        </section>

        <section className="mt-10">
          <SectionHeader title="골밀도" />
          <ToggleButtonGroup
            options={[
              { value: "normal", label: "정상" },
              { value: "osteopenia", label: "골감소증" },
              { value: "osteoporosis", label: "골다공증" },
              { value: "not_measured", label: "미측정" },
            ]}
            value={form.boneDensity}
            onChange={(v) => setForm((prev) => ({ ...prev, boneDensity: v }))}
            columns={4}
          />
        </section>

        <section className="mt-10">
          <SectionHeader title="현재 영양제 복용 여부" />
          <p className="mb-4 text-gray-900">현재 영양제를 복용 중이신가요?</p>
          <RadioCardGroup
            options={[
              {
                value: "no",
                label: "아니요",
                description: "복용 중인 영양제가 없어요",
              },
              {
                value: "yes",
                label: "네",
                description: "복용 중인 영양제가 있어요",
              },
            ]}
            value={
              takingSupplements === undefined
                ? undefined
                : takingSupplements
                  ? "yes"
                  : "no"
            }
            onChange={(v) => setTakingSupplements(v === "yes")}
          />
        </section>

        {submitError && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {submitError}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || takingSupplements === undefined}
          className="mt-10 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 py-4 text-lg font-bold text-white transition-colors hover:bg-teal-600 disabled:opacity-60"
        >
          {submitting
            ? "분석 중..."
            : takingSupplements === undefined
              ? "복용 여부를 선택해주세요"
              : takingSupplements
                ? "영양제 입력하기"
                : "영양제 추천받기"}
          {!submitting && takingSupplements !== undefined && (
            <span aria-hidden="true">›</span>
          )}
        </button>
      </form>
      {submitting && (
        <AnalysisLoadingOverlay messages={ANALYZE_LOADING_MESSAGES} />
      )}
    </>
  );
}
