import AppHeader from "@/components/layout/AppHeader";
import SupplementCheckResultView from "@/components/supplements/SupplementCheckResultView";

export default function SupplementCheckResultPage() {
  return (
    <>
      <AppHeader backHref="/current-supplements" />
      <SupplementCheckResultView />
    </>
  );
}
