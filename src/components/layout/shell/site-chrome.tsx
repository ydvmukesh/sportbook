"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * Placeholder top site chrome band matching reference desktop header height (~146px) above `betting-layout-app`.
 * Observes its rendered height via ResizeObserver so sticky sidebars adapt to any header height without hardcoded assumptions.
 */
export function SiteChrome({ children }: { children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const updateHeight = () => {
      const h = el.getBoundingClientRect().height;
      document.documentElement.style.setProperty(
        "--site-header-actual-height",
        `${Math.round(h)}px`,
      );
    };

    updateHeight();

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => {
      ro.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      data-layout="site-chrome"
      className="flex min-h-0 shrink-0 flex-col bg-page lg:sticky lg:top-0 lg:z-30 lg:min-h-[var(--layout-site-header-height)]"
    >
      {children}
    </div>
  );
}
