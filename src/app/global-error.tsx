"use client";

import { Roboto } from "next/font/google";
import Link from "next/link";
import { useEffect } from "react";
import { SbButton } from "@/components/ui/sb-button";
import { cn } from "@/lib/cn";
import { DEFAULT_LOCALE } from "@/lib/locale";
import { t } from "@/lib/i18n";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-roboto",
});

const homeLinkClass = cn(
  "inline-flex cursor-pointer items-center justify-center gap-1.5 border-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cta",
  "h-control max-h-control min-h-control px-3 text-md no-underline",
  "bg-sidebar-sport-sublink-bg text-sidebar-sport-sublink-text hover:bg-sidebar-sport-sublink-bg-hover focus-visible:outline-nav-mid",
);

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const locale = DEFAULT_LOCALE;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang={DEFAULT_LOCALE} data-theme="default" className={cn("h-full", roboto.variable)}>
      <body className="flex min-h-full flex-col font-sans text-text-primary">
        <main
          data-ui="app-global-error"
          className="flex min-h-[min(100vh,100dvh)] flex-1 items-center justify-center bg-page px-4 py-10"
        >
          <div
            className="w-full max-w-md rounded-lg border border-border-list bg-surface-main p-6 shadow-[var(--shadow-surface-hairline)]"
            role="alert"
          >
            <h1 className="m-0 text-lg font-semibold text-text-primary">
              {t(locale, "app.normal.globalErrorTitle")}
            </h1>
            <p className="mt-2 mb-0 text-md text-text-muted">
              {t(locale, "app.normal.globalErrorDescription")}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <SbButton type="button" variant="primary" onClick={retry}>
                {t(locale, "common.normal.retry")}
              </SbButton>
              <Link href="/" className={homeLinkClass}>
                {t(locale, "app.normal.goHome")}
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}