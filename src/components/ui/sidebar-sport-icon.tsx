import {
  IconBallBaseball,
  IconBallBasketball,
  IconBallFootball,
  IconBallTennis,
  IconBallVolleyball,
  IconBroadcast,
  IconCricket,
  IconDeviceGamepad2,
  IconHorse,
  IconRun,
  IconUserCircle,
  IconWorld,
} from "@tabler/icons-react";
import type { ComponentType } from "react";

type SidebarSportIconProps = {
  token: string;
  className?: string;
  stroke?: number;
};

/** 1xPlay app sports — copied from `references/assets` (sports|236…). */
const PLAY_SPORT_SRC: Record<string, string> = {
  "sports:236": "/assets/sidebar/play/sports-236.svg",
  "sports:243": "/assets/sidebar/play/sports-243.svg",
  "sports:311": "/assets/sidebar/play/sports-311.svg",
  "sports:210": "/assets/sidebar/play/sports-210.svg",
  "sports:320": "/assets/sidebar/play/sports-320.svg",
  "sports:287": "/assets/sidebar/play/sports-287.svg",
  "sports:327": "/assets/sidebar/play/sports-327.svg",
  "sports:310": "/assets/sidebar/play/sports-310.svg",
  "sports:313": "/assets/sidebar/play/sports-313.svg",
  "sports:317": "/assets/sidebar/play/sports-317.svg",
};

/** Authorized sport glyphs (`references/assets` sports|* paths). */
export function SidebarSportIcon({
  token,
  className = "h-5 w-5 shrink-0",
  stroke = 1.75,
}: SidebarSportIconProps) {
  const playSrc = PLAY_SPORT_SRC[token];
  if (playSrc) {
    return (
      // Native <img> for authorized SVG sport glyphs (PERF-005 — shared URLs, fixed h-5/w-5).
      // eslint-disable-next-line @next/next/no-img-element -- intentional SVG sport icons
      <img
        src={playSrc}
        alt=""
        aria-hidden
        className={`${className} object-contain`}
      />
    );
  }

  if (token === "live") {
    return <IconBroadcast className={className} stroke={1.75} aria-hidden />;
  }

  if (token === "world") {
    return <IconWorld className={className} stroke={1.75} aria-hidden />;
  }

  if (token === "player") {
    return <IconUserCircle className={className} stroke={1.75} aria-hidden />;
  }

  if (token === "flag:in") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- intentional SVG flag crest
      <img
        src="/assets/ui/flag-in.svg"
        alt=""
        aria-hidden
        className="size-4.5 shrink-0 rounded-full object-cover"
      />
    );
  }

  const flagEmoji: Record<string, string> = {
    "flag:ae": "🇦🇪",
    "flag:ar": "🇦🇷",
    "flag:au": "🇦🇺",
    "flag:cl": "🇨🇱",
    "flag:cn": "🇨🇳",
    "flag:de": "🇩🇪",
    "flag:en": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    "flag:es": "🇪🇸",
    "flag:fr": "🇫🇷",
    "flag:gb-eng": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    "flag:il": "🇮🇱",
    "flag:jp": "🇯🇵",
    "flag:lk": "🇱🇰",
    "flag:pk": "🇵🇰",
    "flag:za": "🇿🇦",
  };
  if (flagEmoji[token]) {
    return (
      <span
        aria-hidden
        className="inline-flex size-4.5 shrink-0 items-center justify-center text-sm leading-none"
      >
        {flagEmoji[token]}
      </span>
    );
  }

  const iconMap: Record<
    string,
    ComponentType<{ className?: string; stroke?: number; "aria-hidden"?: boolean }>
  > = {
    "sports:1": IconBallFootball,
    "sports:2": IconBallVolleyball,
    "sports:3": IconBallBasketball,
    "sports:40": IconDeviceGamepad2,
    "sports:4": IconBallTennis,
    "sports:6": IconBallVolleyball,
    "sports:66": IconCricket,
    "sports:10": IconBallBaseball,
    "sports:16": IconBallBaseball,
    "sports:29": IconRun,
    "sports:44": IconHorse,
  };

  const Icon = iconMap[token] ?? IconBallFootball;

  return <Icon className={className} stroke={stroke} aria-hidden />;
}