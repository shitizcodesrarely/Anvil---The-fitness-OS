import { Trophy } from "lucide-react";
import PageHeader from "../components/layout/PageHeader";
import ModulePlaceholder from "../components/layout/ModulePlaceholder";

export default function Achievements() {
  return (
    <>
      <PageHeader title="Achievements" />
      <div className="p-5 md:p-8">
        <ModulePlaceholder icon={Trophy} note="XP, levels, badges and milestones land here next." />
      </div>
    </>
  );
}
