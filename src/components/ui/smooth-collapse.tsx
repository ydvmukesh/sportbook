"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface SmoothCollapseProps {
  open: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Smoothly expands and collapses vertical content using CSS Grid row
 * interpolation (`0fr` <-> `1fr`) so surrounding sections glide without jumping.
 */
export function SmoothCollapse({
  open,
  children,
  className,
}: SmoothCollapseProps) {
  return (
    <div
      aria-hidden={!open || undefined}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
        open
          ? "grid-rows-[1fr] opacity-100"
          : "pointer-events-none grid-rows-[0fr] opacity-0",
        className,
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
