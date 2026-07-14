"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { AnalyzeResponse, AnalyzeSummary, FlaggedItem, Severity, SupplementRecommendation } from "@/lib/types";
import { loadAnalyzeResult, saveAnalyzeResult } from "@/lib/session-storage";
import { MOCK_ANALYZE_RESPONSE } from "@/lib/mock-result";
import { REFERENCE_RANGES } from "@/lib/reference-ranges";

function BookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5c-.8 0-1.5-.7-1.5-1.5v-13Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5v-13Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WarningIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 3.5 2.5 20.5h19L12 3.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 9.5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="17.2" r="0.9" fill="currentColor" />
    </svg>
  );
}

function CartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 4h2l2.4 12.1a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 8H6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="21" r="1.3" fill="currentColor" />
      <circle cx="17.5" cy="21" r="1.3" fill="currentColor" />
    </svg>
  );
}

interface SeverityStyle {
  label: string;
  Icon: (props: { className?: string }) => React.ReactElement;
  iconClass: string;
  cardClass: string;
  badgeClass: string;
  valueClass: string;
  tagClass: string;
}

const SEVERITY_STYLES: Record<Severity, SeverityStyle> = {
  reference: {
    label: "참고",
    Icon: BookIcon,
    iconClass: "text-slate-400",
    cardClass: "bg-white border-gray-200",
    badgeClass: "bg-slate-100 text-slate-500",
    valueClass: "text-gray-900",
    tagClass: "bg-slate-100 text-slate-500",
  },
  borderline: {
    label: "경계",
    Icon: WarningIcon,
    iconClass: "text-amber-500",
    cardClass: "bg-amber-50 border-amber-300",
    badgeClass: "bg-amber-200 text-amber-800",
    valueClass: "text-amber-900",
    tagClass: "bg-amber-100 text-amber-800",
  },
  caution: {
    label: "주의",
    Icon: WarningIcon,
    iconClass: "text-red-500",
    cardClass: "bg-red-50 border-red-300",
    badgeClass: "bg-red-200 text-red-800",
    valueClass: "text-red-900",
    tagClass: "bg-red-100 text-red-800",
  },
};

function FlaggedItemCard({ item }: { item: FlaggedItem }) {
  const style = SEVERITY_STYLES[item.severity];
  const { Icon } = style;

  return (
    <div className={`rounded-2xl border p-5 ${style.cardClass}`}>
      <div className="flex flex-wrap items-center gap-3">
        <Icon className={`h-5 w-5 shrink-0 ${style.iconClass}`} />
        <span className="text-lg font-bold text-gray-900">{item.label}</span>
        <span className={`rounded-full px-3 py-1 text-sm font-bold ${style.badgeClass}`}>{style.label}</span>
        <span className={`text-lg font-bold ${style.valueClass}`}>
          {item.value}
          {item.unit ? ` ${item.unit}` : ""}
        </span>
      </div>

      {item.referenceRangeText && (
        <div className="mt-3">
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${style.tagClass}`}>
            정상 범위 {item.referenceRangeText}
          </span>
        </div>
      )}

      <p className="mt-3 leading-relaxed text-gray-700">{item.explanation}</p>
    </div>
  );
}

function AnalysisSection({ flaggedItems }: { flaggedItems: FlaggedItem[] }) {
  return (
    <section>
      <h1 className="text-2xl font-bold text-gray-900">내 건강 분석 결과</h1>
      <p className="mt-2 text-gray-400">정상 범위를 벗어난 항목을 확인하세요</p>

      {flaggedItems.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 text-gray-700">
          정상 범위를 벗어난 항목이 없어요. 전반적으로 건강한 상태예요.
        </div>
      ) : (
        <>
          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-gray-200 bg-white p-5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-teal-500 text-sm text-teal-500">
              i
            </span>
            <span className="text-gray-900">
              확인이 필요한 항목 <span className="font-bold text-teal-600">{flaggedItems.length}개</span>가 있습니다
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-4">
            {flaggedItems.map((item) => (
              <FlaggedItemCard key={item.item} item={item} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function SupplementCard({ supplement, index }: { supplement: SupplementRecommendation; index: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="flex items-center gap-3 bg-teal-50 px-5 py-4">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-500 text-sm font-bold text-white">
          {index}
        </span>
        <span className="text-lg font-bold text-gray-900">{supplement.name}</span>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap gap-2">
          {supplement.relatedItems.map((item) => (
            <span key={item} className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-700">
              {REFERENCE_RANGES[item].label}
            </span>
          ))}
        </div>

        <p className="mt-4 leading-relaxed text-gray-700">{supplement.reasoning}</p>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3">
          <span className="text-gray-500">권장 용량</span>
          <span className="font-bold text-teal-600">{supplement.dosage}</span>
        </div>

        <a
          href={supplement.coupangUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-950 py-4 font-bold text-white hover:bg-blue-900"
        >
          <CartIcon className="h-5 w-5" />
          쿠팡에서 구매하기
        </a>
      </div>
    </div>
  );
}

function InsightCard({ summary }: { summary: AnalyzeSummary }) {
  return (
    <div className="rounded-2xl border border-teal-100 bg-teal-50 p-5">
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-teal-500 text-sm text-teal-500">
          i
        </span>
        <span className="text-lg font-bold text-gray-900">{summary.title}</span>
      </div>
      <p className="mt-2 leading-relaxed text-gray-700">{summary.description}</p>
    </div>
  );
}

function DisclaimerFooter() {
  return (
    <div className="mt-8 rounded-2xl bg-gray-100 p-5 text-center text-sm leading-relaxed text-gray-500">
      <p>본 추천은 참고용 정보이며 의료 진단을 대체하지 않습니다.</p>
      <p>영양제 복용 전 전문 의료인과 상담하시길 권장합니다.</p>
    </div>
  );
}

function SupplementSection({ supplements, summary }: { supplements: SupplementRecommendation[]; summary: AnalyzeSummary }) {
  return (
    <section className="mt-10 border-t border-dashed border-gray-300 pt-10">
      <h2 className="text-2xl font-bold text-gray-900">맞춤 영양제 추천</h2>
      <p className="mt-2 text-gray-400">입력하신 건강 수치를 기반으로 선별했어요</p>

      {supplements.length > 0 && (
        <div className="mt-6 flex flex-col gap-4">
          {supplements.map((supplement, i) => (
            <SupplementCard key={supplement.name} supplement={supplement} index={i + 1} />
          ))}
        </div>
      )}

      <div className="mt-4">
        <InsightCard summary={summary} />
      </div>

      <DisclaimerFooter />
    </section>
  );
}

export default function ResultView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (searchParams.get("mock") === "1" && process.env.NODE_ENV !== "production" && !loadAnalyzeResult()) {
      saveAnalyzeResult(MOCK_ANALYZE_RESPONSE);
    }

    const loaded = loadAnalyzeResult();
    if (!loaded) {
      router.replace("/health-input");
      return;
    }

    setResult(loaded);
    setLoading(false);
  }, [router, searchParams]);

  if (loading || !result) {
    return <div className="mx-auto max-w-3xl px-6 py-20 text-center text-gray-400">불러오는 중...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <AnalysisSection flaggedItems={result.flaggedItems} />
      <SupplementSection supplements={result.supplements} summary={result.summary} />
    </div>
  );
}
