interface AudienceCardProps {
  icon: string;
  text: string;
}

export default function AudienceCard({ icon, text }: AudienceCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-5">
      <span className="text-xl">{icon}</span>
      <span className="text-base font-medium text-gray-900">{text}</span>
    </div>
  );
}
