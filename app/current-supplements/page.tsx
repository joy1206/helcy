import AppHeader from "@/components/layout/AppHeader";
import CurrentSupplementsForm from "@/components/supplements/CurrentSupplementsForm";

export default function CurrentSupplementsPage() {
  return (
    <>
      <AppHeader backHref="/health-input" />
      <CurrentSupplementsForm />
    </>
  );
}
