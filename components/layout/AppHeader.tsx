import Link from "next/link";

interface AppHeaderProps {
  backHref?: string;
  backLabel?: string;
}

export default function AppHeader({ backHref, backLabel = "다시 입력" }: AppHeaderProps) {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="relative mx-auto flex max-w-3xl items-center justify-center px-6 py-4">
        {backHref && (
          <Link
            href={backHref}
            className="absolute left-6 flex items-center gap-1 text-gray-600 hover:text-gray-900"
          >
            <span aria-hidden="true">←</span>
            <span className="font-medium">{backLabel}</span>
          </Link>
        )}
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-500">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-white" aria-hidden="true">
              <path
                d="M19 4C12 4 5 8 5 16c0 2 1 3 3 3 8 0 12-7 12-14 0-.5 0-1-.3-1.3C19.4 3.4 19.2 4 19 4Z"
                fill="currentColor"
              />
              <path d="M8 18C10 14 13 10 18 6" stroke="#14b8a6" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </span>
          <p className="text-2xl">
            <span className="font-bold text-teal-600">헬씨</span>{" "}
            <span className="font-normal text-gray-400">Helcy</span>
          </p>
        </span>
      </div>
    </header>
  );
}
