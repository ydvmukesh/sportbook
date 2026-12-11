import type { ReactNode } from "react";

type SiteChromeProps = {
  children: ReactNode;
};

/** Reference site header region above `betting-layout-app` (height locked P1.5 / P2.2). */
export function SiteChrome({ children }: SiteChromeProps) {
  return (
    <div
      data-layout="site-chrome"
      className="flex min-h-0 flex-col bg-sb-page lg:min-h-[var(--sb-layout-site-header-height)]"
    >
      {children}
    </div>
  );
}