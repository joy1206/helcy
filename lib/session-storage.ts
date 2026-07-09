import type { AnalyzeResponse } from "./types";

const KEY = "helcy:analyze-result";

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
