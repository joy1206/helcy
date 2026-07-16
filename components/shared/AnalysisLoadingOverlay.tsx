"use client";

import { useEffect, useState } from "react";

interface AnalysisLoadingOverlayProps {
  messages: string[];
}

export default function AnalysisLoadingOverlay({
  messages,
}: AnalysisLoadingOverlayProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 5000);
    return () => clearInterval(id);
  }, [messages]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-white/95 px-6 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-500">
        <span className="h-8 w-8 animate-pulse rounded-full bg-white/80" />
      </span>
      <p className="text-lg font-bold text-gray-900">{messages[index]}</p>
      <div className="h-2 w-64 max-w-full overflow-hidden rounded-full bg-teal-100">
        <div className="h-full w-1/3 animate-loading-bar rounded-full bg-teal-500" />
      </div>
    </div>
  );
}
