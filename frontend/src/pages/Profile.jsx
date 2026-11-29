import { NavLink } from "react-router-dom";
import { User, ChevronRight, Settings, LogOut } from "lucide-react";
import PageHeader from "../components/layout/PageHeader";
import ModulePlaceholder from "../components/layout/ModulePlaceholder";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import { PROFILE_SHORTCUTS } from "../lib/nav";

export default function Profile() {
  const { user, logout } = useAuth();

  return (
    <>
      <PageHeader title="Profile" description={user?.email} />
      <div className="p-5 md:p-8 flex flex-col gap-6">
        <ModulePlaceholder icon={User} note="Measurements, goals, PR highlights and activity heatmap land here next." />

        {/* On mobile, History/Analytics/Achievements/Settings live here
            rather than in the 5-slot tab bar. Desktop already has them
            in the sidebar, so this list only needs to render below md. */}
        <Card className="md:hidden p-0 overflow-hidden">
          {[...PROFILE_SHORTCUTS, { id: "settings", label: "Settings", path: "/settings", icon: Settings }].map(
            (item, i, arr) => (
              <NavLink
                key={item.id}
                to={item.path}
                className={`flex items-center justify-between px-4 h-12 text-sm text-ink ${
                  i !== arr.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <span className="flex items-center gap-3">
                  <item.icon className="size-4 text-ink-faint" strokeWidth={2} />
                  {item.label}
                </span>
                <ChevronRight className="size-4 text-ink-faint" />
              </NavLink>
            ),
          )}
        </Card>

        <Button variant="outline" icon={LogOut} onClick={logout} className="self-start md:hidden">
          Log out
        </Button>
      </div>
    </>
  );
}
