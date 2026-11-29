import { cn } from "../../lib/cn";

export default function Skeleton({ className }) {
  return (
    <div
      className={cn("animate-pulse rounded-sm bg-surface-elevated", className)}
      aria-hidden="true"
    />
  );
}
