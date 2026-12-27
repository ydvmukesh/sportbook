"use client";

import { IconCircleXFilled, IconSearch } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type SbSearchInputProps = {
  value?: string;
  onChange?: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  /** Initial expanded state when uncontrolled. Defaults to `true`. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** When `true`, renders an icon-only trigger when collapsed and expands on click. */
  collapsible?: boolean;
  readOnly?: boolean;
  className?: string;
  inputClassName?: string;
};

/** Reusable toolbar search box supporting default-open, collapsed, and click-to-expand modes. */
export function SbSearchInput({
  value,
  onChange,
  placeholder,
  ariaLabel,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  collapsible = false,
  readOnly = false,
  className,
  inputClassName,
}: SbSearchInputProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const inputRef = useRef<HTMLInputElement>(null);
  const isOpen = controlledOpen ?? uncontrolledOpen;
  const hasValue = Boolean(value && value.length > 0 && !readOnly && onChange);

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (collapsible && isOpen) {
      inputRef.current?.focus();
    }
  }, [collapsible, isOpen]);

  if (collapsible && !isOpen) {
    return (
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={false}
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex size-7 cursor-pointer items-center justify-center rounded-md border-0 bg-page/50 text-text-on-nav outline-none transition-colors hover:bg-page/75",
          className,
        )}
      >
        <IconSearch className="size-4" stroke={2} aria-hidden />
      </button>
    );
  }

  return (
    <label className={cn("relative block min-w-0 shrink-0", className)}>
      <span className="sr-only">{ariaLabel}</span>
      <input
        ref={inputRef}
        type="search"
        value={value}
        readOnly={readOnly}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        placeholder={placeholder}
        className={cn(
          "h-[1.75rem] w-[11.875rem] max-w-full rounded-md border border-white/15 bg-primary-hover pl-2.5 text-sm text-text-on-nav placeholder:text-nav-toggle-text outline-none [&::-webkit-search-cancel-button]:hidden",
          hasValue ? "pr-12" : "pr-8",
          inputClassName,
        )}
      />
      {hasValue ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange?.("");
            inputRef.current?.focus();
          }}
          className={cn(
            "absolute top-1/2 inline-flex size-4 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-text-on-nav/85 transition-colors hover:text-text-on-nav",
            collapsible ? "right-7" : "right-8",
          )}
        >
          <IconCircleXFilled className="size-3.5" aria-hidden />
        </button>
      ) : null}
      {collapsible ? (
        <button
          type="button"
          aria-label={ariaLabel}
          aria-expanded={true}
          onClick={() => setOpen(false)}
          className="absolute top-1/2 right-1.5 inline-flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-text-on-nav hover:opacity-80"
        >
          <IconSearch className="size-4" stroke={2} aria-hidden />
        </button>
      ) : (
        <IconSearch
          className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-text-on-nav"
          stroke={2}
          aria-hidden
        />
      )}
    </label>
  );
}
