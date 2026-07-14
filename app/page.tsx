import Link from "next/link";
import AppHeader from "@/components/layout/AppHeader";

export default function Home() {
  return (
    <>
      <AppHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-16 text-center">
        <h1 className="text-4xl font-bold leading-snug text-gray-900">
          건강검진 결과를 입력하면
          <br />
          <span className="text-teal-600">맞춤 영양제</span>를 추천해드려요
        </h1>
        <p className="mt-4 text-lg text-gray-400">
          내 수치에 맞는 영양제, 지금 복용 중인 영양제까지 한 번에 확인하세요
        </p>
        <Link
          href="/health-input"
          className="mx-auto mt-10 flex w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-teal-500 py-4 text-lg font-bold text-white transition-colors hover:bg-teal-600"
        >
          시작하기
          <span aria-hidden="true">›</span>
        </Link>
      </main>
    </>
  );
}
