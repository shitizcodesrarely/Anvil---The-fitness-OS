import { Star } from "lucide-react";
import { cn } from "../../lib/cn";

export default function FavoriteButton({ active, onToggle, className }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        // Cards are wrapped in a link; toggling must not navigate.
        e.preventDefault();
        e.stopPropagation();
        onToggle();
      }}
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      aria-pressed={active}
      className={cn(
        "size-8 shrink-0 rounded-sm flex items-center justify-center transition-colors duration-150",
        active ? "text-ember hover:text-ember-hover" : "text-ink-faint hover:text-ink",
        className,
      )}
    >
      <Star className="size-4" strokeWidth={2} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
