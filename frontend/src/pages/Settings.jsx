import { Settings as SettingsIcon } from "lucide-react";
import PageHeader from "../components/layout/PageHeader";
import ModulePlaceholder from "../components/layout/ModulePlaceholder";

export default function Settings() {
  return (
    <>
      <PageHeader title="Settings" />
      <div className="p-5 md:p-8">
        <ModulePlaceholder icon={SettingsIcon} note="Account, notifications, units and privacy controls land here next." />
      </div>
    </>
  );
}
