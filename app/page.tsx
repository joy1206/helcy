import Link from "next/link";
import AppHeader from "@/components/layout/AppHeader";
import UsageStepsSection from "@/components/landing/UsageStepsSection";

export default function Home() {
  return (
    <>
      <AppHeader />
      <section className="bg-teal-50 px-6 py-20 text-center">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-4xl font-bold leading-snug text-gray-900">
            건강검진 결과로
            <br />
            <span className="text-teal-600">나에게 맞는 영양제</span>를
            <br />
            찾아보세요
          </h1>
          <p className="mt-6 text-lg text-gray-400">
            AI가 내 수치를 분석하고
            <br />
            꼭 필요한 영양제만 추천해드려요
          </p>
          <Link
            href="/health-input"
            className="mx-auto mt-10 flex w-fit items-center justify-center gap-2 rounded-full bg-teal-500 px-10 py-4 text-lg font-bold text-white transition-colors hover:bg-teal-600"
          >
            시작하기
            <span aria-hidden="true">›</span>
          </Link>
        </div>
      </section>
      <UsageStepsSection />
    </>
  );
}
