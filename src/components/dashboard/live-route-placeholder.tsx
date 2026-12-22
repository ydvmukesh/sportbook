import type { Locale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import type { LiveRoutePageKind } from "@/lib/live-route-page";

type LiveRoutePlaceholderProps = {
  locale: Locale;
  kind: Exclude<
    LiveRoutePageKind,
    "legacy-match" | "invalid"
  >;
  pathname: string;
};

/**
 * ROUTE-01.4 — reserved route surfaces without listing/event UI.
 * Keeps valid nested live URLs routable (200) for infra and href tests.
 */
export function LiveRoutePlaceholder({
  locale,
  kind,
  pathname,
}: LiveRoutePlaceholderProps) {
  return (
    <section
      data-ui="live-route-infrastructure"
      data-route-kind={kind}
      data-pathname={pathname}
      className="rounded-lg border border-border-list bg-surface-main p-4 text-text-primary"
    >
      <h1 className="m-0 text-base font-semibold">
        {t(locale, "nav.normal.live")}
      </h1>
      <p className="mt-2 text-sm text-text-muted">
        {t(locale, "common.normal.routeInfrastructurePlaceholder")}
      </p>
    </section>
  );
}