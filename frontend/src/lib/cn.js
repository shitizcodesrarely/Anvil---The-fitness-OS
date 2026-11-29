import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge conditional class names and resolve Tailwind conflicts.
 * Every ui/ component should compose classes through this.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
