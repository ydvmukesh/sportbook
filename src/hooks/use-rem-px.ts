"use client";

import { useEffect, useState } from "react";

function readRootFontSizePx(): number {
  if (typeof window === "undefined") return 16;
  const parsed = Number.parseFloat(
    window.getComputedStyle(document.documentElement).fontSize,
  );
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 16;
}

/** Converts a `rem` value to live `px` based on `html` root `font-size` (updates on resize/zoom). */
export function useRemPx(rem: number, fallbackPx: number): number {
  const [px, setPx] = useState(fallbackPx);

  useEffect(() => {
    const sync = () => {
      const next = Number((rem * readRootFontSizePx()).toFixed(2));
      setPx((prev) => (prev === next ? prev : next));
    };
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [rem]);

  return px;
}
