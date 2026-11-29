import {
  LayoutDashboard,
  Dumbbell,
  Library,
  History,
  BarChart3,
  Utensils,
  Trophy,
  User,
  Settings,
} from "lucide-react";

/**
 * Single source of truth for navigation. `section` groups items in the
 * desktop sidebar. `mobile: true` marks the 5 items that fit in the
 * bottom tab bar — the rest (history, analytics, achievements,
 * settings) stay one tap away via Profile on small screens, and are
 * always visible in the full sidebar on desktop.
 */
export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: LayoutDashboard, section: "Overview", mobile: true },
  { id: "workout", label: "Workout Logger", shortLabel: "Workout", path: "/workout", icon: Dumbbell, section: "Train", mobile: true },
  { id: "library", label: "Exercise Library", shortLabel: "Library", path: "/library", icon: Library, section: "Train", mobile: true },
  { id: "history", label: "History", path: "/history", icon: History, section: "Train", mobile: false },
  { id: "analytics", label: "Analytics", path: "/analytics", icon: BarChart3, section: "Train", mobile: false },
  { id: "nutrition", label: "Nutrition", path: "/nutrition", icon: Utensils, section: "Track", mobile: true },
  { id: "achievements", label: "Achievements", path: "/achievements", icon: Trophy, section: "Track", mobile: false },
  { id: "profile", label: "Profile", path: "/profile", icon: User, section: "You", mobile: true },
  { id: "settings", label: "Settings", path: "/settings", icon: Settings, section: "You", mobile: false },
];

export const NAV_SECTIONS = ["Overview", "Train", "Track"];

export const MOBILE_NAV_ITEMS = NAV_ITEMS.filter((item) => item.mobile);

/** Items reachable on mobile only through Profile, not the tab bar. */
export const PROFILE_SHORTCUTS = NAV_ITEMS.filter(
  (item) => !item.mobile && item.id !== "settings",
);
