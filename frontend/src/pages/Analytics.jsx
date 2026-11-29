import { BarChart3 } from "lucide-react";
import PageHeader from "../components/layout/PageHeader";
import ModulePlaceholder from "../components/layout/ModulePlaceholder";

export default function Analytics() {
  return (
    <>
      <PageHeader title="Analytics" />
      <div className="p-5 md:p-8">
        <ModulePlaceholder icon={BarChart3} note="Volume, strength progression and consistency charts land here next." />
      </div>
    </>
  );
}
