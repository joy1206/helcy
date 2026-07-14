"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadSupplementCheckResult } from "@/lib/session-storage";
import type { SupplementCheckRecommendation, SupplementCheckResponse, SupplementReviewItem, SupplementReviewStatus } from "@/lib/types";

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 12.5l2.5 2.5L16 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WarningTriangleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 3.5 2.5 20.5h19L12 3.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 9.5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="17.2" r="0.9" fill="currentColor" />
    </svg>
  );
}

function AlertCircleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 7.5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="16" r="0.9" fill="currentColor" />
    </svg>
  );
}

function CircleMinusIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 12h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function InfoCircleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="8" r="0.9" fill="currentColor" />
      <path d="M12 11v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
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

interface StatusStyle {
  label: string;
  Icon: (props: { className?: string }) => React.ReactElement;
  dotClass: string;
  iconClass: string;
  cardClass: string;
  badgeClass: string;
}

const STATUS_STYLES: Record<SupplementReviewStatus, StatusStyle> = {
  적합: {
    label: "적합",
    Icon: CheckCircleIcon,
    dotClass: "bg-emerald-500",
    iconClass: "text-emerald-600",
    cardClass: "border-emerald-200 bg-emerald-50",
    badgeClass: "bg-emerald-100 text-emerald-700",
  },
  주의: {
    label: "주의",
    Icon: WarningTriangleIcon,
    dotClass: "bg-amber-500",
    iconClass: "text-amber-600",
    cardClass: "border-amber-200 bg-amber-50",
    badgeClass: "bg-amber-100 text-amber-700",
  },
  용량과다: {
    label: "용량과다",
    Icon: AlertCircleIcon,
    dotClass: "bg-orange-500",
    iconClass: "text-orange-600",
    cardClass: "border-orange-200 bg-orange-50",
    badgeClass: "bg-orange-100 text-orange-700",
  },
  용량부족: {
    label: "용량 부족",
    Icon: AlertCircleIcon,
    dotClass: "bg-orange-500",
    iconClass: "text-orange-600",
    cardClass: "border-orange-200 bg-orange-50",
    badgeClass: "bg-orange-100 text-orange-700",
  },
  불필요: {
    label: "불필요",
    Icon: CircleMinusIcon,
    dotClass: "bg-slate-400",
    iconClass: "text-slate-500",
    cardClass: "border-slate-200 bg-slate-50",
    badgeClass: "bg-slate-100 text-slate-600",
  },
  확인불가: {
    label: "확인불가",
    Icon: InfoCircleIcon,
    dotClass: "bg-sky-500",
    iconClass: "text-sky-600",
    cardClass: "border-sky-200 bg-sky-50",
    badgeClass: "bg-sky-100 text-sky-700",
  },
};

const STATUS_ORDER: SupplementReviewStatus[] = ["적합", "주의", "용량과다", "용량부족", "불필요", "확인불가"];

function SupplementReviewCard({ item }: { item: SupplementReviewItem }) {
  const style = STATUS_STYLES[item.status];
  const { Icon } = style;
  const showRecommendation = item.recommendation.trim() !== "";

  return (
    <div className={`rounded-2xl border p-5 ${style.cardClass}`}>
      <div className="flex flex-wrap items-center gap-3">
        <Icon className={`h-6 w-6 shrink-0 ${style.iconClass}`} />
        <span className="text-lg font-bold text-gray-900">{item.name}</span>
        <span className={`ml-auto rounded-full px-3 py-1 text-sm font-bold ${style.badgeClass}`}>{style.label}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <span className="rounded-full bg-white px-3 py-1 text-sm text-gray-600">{item.estimatedDosagePerPill}</span>
        <span className="rounded-full bg-white px-3 py-1 text-sm text-gray-600">
          복용량 <span className="font-semibold text-gray-900">{item.dailyIntake}</span>
        </span>
      </div>

      <p className="mt-3 leading-relaxed text-gray-700">{item.comment}</p>

      {showRecommendation && (
        <div className="mt-3 rounded-xl bg-white px-4 py-3">
          <p className="text-sm font-bold text-gray-900">권장사항</p>
          <p className="mt-1 text-sm text-gray-700">{item.recommendation}</p>
        </div>
      )}
    </div>
  );
}

function AdditionalRecommendationCard({ recommendation, index }: { recommendation: SupplementCheckRecommendation; index: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="flex items-center gap-3 bg-teal-50 px-5 py-4">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-500 text-sm font-bold text-white">{index}</span>
        <span className="text-lg font-bold text-gray-900">{recommendation.name}</span>
      </div>

      <div className="p-5">
        <p className="leading-relaxed text-gray-700">{recommendation.reason}</p>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3">
          <span className="text-gray-500">권장 용량</span>
          <span className="font-bold text-teal-600">{recommendation.dosage}</span>
        </div>

        <a
          href={recommendation.coupangUrl}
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

export default function SupplementCheckResultView() {
  const router = useRouter();
  const [result, setResult] = useState<SupplementCheckResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loaded = loadSupplementCheckResult();
    if (!loaded) {
      router.replace("/health-input");
      return;
    }
    setResult(loaded);
    setLoading(false);
  }, [router]);

  if (loading || !result) {
    return <div className="mx-auto max-w-3xl px-6 py-20 text-center text-gray-400">불러오는 중...</div>;
  }

  const statusCounts = STATUS_ORDER.map((status) => ({
    status,
    count: result.supplementReview.filter((item) => item.status === status).length,
  })).filter((entry) => entry.count > 0);

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold text-gray-900">현재 복용 중인 영양제 평가</h1>
      <p className="mt-2 text-gray-400">입력하신 영양제를 건강 수치 기반으로 평가했어요</p>

      {statusCounts.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5">
          {statusCounts.map((entry, i) => (
            <div key={entry.status} className="flex items-center gap-2">
              {i > 0 && <span className="h-4 w-px bg-gray-200" />}
              <span className={`h-2.5 w-2.5 rounded-full ${STATUS_STYLES[entry.status].dotClass}`} />
              <span className="text-gray-900">
                {STATUS_STYLES[entry.status].label} <span className="font-bold">{entry.count}</span>
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-4">
        {result.supplementReview.map((item) => (
          <SupplementReviewCard key={item.name} item={item} />
        ))}
      </div>

      {result.additionalRecommendations.length > 0 && (
        <section className="mt-10 border-t border-dashed border-gray-300 pt-10">
          <h2 className="text-2xl font-bold text-gray-900">추가로 드시면 좋아요 💊</h2>
          <p className="mt-2 text-gray-400">건강 수치와 연령을 고려해 추가 권장 영양제를 선별했어요</p>
          <div className="mt-6 flex flex-col gap-4">
            {result.additionalRecommendations.map((rec, i) => (
              <AdditionalRecommendationCard key={rec.name} recommendation={rec} index={i + 1} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-8 rounded-2xl bg-gray-100 p-5 text-center text-sm leading-relaxed text-gray-500">
        <p>본 추천은 참고용 정보이며 의료 진단을 대체하지 않습니다.</p>
        <p>영양제 복용 전 전문 의료인과 상담하시길 권장합니다.</p>
      </div>
    </div>
  );
}
