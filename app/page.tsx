import AppHeader from "@/components/layout/AppHeader";
import StepCard from "@/components/landing/StepCard";
import AudienceCard from "@/components/landing/AudienceCard";
import CtaButton from "@/components/landing/CtaButton";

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
          <CtaButton href="/health-input" className="mt-10">
            시작하기
            <span aria-hidden="true">›</span>
          </CtaButton>
        </div>
      </section>

      <section className="bg-white px-6 py-16">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-center text-2xl font-bold text-gray-900">
            이렇게 사용해요
          </h2>
          <div className="mt-8 flex flex-col gap-4">
            <StepCard
              icon="📋"
              step={1}
              title="건강검진 수치 입력"
              description="최근 건강검진 결과지의 수치를 입력해요. 아는 항목만 입력해도 괜찮아요."
            />
            <StepCard
              icon="🔍"
              step={2}
              title="AI가 내 수치 분석"
              description="입력한 수치를 의학적 정상 범위와 비교해 주의가 필요한 항목을 파악해요."
            />
            <StepCard
              icon="💊"
              step={3}
              title="맞춤 영양제 추천"
              description="내 건강 상태에 꼭 맞는 영양제와 복용법을 확인하고 바로 구매까지 연결해요."
            />
          </div>
        </div>
      </section>

      <section className="bg-teal-50 px-6 py-16">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-center text-2xl font-bold text-gray-900">
            이런 분들께 추천해요
          </h2>
          <p className="mt-2 text-center text-gray-400">
            해당되신다면 지금 바로 사용해보세요
          </p>
          <div className="mt-8 flex flex-col gap-4">
            <AudienceCard
              icon="🤔"
              text="건강검진을 받았는데 수치가 뭔지 모르겠는 분"
            />
            <AudienceCard icon="💭" text="영양제를 뭘 먹어야 할지 모르는 분" />
            <AudienceCard
              icon="✅"
              text="지금 먹는 영양제가 나한테 맞는지 궁금한 분"
            />
          </div>
        </div>
      </section>

      <section className="bg-teal-600 px-6 py-16 text-center">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-2xl font-bold text-white">
            지금 바로 시작해보세요
          </h2>
          <p className="mt-2 text-teal-100">
            건강검진 결과지를 준비하고
            <br />
            수치를 입력해보세요
          </p>
          <CtaButton href="/health-input" variant="white" className="mt-8">
            건강검진 결과 입력하기
            <span aria-hidden="true">›</span>
          </CtaButton>
          <p className="mt-6 text-xs text-teal-100">
            ※ 본 서비스는 의료 진단을 대체하지 않습니다
          </p>
        </div>
      </section>
    </>
  );
}
