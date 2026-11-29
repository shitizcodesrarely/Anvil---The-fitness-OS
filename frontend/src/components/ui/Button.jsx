import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn";

const VARIANTS = {
  primary:
    "bg-ember text-bg hover:bg-ember-hover active:bg-ember disabled:bg-ember/40",
  secondary:
    "bg-surface-elevated text-ink border border-border hover:bg-surface-hover disabled:opacity-40",
  outline:
    "bg-transparent text-ink border border-border hover:border-ink-faint hover:bg-surface disabled:opacity-40",
  ghost:
    "bg-transparent text-ink-muted hover:text-ink hover:bg-surface disabled:opacity-40",
  danger:
    "bg-danger text-ink hover:bg-danger/90 disabled:bg-danger/40",
};

const SIZES = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-5 text-base gap-2",
};

const ICON_SIZES = {
  sm: "size-4",
  md: "size-4",
  lg: "size-5",
};

/**
 * Primary interactive control. Weight of the action should decide the
 * variant — one `primary` button per view/section, everything else is
 * `secondary`, `outline` or `ghost`.
 */
const Button = forwardRef(
  (
    {
      children,
      variant = "primary",
      size = "md",
      icon: Icon,
      iconPosition = "left",
      loading = false,
      disabled = false,
      className,
      type = "button",
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={cn(
          "inline-flex items-center justify-center font-medium rounded-sm",
          "transition-colors duration-150 ease-out",
          "disabled:cursor-not-allowed",
          VARIANTS[variant],
          SIZES[size],
          className,
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className={cn(ICON_SIZES[size], "animate-spin")} />
        ) : (
          <>
            {Icon && iconPosition === "left" && (
              <Icon className={ICON_SIZES[size]} strokeWidth={2} />
            )}
            {children}
            {Icon && iconPosition === "right" && (
              <Icon className={ICON_SIZES[size]} strokeWidth={2} />
            )}
          </>
        )}
      </button>
    );
  },
);

Button.displayName = "Button";

export default Button;
