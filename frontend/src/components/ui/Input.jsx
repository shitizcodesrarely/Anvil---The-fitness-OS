import { forwardRef, useId } from "react";
import { cn } from "../../lib/cn";

/**
 * Text input with an attached label. Renders inline error/hint text
 * below the field rather than relying on placeholder text for meaning.
 */
const Input = forwardRef(
  (
    {
      label,
      hint,
      error,
      icon: Icon,
      suffix,
      className,
      id,
      required = false,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-ink-muted"
          >
            {label}
            {required && <span className="text-ember ml-0.5">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {Icon && (
            <Icon
              className="absolute left-3 size-4 text-ink-faint pointer-events-none"
              strokeWidth={2}
            />
          )}

          <input
            ref={ref}
            id={inputId}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
            }
            className={cn(
              "w-full h-10 rounded-sm bg-surface border text-ink text-sm",
              "placeholder:text-ink-faint",
              "transition-colors duration-150 ease-out",
              "focus:outline-none focus:border-ember",
              Icon ? "pl-9" : "pl-3",
              suffix ? "pr-9" : "pr-3",
              error ? "border-danger" : "border-border hover:border-ink-faint",
              className,
            )}
            {...props}
          />

          {suffix && (
            <div className="absolute right-3 text-ink-faint text-sm">
              {suffix}
            </div>
          )}
        </div>

        {error ? (
          <span id={`${inputId}-error`} className="text-xs text-danger">
            {error}
          </span>
        ) : hint ? (
          <span id={`${inputId}-hint`} className="text-xs text-ink-faint">
            {hint}
          </span>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
