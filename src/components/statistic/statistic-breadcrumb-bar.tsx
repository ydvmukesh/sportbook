import type { ReactNode } from "react";
import Link from "next/link";

export interface StatisticBreadcrumbItem {
  label: string;
  href?: string;
}

interface StatisticBreadcrumbBarProps {
  items: StatisticBreadcrumbItem[];
  ariaLabel?: string;
  rightSlot?: ReactNode;
}

/** Shared top breadcrumb / heading + optional search bar for `/statistic` views. */
export function StatisticBreadcrumbBar({
  items,
  ariaLabel,
  rightSlot,
}: StatisticBreadcrumbBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 bg-surface-main px-3 sm:px-4 py-2 md:py-1.5">
      <nav
        aria-label={ariaLabel}
        className="flex flex-wrap items-center gap-1 text-sm sm:text-md font-normal uppercase tracking-wide text-nav-mid"
      >
        {items.map((item, idx) => (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1">
            {idx > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <Link
                href={item.href}
                className="underline hover:no-underline text-text-primary"
              >
                {item.label}
              </Link>
            ) : (
              <span>{item.label}</span>
            )}
          </span>
        ))}
      </nav>
      {rightSlot}
    </div>
  );
}
