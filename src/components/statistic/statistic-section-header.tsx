import type { ReactNode } from "react";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { cn } from "@/lib/cn";

interface StatisticSectionHeaderProps {
  children: ReactNode;
  open?: boolean;
  onToggle?: () => void;
  className?: string;
}

const BASE_HEADER_CLASS =
  "flex min-h-9 w-full items-center justify-between gap-2 bg-statistic-header-bg bg-[linear-gradient(to_right,var(--color-statistic-header-accent)_3px,var(--color-statistic-header-bg)_3px)] bg-origin-padding px-4 py-2 text-left text-sm font-bold uppercase tracking-wide text-text-on-nav";

/** Shared navy section header with 3px left accent used across `/statistic` cards. */
export function StatisticSectionHeader({
  children,
  open,
  onToggle,
  className,
}: StatisticSectionHeaderProps) {
  if (onToggle) {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(
          BASE_HEADER_CLASS,
          "cursor-pointer outline-none focus:outline-none",
          className,
        )}
      >
        <span className="flex min-w-0 items-center gap-2">{children}</span>
        {open ? (
          <IconChevronUp
            className="size-5 shrink-0"
            stroke={2}
            aria-hidden="true"
          />
        ) : (
          <IconChevronDown
            className="size-5 shrink-0"
            stroke={2}
            aria-hidden="true"
          />
        )}
      </button>
    );
  }

  return (
    <header className={cn(BASE_HEADER_CLASS, className)}>
      <span className="flex min-w-0 items-center gap-2">{children}</span>
    </header>
  );
}
