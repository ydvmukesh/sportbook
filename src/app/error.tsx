"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AppStatusScreen } from "@/components/app/app-status-screen";
import { SbButton } from "@/components/ui/sb-button";
import { cn } from "@/lib/cn";
import { DEFAULT_LOCALE } from "@/lib/locale";
import { t } from "@/lib/i18n";

const homeLinkClass = cn(
  "inline-flex cursor-pointer items-center justify-center gap-1.5 border-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cta",
  "h-control max-h-control min-h-control px-3 text-md no-underline",
  "bg-sidebar-sport-sublink-bg text-sidebar-sport-sublink-text hover:bg-sidebar-sport-sublink-bg-hover focus-visible:outline-nav-mid",
);

export default function Error({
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
    <AppStatusScreen
      data-ui="app-error"
      title={t(locale, "app.normal.errorTitle")}
      description={t(locale, "app.normal.errorDescription")}
      actions={
        <>
          <SbButton type="button" variant="primary" onClick={retry}>
            {t(locale, "common.normal.retry")}
          </SbButton>
          <Link href="/" className={homeLinkClass}>
            {t(locale, "app.normal.goHome")}
          </Link>
        </>
      }
    />
  );
}