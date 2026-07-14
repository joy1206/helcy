import { Suspense } from "react";
import AppHeader from "@/components/layout/AppHeader";
import ResultView from "@/components/result/ResultView";

export default function ResultPage() {
  return (
    <>
      <AppHeader backHref="/health-input" />
      <Suspense fallback={<div className="mx-auto max-w-3xl px-6 py-20 text-center text-gray-400">불러오는 중...</div>}>
        <ResultView />
      </Suspense>
    </>
  );
}
