import { IconArrowLeft, IconBroadcast, IconCricket } from "@tabler/icons-react";
import Link from "next/link";
import { SidebarSportIcon } from "@/components/layout/sidebar-sport-icon";
import { t } from "@/lib/i18n";
import type { Locale, SportMenuMatchNode } from "@/types/sportbook";

type LiveMatchDetailViewProps = {
  locale: Locale;
  matchId: string;
  match?: SportMenuMatchNode;
};

/** Middle-column live match detail view for `/{locale}/live/[matchId]`. */
export function LiveMatchDetailView({
  locale,
  matchId,
  match,
}: LiveMatchDetailViewProps) {
  const title = match ? t(locale, match.titleKey) : matchId;
  const homeName = match ? t(locale, match.homeNameKey) : matchId;
  const awayName = match?.awayNameKey ? t(locale, match.awayNameKey) : "";
  const status = match ? t(locale, match.statusKey) : t(locale, "nav.normal.live");

  return (
    <section
      data-region="live-match-detail"
      className="flex flex-col gap-2"
    >
      <div className="overflow-hidden rounded-lg border border-border-list bg-surface-main">
        <div className="flex items-center justify-between gap-2 bg-nav-mid px-3 py-2 text-text-on-nav">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-text-on-nav no-underline hover:underline"
            >
              <IconArrowLeft className="size-4 shrink-0" stroke={2} aria-hidden />
              <span>{t(locale, "nav.normal.live")}</span>
            </Link>
            <span aria-hidden className="opacity-60">/</span>
            <h1 className="m-0 truncate text-md font-semibold text-text-on-nav">
              {title}
            </h1>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-accent-cta px-2 py-0.5 text-2xs font-semibold uppercase text-text-on-nav">
            <IconBroadcast className="size-3.5 shrink-0" stroke={2} aria-hidden />
            {t(locale, "nav.normal.live")}
          </span>
        </div>

        <div className="flex flex-col gap-3 p-3 text-text-primary">
          <div className="flex flex-col gap-2 rounded-md bg-champ-head p-3">
            <div className="flex items-center justify-between gap-2 text-md font-medium">
              <div className="flex min-w-0 items-center gap-2">
                {match ? (
                  <SidebarSportIcon token={match.homeFlagToken} className="size-5 shrink-0" />
                ) : null}
                <span className="truncate">{homeName}</span>
              </div>
              <div className="flex items-center gap-1.5 font-semibold tabular-nums">
                {match?.battingSide === "home" ? (
                  <IconCricket className="size-4 shrink-0 text-text-primary" stroke={1.75} aria-hidden />
                ) : null}
                <span>{match?.homeScore ?? "—"}</span>
              </div>
            </div>

            {awayName ? (
              <div className="flex items-center justify-between gap-2 text-md font-medium">
                <div className="flex min-w-0 items-center gap-2">
                  {match?.awayFlagToken ? (
                    <SidebarSportIcon token={match.awayFlagToken} className="size-5 shrink-0" />
                  ) : null}
                  <span className="truncate">{awayName}</span>
                </div>
                <div className="flex items-center gap-1.5 font-semibold tabular-nums">
                  {match?.battingSide === "away" ? (
                    <IconCricket className="size-4 shrink-0 text-text-primary" stroke={1.75} aria-hidden />
                  ) : null}
                  <span>{match?.awayScore ?? "—"}</span>
                </div>
              </div>
            ) : null}

            <p className="m-0 text-sm font-medium text-accent-cta">{status}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
