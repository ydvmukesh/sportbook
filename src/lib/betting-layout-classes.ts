import { cn } from "@/lib/cn";

/** Desktop: fixed rails + main column owns scroll (bar at viewport right). */
const desktopMainScrollPort = [
  "[&_[data-layout-column=main]]:lg:absolute",
  "[&_[data-layout-column=main]]:lg:inset-y-0",
  "[&_[data-layout-column=main]]:lg:right-0",
  "[&_[data-layout-column=main]]:lg:z-0",
  "[&_[data-layout-column=main]]:lg:overflow-y-scroll",
  "[&_[data-layout-column=main]]:lg:[scrollbar-gutter:stable]",
  "[&_[data-layout-column=main]]:lg:overscroll-y-contain",
  "[&_[data-layout-column=main]]:lg:px-0",
  "[&_[data-layout-column=main]]:lg:pb-2",
  "[&_[data-layout-column=main]]:lg:left-[var(--layout-main-scrollport-left)]",
  "[&_[data-layout-column=main]_[data-region=main-column-track]]:lg:mr-[var(--layout-main-track-margin-right)]",
  "[&_[data-layout-column=main]_[data-region=main-column-track]]:lg:pl-[var(--layout-main-content-inset-left)]",
  "[&_[data-layout-column=main]_[data-region=main-column-track]]:lg:pr-[var(--layout-main-content-inner-gutter-right)]",
  "data-[left-collapsed=true]:[&_[data-layout-column=main]]:lg:left-[calc(var(--layout-page-gutter-desktop)+var(--layout-collapsed-rail-width)+var(--layout-column-gap-left))]",
  "data-[left-empty=true]:[&_[data-layout-column=main]]:lg:left-[var(--layout-page-gutter-desktop)]",
  "data-[right-collapsed=true]:[&_[data-layout-column=main]_[data-region=main-column-track]]:lg:mr-[calc(var(--layout-main-track-margin-right)-var(--layout-betting-panel-width)+var(--layout-collapsed-rail-width))]",
  "data-[right-empty=true]:[&_[data-layout-column=main]_[data-region=main-column-track]]:lg:mr-[var(--layout-page-gutter-desktop)]",
] as const;

/** Desktop scroll content track — inset white band + right margin before column gutter. */
export const mainColumnTrackClassName = "min-w-0";

/** P2 grid — mobile/tablet grid/flex; @lg fixed side rails + main scrollport. */
export function bettingLayoutGridClassName() {
  return cn(
    "min-h-0 flex-1 bg-page px-2 pb-2 pt-2 lg:flex-1 lg:min-h-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:pt-0",
    "max-md:grid max-md:grid-cols-[var(--layout-mobile-icon-rail-width)_minmax(0,1fr)_var(--layout-mobile-edge-rail-width)] max-md:gap-0 max-md:items-stretch max-md:px-0 max-md:pb-0",
    "md:max-lg:flex md:max-lg:flex-row md:max-lg:items-stretch md:max-lg:gap-[var(--layout-column-gap-left)]",
    "lg:block",
    desktopMainScrollPort,
  );
}

export const layoutColumnMobileLeft = "max-md:col-start-1 md:hidden";
export const layoutColumnMain =
  "min-w-0 max-md:col-start-2 md:min-w-0 md:flex-1";
export const layoutColumnMobileRight = "max-md:col-start-3 md:hidden";
export const layoutColumnLeft = "hidden md:flex md:flex-col lg:col-start-1";
export const layoutColumnRight = "hidden lg:flex lg:flex-col lg:col-start-5";