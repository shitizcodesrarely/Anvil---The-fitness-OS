import { useState } from "react";
import { NavLink } from "react-router-dom";
import { ChevronsLeft, ChevronsRight, LogOut } from "lucide-react";
import { NAV_ITEMS, NAV_SECTIONS } from "../../lib/nav";
import { cn } from "../../lib/cn";
import { useAuth } from "../../context/AuthContext";
import Logo from "../Logo";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col shrink-0 h-screen sticky top-0 border-r border-border bg-surface",
        "transition-[width] duration-150 ease-out",
        collapsed ? "w-[76px]" : "w-60",
      )}
    >
      <div className="h-16 flex items-center px-4 border-b border-border">
        <Logo showWordmark={!collapsed} />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section} className="mb-5 last:mb-0">
            {!collapsed && (
              <div className="px-2 mb-1.5 text-xs font-medium text-ink-faint uppercase tracking-wide">
                {section}
              </div>
            )}
            <div className="flex flex-col gap-0.5">
              {NAV_ITEMS.filter((item) => item.section === section).map((item) => (
                <NavLink
                  key={item.id}
                  to={item.path}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      "group relative flex items-center gap-3 h-10 px-2.5 rounded-sm text-sm font-medium",
                      "transition-colors duration-150 ease-out",
                      collapsed && "justify-center px-0",
                      isActive
                        ? "bg-surface-elevated text-ink"
                        : "text-ink-muted hover:text-ink hover:bg-surface-elevated/60",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-0.5 rounded-full bg-ember" />
                      )}
                      <item.icon
                        className={cn("size-4 shrink-0", isActive ? "text-ember" : "text-ink-faint group-hover:text-ink-muted")}
                        strokeWidth={2}
                      />
                      {!collapsed && item.label}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-3 flex flex-col gap-1">
        {!collapsed && user && (
          <div className="flex items-center gap-2.5 px-2.5 py-2 mb-1">
            <div className="size-8 shrink-0 rounded-full bg-surface-elevated border border-border flex items-center justify-center text-sm font-medium text-ink">
              {user.name?.[0]?.toUpperCase() ?? "?"}
            </div>
            <div className="min-w-0">
              <div className="text-sm text-ink truncate">{user.name}</div>
              <div className="text-xs text-ink-faint truncate">{user.email}</div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={logout}
          title={collapsed ? "Log out" : undefined}
          className={cn(
            "flex items-center gap-2 h-9 w-full px-2.5 rounded-sm text-sm text-ink-faint",
            "hover:text-danger hover:bg-danger-muted transition-colors duration-150 ease-out",
            collapsed && "justify-center px-0",
          )}
        >
          <LogOut className="size-4" />
          {!collapsed && "Log out"}
        </button>

        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "flex items-center gap-2 h-9 w-full px-2.5 rounded-sm text-sm text-ink-faint",
            "hover:text-ink hover:bg-surface-elevated/60 transition-colors duration-150 ease-out",
            collapsed && "justify-center px-0",
          )}
        >
          {collapsed ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
          {!collapsed && "Collapse"}
        </button>
      </div>
    </aside>
  );
}
