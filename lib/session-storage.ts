import type { AnalyzeResponse, CurrentSupplementEntry, HealthInput, SupplementCheckResponse } from "./types";

const KEY = "helcy:analyze-result";
const PENDING_HEALTH_INPUT_KEY = "helcy:pending-health-input";
const CURRENT_SUPPLEMENTS_KEY = "helcy:current-supplements";
const SUPPLEMENT_CHECK_RESULT_KEY = "helcy:supplement-check-result";

export function saveAnalyzeResult(result: AnalyzeResponse): void {
  sessionStorage.setItem(KEY, JSON.stringify(result));
}

export function loadAnalyzeResult(): AnalyzeResponse | null {
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AnalyzeResponse;
  } catch {
    return null;
  }
}

export function savePendingHealthInput(input: HealthInput): void {
  sessionStorage.setItem(PENDING_HEALTH_INPUT_KEY, JSON.stringify(input));
}

export function loadPendingHealthInput(): HealthInput | null {
  const raw = sessionStorage.getItem(PENDING_HEALTH_INPUT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as HealthInput;
  } catch {
    return null;
  }
}

export function saveCurrentSupplements(entries: CurrentSupplementEntry[]): void {
  sessionStorage.setItem(CURRENT_SUPPLEMENTS_KEY, JSON.stringify(entries));
}

export function loadCurrentSupplements(): CurrentSupplementEntry[] | null {
  const raw = sessionStorage.getItem(CURRENT_SUPPLEMENTS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CurrentSupplementEntry[];
  } catch {
    return null;
  }
}

export function saveSupplementCheckResult(result: SupplementCheckResponse): void {
  sessionStorage.setItem(SUPPLEMENT_CHECK_RESULT_KEY, JSON.stringify(result));
}

export function loadSupplementCheckResult(): SupplementCheckResponse | null {
  const raw = sessionStorage.getItem(SUPPLEMENT_CHECK_RESULT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SupplementCheckResponse;
  } catch {
    return null;
  }
}
