import { Utensils } from "lucide-react";
import PageHeader from "../components/layout/PageHeader";
import ModulePlaceholder from "../components/layout/ModulePlaceholder";

export default function Nutrition() {
  return (
    <>
      <PageHeader title="Nutrition" />
      <div className="p-5 md:p-8">
        <ModulePlaceholder icon={Utensils} note="Meals, macros, water and daily targets land here next." />
      </div>
    </>
  );
}
