interface StepCardProps {
  icon: string;
  step: number;
  title: string;
  description: string;
}

export default function StepCard({
  icon,
  step,
  title,
  description,
}: StepCardProps) {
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
