import { useEffect, useRef, useState, useId } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../../lib/cn";

/**
 * options: [{ value, label }]
 */
export default function Select({
  label,
  options,
  value,
  onChange,
  placeholder = "Select",
  error,
  className,
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef(null);
  const listId = useId();

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    function onClickOutside(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function handleKeyDown(e) {
    if (!open && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) {
      e.preventDefault();
      setOpen(true);
      setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));
      return;
    }
    if (!open) return;

    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      onChange(options[activeIndex].value);
      setOpen(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5 w-full" ref={rootRef}>
      {label && (
        <span className="text-sm font-medium text-ink-muted">{label}</span>
      )}

      <div className="relative">
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={handleKeyDown}
          className={cn(
            "w-full h-10 px-3 rounded-sm bg-surface border text-sm text-left",
            "flex items-center justify-between gap-2",
            "transition-colors duration-150 ease-out",
            "focus:outline-none focus:border-ember",
            error ? "border-danger" : "border-border hover:border-ink-faint",
            className,
          )}
        >
          <span className={selected ? "text-ink" : "text-ink-faint"}>
            {selected ? selected.label : placeholder}
          </span>
          <ChevronDown
            className={cn(
              "size-4 text-ink-faint transition-transform duration-150",
              open && "rotate-180",
            )}
          />
        </button>

        {open && (
          <ul
            id={listId}
            role="listbox"
            className={cn(
              "absolute z-20 mt-1.5 w-full max-h-60 overflow-auto",
              "bg-surface-elevated border border-border rounded-sm shadow-md py-1",
            )}
          >
            {options.map((opt, i) => {
              const isSelected = opt.value === value;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex items-center justify-between gap-2 px-3 py-2 text-sm cursor-pointer",
                    i === activeIndex ? "bg-surface-hover" : "",
                    isSelected ? "text-ink" : "text-ink-muted",
                  )}
                >
                  {opt.label}
                  {isSelected && <Check className="size-4 text-ember" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
}
