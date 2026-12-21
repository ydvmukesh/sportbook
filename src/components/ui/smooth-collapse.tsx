"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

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
  const wrapperRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (open) return;
    const root = wrapperRef.current;
    if (!root) return;
    const active = document.activeElement;
    if (!(active instanceof HTMLElement) || !root.contains(active)) return;

    const scope =
      root.closest<HTMLElement>("[data-region]") ?? root.parentElement;
    if (!scope) return;

    const selector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const tabbables = Array.from(
      scope.querySelectorAll<HTMLElement>(selector),
    ).filter((el) => {
      if (root.contains(el) || el.closest("[inert]")) return false;
      const style = window.getComputedStyle(el);
      return style.visibility !== "hidden" && style.display !== "none";
    });

    const prior = tabbables
      .filter((el) => {
        const position = el.compareDocumentPosition(root);
        return (position & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
      })
      .pop();

    prior?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden={!open || undefined}
      inert={!open ? true : undefined}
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