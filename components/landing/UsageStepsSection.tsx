interface StepCardProps {
  icon: string;
  step: number;
  title: string;
  description: string;
}

function StepCard({ icon, step, title, description }: StepCardProps) {
  return (
    <div className="flex items-start gap-4 rounded-2xl bg-teal-50 p-6">
      <div className="flex flex-col items-center gap-2">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl">
          {icon}
        </span>
        <span className="rounded-full bg-teal-100 px-2 py-0.5 text-xs font-bold text-teal-600">
          STEP {step}
        </span>
      </div>
      <div>
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>
    </div>
  );
}

export default function UsageStepsSection() {
  return (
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
  );
}
