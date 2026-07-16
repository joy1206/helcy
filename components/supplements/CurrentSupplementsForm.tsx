"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  loadPendingHealthInput,
  saveCurrentSupplements,
  saveSupplementCheckResult,
} from "@/lib/session-storage";
import type {
  CurrentSupplementEntry,
  HealthInput,
  SupplementCheckResponse,
  SupplementDosageOption,
} from "@/lib/types";
import AnalysisLoadingOverlay from "@/components/shared/AnalysisLoadingOverlay";

const SUPPLEMENT_CHECK_LOADING_MESSAGES = [
  "입력하신 영양제 정보를 확인하고 있어요...",
  "건강 수치와 비교해 적정 복용량을 분석하고 있어요...",
  "추가로 필요한 영양제를 찾고 있어요...",
];

function createEmptyEntry(): CurrentSupplementEntry {
  return {
    name: "",
    dosageOption: undefined,
    customDosage: "",
    perPillAmount: "",
  };
}

const DEV_PREFILL_ENTRIES: CurrentSupplementEntry[] = [
  {
    name: "알티지 r-TG 오메가3+DE",
    dosageOption: "1",
    customDosage: "",
    perPillAmount: "515mg",
  },
  {
    name: "NUTRILITE 아이언 폴릭 플러스",
    dosageOption: "1",
    customDosage: "",
    perPillAmount: "603mg",
  },
  {
    name: "액티브 상어연골 콘드로이친",
    dosageOption: "1",
    customDosage: "",
    perPillAmount: "1000mg",
  },
];

function getInitialEntries(): CurrentSupplementEntry[] {
  return process.env.NODE_ENV !== "production"
    ? DEV_PREFILL_ENTRIES
    : [createEmptyEntry()];
}

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const DOSAGE_OPTIONS: { value: SupplementDosageOption; label: string }[] = [
  { value: "1", label: "1알" },
  { value: "2", label: "2알" },
  { value: "3", label: "3알" },
  { value: "custom", label: "직접입력" },
];

export default function CurrentSupplementsForm() {
  const router = useRouter();
  const [entries, setEntries] =
    useState<CurrentSupplementEntry[]>(getInitialEntries());
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [healthInput, setHealthInput] = useState<HealthInput | null>(null);

  useEffect(() => {
    const loaded = loadPendingHealthInput();
    if (!loaded) {
      router.replace("/health-input");
      return;
    }
    setHealthInput(loaded);
  }, [router]);

  function updateEntry(index: number, patch: Partial<CurrentSupplementEntry>) {
    setEntries((prev) =>
      prev.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
    );
  }

  function addEntry() {
    setEntries((prev) => [...prev, createEmptyEntry()]);
  }

  function removeEntry(index: number) {
    setEntries((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!healthInput) return;

    const validEntries = entries.filter((entry) => entry.name.trim() !== "");
    if (validEntries.length === 0) {
      setSubmitError("영양제 이름을 하나 이상 입력해주세요.");
      return;
    }

    const missingDosage = validEntries.some(
      (entry) =>
        entry.dosageOption === undefined ||
        (entry.dosageOption === "custom" && entry.customDosage.trim() === ""),
    );
    if (missingDosage) {
      setSubmitError("하루 복용량을 선택하거나 입력해주세요.");
      return;
    }

    setSubmitError(null);
    saveCurrentSupplements(validEntries);
    setSubmitting(true);

    try {
      const res = await fetch("/api/supplement-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ healthInput, currentSupplements: validEntries }),
      });

      if (!res.ok) {
        setSubmitError("일시적인 오류가 발생했습니다. 다시 시도해주세요.");
        setSubmitting(false);
        return;
      }

      const result: SupplementCheckResponse = await res.json();
      saveSupplementCheckResult(result);
      router.push("/supplement-check-result");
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
          현재 복용 중인
          <br />
          <span className="text-teal-600">영양제를 입력</span>해주세요
        </h1>
        <p className="mt-3 text-gray-400">
          영양제 이름과 복용량을 입력해주세요.
          <br />
          용량은 선택사항이에요.
        </p>

        <div className="mt-10 flex flex-col gap-6">
          {entries.map((entry, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white"
            >
              <div className="flex items-center justify-between bg-teal-50 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-500 text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="text-lg font-bold text-gray-900">
                    영양제 {index + 1}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeEntry(index)}
                  className="flex items-center gap-1 text-sm text-gray-400 hover:text-red-500"
                >
                  <TrashIcon className="h-4 w-4" />
                  삭제
                </button>
              </div>

              <div className="flex flex-col gap-5 p-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-gray-900">
                    영양제 이름 <span className="text-teal-600">필수</span>
                  </span>
                  <input
                    type="text"
                    value={entry.name}
                    onChange={(e) =>
                      updateEntry(index, { name: e.target.value })
                    }
                    className="w-full rounded-xl border border-teal-100 bg-white px-4 py-3 text-lg text-gray-900 outline-none focus:border-teal-500"
                  />
                </label>

                <div>
                  <span className="mb-2 block text-sm font-semibold text-gray-900">
                    하루 복용량 <span className="text-teal-600">필수</span>
                  </span>
                  <div className="grid grid-cols-4 gap-3">
                    {DOSAGE_OPTIONS.map((option) => {
                      const selected = entry.dosageOption === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() =>
                            updateEntry(index, { dosageOption: option.value })
                          }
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
                  {entry.dosageOption === "custom" && (
                    <input
                      type="text"
                      value={entry.customDosage}
                      onChange={(e) =>
                        updateEntry(index, { customDosage: e.target.value })
                      }
                      placeholder="예) 4알, 0.5알"
                      className="mt-3 w-full rounded-xl border border-teal-100 bg-white px-4 py-3 text-lg text-gray-900 outline-none focus:border-teal-500"
                    />
                  )}
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-gray-900">
                    1알당 용량 <span className="text-gray-400">(선택)</span>
                  </span>
                  <input
                    type="text"
                    value={entry.perPillAmount}
                    onChange={(e) =>
                      updateEntry(index, { perPillAmount: e.target.value })
                    }
                    placeholder="예) 1000mg, 400IU, 500mcg"
                    className="w-full rounded-xl border border-teal-100 bg-white px-4 py-3 text-lg text-gray-900 outline-none focus:border-teal-500"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>

        {submitError && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {submitError}
          </div>
        )}

        <button
          type="button"
          onClick={addEntry}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-teal-300 py-4 font-semibold text-teal-600 hover:bg-teal-50"
        >
          + 영양제 추가하기
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-500 py-4 text-lg font-bold text-white transition-colors hover:bg-teal-600 disabled:opacity-60"
        >
          {submitting ? "분석 중..." : "분석 시작하기"}
          {!submitting && <span aria-hidden="true">›</span>}
        </button>
      </form>
      {submitting && (
        <AnalysisLoadingOverlay messages={SUPPLEMENT_CHECK_LOADING_MESSAGES} />
      )}
    </>
  );
}
