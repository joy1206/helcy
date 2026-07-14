import Link from "next/link";

interface CtaButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: "teal" | "white";
  className?: string;
}

export default function CtaButton({
  href,
  children,
  variant = "teal",
  className = "",
}: CtaButtonProps) {
  return (
    <Link
      href={href}
      className={`mx-auto flex w-fit items-center justify-center gap-2 rounded-full px-10 py-4 text-lg font-bold transition-colors ${
        variant === "teal"
          ? "bg-teal-500 text-white hover:bg-teal-600"
          : "bg-white text-teal-600 hover:bg-teal-50"
      } ${className}`}
    >
      {children}
    </Link>
  );
}
