"use client";

import Image from "next/image";
import { useState } from "react";
import {
  IconCalendar,
  IconChevronLeft,
  IconChevronRight,
  IconDeviceMobile,
  IconFlag,
  IconId,
  IconMail,
  IconMap,
  IconPhone,
  IconQrcode,
  IconShirt,
  IconUsers,
  IconWorld,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type MatchStadiumDropdownProps = {
  locale: Locale;
  champTitle: string;
  sportToken: string;
  homeName: string;
  stadiumSlides: string[];
};

export function MatchStadiumDropdown({
  locale,
  champTitle,
  sportToken,
  homeName,
  stadiumSlides,
}: MatchStadiumDropdownProps) {
  const [stadiumSlide, setStadiumSlide] = useState(0);

  return (
    <div
      data-ui="event-stadium-dropdown"
      className="absolute top-full right-0 z-40 mt-2 w-[23rem] max-w-[calc(100vw-2rem)] rounded-lg border border-border-list bg-champ-head p-2 pr-0.5 text-text-primary shadow-lg"
    >
      <SbScrollArea
        type="auto"
        className="max-h-[28rem]"
        viewportClassName="pr-2.5"
        scrollbarClassName="bg-champ-head"
        thumbClassName="bg-scrollbar-thumb-hover hover:bg-nav-mid"
      >
        <div className="group/stadium relative h-32 w-full overflow-hidden rounded-md">
          <Image
            src={stadiumSlides[stadiumSlide] ?? stadiumSlides[0]}
            alt={champTitle}
            fill
            sizes="360px"
            className="object-cover"
          />
          <SbTooltip content={t(locale, "common.normal.previous")}>
            <button
              type="button"
              aria-label={t(locale, "common.normal.previous")}
              onClick={() =>
                setStadiumSlide(
                  (prev) =>
                    (prev - 1 + stadiumSlides.length) % stadiumSlides.length,
                )
              }
              className="absolute top-1/2 left-1.5 z-[2] inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border-0 bg-surface-main/85 text-nav-mid opacity-0 transition-opacity group-hover/stadium:opacity-100 hover:bg-surface-main"
            >
              <IconChevronLeft className="size-4" stroke={2} aria-hidden />
            </button>
          </SbTooltip>
          <SbTooltip content={t(locale, "common.normal.next")}>
            <button
              type="button"
              aria-label={t(locale, "common.normal.next")}
              onClick={() =>
                setStadiumSlide((prev) => (prev + 1) % stadiumSlides.length)
              }
              className="absolute top-1/2 right-1.5 z-[2] inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border-0 bg-surface-main/85 text-nav-mid opacity-0 transition-opacity group-hover/stadium:opacity-100 hover:bg-surface-main"
            >
              <IconChevronRight className="size-4" stroke={2} aria-hidden />
            </button>
          </SbTooltip>
          <div className="absolute bottom-2 left-1/2 z-[2] flex -translate-x-1/2 items-center gap-1">
            {stadiumSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`${idx + 1}/${stadiumSlides.length}`}
                onClick={() => setStadiumSlide(idx)}
                className={cn(
                  "h-1.5 cursor-pointer rounded-full border-0 p-0 transition-all",
                  stadiumSlide === idx
                    ? "w-3.5 bg-surface-main"
                    : "w-1.5 bg-surface-main/55 hover:bg-surface-main/80",
                )}
              />
            ))}
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2 rounded-md bg-surface-main px-3 py-2 text-md font-semibold text-text-primary">
          <SidebarSportIcon
            token={sportToken}
            className="size-4 shrink-0 text-nav-mid"
          />
          <span className="truncate">{champTitle}</span>
        </div>
        <ul className="m-0 mt-2 list-none divide-y divide-border-list rounded-md bg-surface-main p-0 text-sm">
          {[
            { Icon: IconMap, label: t(locale, "match.normal.venueAddress"), value: "Moore Park Rd" },
            { Icon: IconWorld, label: t(locale, "match.normal.venueCity"), value: "Sydney" },
            { Icon: IconId, label: t(locale, "match.normal.venueOwner"), value: "Government of New South Wales via Venues NSW" },
            { Icon: IconUsers, label: t(locale, "match.normal.venueCapacity"), value: "48000" },
            { Icon: IconFlag, label: t(locale, "match.normal.venueSurface"), value: "Grass" },
            { Icon: IconMail, label: t(locale, "match.normal.venueEmail"), value: "sydneycricketground.com.au" },
            { Icon: IconCalendar, label: t(locale, "match.normal.venueOpen"), value: "1848" },
            { Icon: IconPhone, label: t(locale, "match.normal.venuePhone"), value: "+61 2 9360 6601" },
            {
              Icon: IconDeviceMobile,
              label: t(locale, "match.normal.venueWebsite"),
              value: "www.sydneycricketground.com.au",
              href: "https://www.sydneycricketground.com.au",
            },
            { Icon: IconQrcode, label: t(locale, "match.normal.venueZip"), value: "2021" },
            { Icon: IconShirt, label: t(locale, "match.normal.venueTeams"), value: homeName },
          ].map(({ Icon, label, value, href }) => (
            <li key={label} className="flex items-start gap-2 px-3 py-2">
              <Icon
                className="mt-0.5 size-4 shrink-0 text-nav-mid"
                stroke={1.75}
                aria-hidden
              />
              <span className="min-w-0">
                <strong className="font-semibold text-text-primary">
                  {label}:
                </strong>{" "}
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-registration-legal-link underline underline-offset-2"
                  >
                    {value}
                  </a>
                ) : (
                  <span className="text-text-primary">{value}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </SbScrollArea>
    </div>
  );
}
