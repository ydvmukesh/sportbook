import Link from "next/link";
import { AppStatusScreen } from "@/components/app/app-status-screen";
import { cn } from "@/lib/cn";
import { DEFAULT_LOCALE } from "@/lib/locale";
import { t } from "@/lib/i18n";

const homeLinkClass = cn(
  "inline-flex cursor-pointer items-center justify-center gap-1.5 border-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cta",
  "h-control max-h-control min-h-control px-3 text-md no-underline",
  "bg-primary text-text-on-nav hover:bg-button-primary-hover",
);

export default function NotFound() {
  const locale = DEFAULT_LOCALE;

  return (
    <AppStatusScreen
      data-ui="app-not-found"
      title={t(locale, "app.normal.notFoundTitle")}
      description={t(locale, "app.normal.notFoundDescription")}
      actions={
        <Link href="/" className={homeLinkClass}>
          {t(locale, "app.normal.goHome")}
        </Link>
      }
    />
  );
}