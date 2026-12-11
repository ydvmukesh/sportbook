import { cn } from "@/lib/cn";

/** P2 grid — five-track desktop layout with collapse attrs on `[data-layout=betting-grid]`. */
export function bettingLayoutGridClassName() {
  return cn(
    "min-h-0 flex-1 bg-sb-page px-sb-2 pb-sb-2 pt-sb-2",
    "max-md:grid max-md:grid-cols-[var(--sb-layout-mobile-icon-rail-width)_minmax(0,1fr)_var(--sb-layout-mobile-edge-rail-width)] max-md:gap-0 max-md:items-stretch max-md:px-0 max-md:pb-0",
    "md:max-lg:flex md:max-lg:flex-row md:max-lg:items-stretch md:max-lg:gap-[var(--sb-layout-column-gap)]",
    "lg:grid lg:gap-0 lg:items-stretch lg:min-h-[calc(100vh-var(--sb-layout-site-header-height)-var(--sb-space-4))]",
    "lg:[grid-template-columns:var(--sb-layout-sidebar-width)_var(--sb-layout-column-gap)_minmax(0,1fr)_var(--sb-layout-column-gap-secondary)_var(--sb-layout-right-rail-width)]",
    "lg:data-[sb-left-collapsed=true]:[grid-template-columns:var(--sb-layout-mobile-icon-rail-width)_var(--sb-layout-column-gap)_minmax(0,1fr)_var(--sb-layout-column-gap-secondary)_var(--sb-layout-right-rail-width)]",
    "lg:data-[sb-right-collapsed=true]:[grid-template-columns:var(--sb-layout-sidebar-width)_var(--sb-layout-column-gap)_minmax(0,1fr)_var(--sb-layout-column-gap-secondary)_var(--sb-layout-mobile-icon-rail-width)]",
    "lg:data-[sb-left-collapsed=true]:data-[sb-right-collapsed=true]:[grid-template-columns:var(--sb-layout-mobile-icon-rail-width)_var(--sb-layout-column-gap)_minmax(0,1fr)_var(--sb-layout-column-gap-secondary)_var(--sb-layout-mobile-icon-rail-width)]",
  );
}

export const layoutColumnMobileLeft = "max-md:col-start-1 md:hidden";
export const layoutColumnMain =
  "min-w-0 max-md:col-start-2 md:min-w-0 md:flex-1 lg:col-start-3";
export const layoutColumnMobileRight = "max-md:col-start-3 md:hidden";
export const layoutColumnLeft = "hidden md:flex md:flex-col lg:col-start-1";
export const layoutColumnRight = "hidden lg:flex lg:flex-col lg:col-start-5";