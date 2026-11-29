import { NavLink } from "react-router-dom";
import { MOBILE_NAV_ITEMS } from "../../lib/nav";
import { cn } from "../../lib/cn";

export default function MobileTabBar() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 border-t border-border bg-surface/95 backdrop-blur">
      <div className="flex items-stretch justify-around px-1 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom,0px))]">
        {MOBILE_NAV_ITEMS.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            className="flex-1 flex flex-col items-center justify-center gap-1 py-1 min-w-0"
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={cn("size-5", isActive ? "text-ember" : "text-ink-faint")}
                  strokeWidth={2}
                />
                <span
                  className={cn(
                    "text-[11px] font-medium truncate max-w-full",
                    isActive ? "text-ink" : "text-ink-faint",
                  )}
                >
                  {item.shortLabel ?? item.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
