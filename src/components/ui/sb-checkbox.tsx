"use client";

import { IconCheck } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SbCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  className?: string;
};

/** P8.35 — 16px bet-slip checkbox (fill `#f3f8fc`, border `#bfcfde`), label gap 4px. */
export function SbCheckbox({ checked, onChange, children, className }: SbCheckboxProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-1 select-none text-sm text-nav-mid",
        className,
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={() => onChange(!checked)}
        className="sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded border border-bet-slip-divider bg-sidebar-menu-section-band transition-colors",
          checked ? "text-nav-mid" : "text-transparent",
        )}
      >
        <IconCheck className="size-3" stroke={2.5} />
      </span>
      <span>{children}</span>
    </label>
  );
}
