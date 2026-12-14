"use client";

import { useEffect, type Dispatch, type SetStateAction } from "react";

const LG_BAND_QUERY = "(min-width: 1024px) and (max-width: 1279px)";

/** Auto-collapses desktop rails in the `lg` band (1024px–1279px) to preserve main column width. */
export function useLgAutoCollapse(
  setCollapsed: Dispatch<SetStateAction<boolean>>,
) {
  useEffect(() => {
    const mql = window.matchMedia(LG_BAND_QUERY);
    if (mql.matches) {
      setCollapsed(true);
    }
    const handleChange = (event: MediaQueryListEvent) => {
      setCollapsed(event.matches);
    };
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, [setCollapsed]);
}
