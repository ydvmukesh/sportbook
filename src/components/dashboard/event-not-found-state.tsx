import Image from "next/image";
import Link from "next/link";
import { t } from "@/lib/i18n";
import { buildLocalePath } from "@/lib/locale";
import type { Locale } from "@/types/sportbook";

type EventNotFoundStateProps = {
  locale: Locale;
};

/** Empty/postponed/canceled event state matching `game-over-empty-events`. */
export function EventNotFoundState({ locale }: EventNotFoundStateProps) {
  return (
    <div
      data-ui="event-not-found-state"
      className="flex flex-col items-center rounded-b-lg bg-white px-4 pb-10 text-center"
    >
      <div className="relative h-36 w-full max-w-[40rem]">
        <Image
          src="/assets/event-not-found.svg"
          alt=""
          fill
          sizes="(min-width: 640px) 640px, 100vw"
          className="object-contain object-top"
          priority
        />
      </div>

      <h2 className="mt-4 text-base font-bold text-text-primary">
        {t(locale, "match.normal.nothingFound")}
      </h2>

      <p className="mt-1.5 max-w-[27.5rem] text-md leading-snug text-nav-mid">
        {t(locale, "match.normal.nothingFoundDesc")}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-control min-h-8 items-center justify-center rounded-md bg-nav-mid px-5 text-sm font-medium uppercase tracking-wide text-text-on-nav no-underline transition-colors hover:bg-primary-emphasis"
        >
          {t(locale, "match.normal.prematchBets")}
        </Link>
        <Link
          href={buildLocalePath(locale, "live")}
          className="inline-flex h-control min-h-8 items-center justify-center rounded-md bg-accent-cta px-5 text-sm font-medium uppercase tracking-wide text-text-on-nav no-underline transition-opacity hover:opacity-90"
        >
          {t(locale, "match.normal.goToLive")}
        </Link>
      </div>
    </div>
  );
}
