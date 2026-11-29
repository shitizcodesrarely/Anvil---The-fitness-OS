import { Flame } from "lucide-react";
import { cn } from "../lib/cn";

export default function Logo({ showWordmark = true, className }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="size-7 shrink-0 rounded-xs bg-ember flex items-center justify-center">
        <Flame className="size-4 text-bg" strokeWidth={2.5} />
      </div>
      {showWordmark && (
        <span className="font-display font-semibold tracking-tight text-ink">
          ANVIL
        </span>
      )}
    </div>
  );
}
