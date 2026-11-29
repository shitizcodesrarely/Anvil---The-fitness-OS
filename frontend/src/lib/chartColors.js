/**
 * Recharts/SVG chart props don't reliably resolve CSS custom
 * properties, so chart code needs literal values. Keep these in sync
 * with the --color-* tokens in src/index.css by hand.
 */
export const chartColors = {
  ember: "#ff6b35",
  emberMuted: "#3a2317",
  steel: "#6c8eae",
  success: "#4fb477",
  surfaceElevated: "#1d2023",
  border: "#2a2d31",
  inkFaint: "#5f646c",
  inkMuted: "#9ba0a8",
};
