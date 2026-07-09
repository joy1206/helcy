import type { AnalyzeResponse, HealthInput } from "./types";

const KEY = "helcy:analyze-result";
const PENDING_HEALTH_INPUT_KEY = "helcy:pending-health-input";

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
