"use client";

import {
  IconMaximize,
  IconVolume,
  IconVolumeOff,
} from "@tabler/icons-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { StreamLoadingWave } from "@/components/ui/stream-loading-wave";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type InlineStreamPlayerProps = {
  locale: Locale;
  posterSrc?: string;
  isLoading?: boolean;
  onExitInline?: () => void;
};

/** Inline middle-column live stream player shown when header Fullscreen mode is active. */
export function InlineStreamPlayer({
  locale,
  posterSrc = "https://v3.cdnpost24.com/genfiles/cms/media_asset/413/365184359_29.webp?v=2876",
  isLoading = false,
}: InlineStreamPlayerProps) {
  const [muted, setMuted] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleBrowserFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  return (
    <div
      ref={containerRef}
      data-ui="inline-stream-player"
      className="relative w-full overflow-hidden rounded-b-lg bg-[radial-gradient(50%_50%,var(--color-text-primary)_0,var(--color-stream-outer)_100%)] text-text-on-nav before:block before:pt-[56.25%] before:content-['']"
    >
      {isLoading ? (
        <div className="absolute inset-0 z-[1] flex items-center justify-center">
          <StreamLoadingWave />
        </div>
      ) : (
        <>
          <Image
            src={posterSrc}
            alt={t(locale, "match.normal.liveStreamTooltip")}
            fill
            sizes="(min-width: 1024px) 1254px, 100vw"
            className="object-cover opacity-85"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />

          <div className="absolute inset-0 z-[1] flex flex-col items-center justify-center gap-2 px-4 text-center">
            <p className="m-0 rounded bg-black/45 px-3 py-1.5 text-sm font-medium text-text-on-nav backdrop-blur-xs">
              {t(locale, "match.normal.streamLoginPrompt")}
            </p>
            <button
              type="button"
              className="cursor-pointer rounded border-0 bg-accent-cta px-4 py-1.5 text-sm font-semibold uppercase text-text-on-nav transition-colors hover:bg-accent-cta-hover"
            >
              {t(locale, "match.normal.streamLoginButton")}
            </button>
          </div>
        </>
      )}

      <button
        type="button"
        aria-label={
          muted
            ? t(locale, "match.normal.unmuteStream")
            : t(locale, "match.normal.muteStream")
        }
        onClick={() => setMuted((prev) => !prev)}
        className="absolute bottom-3 left-3 z-[2] inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-black/60 text-text-on-nav transition-colors hover:bg-black/80"
      >
        {muted ? (
          <IconVolumeOff className="size-5" stroke={1.75} aria-hidden />
        ) : (
          <IconVolume className="size-5" stroke={1.75} aria-hidden />
        )}
      </button>

      <button
        type="button"
        aria-label={t(locale, "match.normal.fullscreen")}
        onClick={handleBrowserFullscreen}
        className="absolute bottom-3 right-3 z-[2] inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-black/60 text-text-on-nav transition-colors hover:bg-black/80"
      >
        <IconMaximize className="size-5" stroke={1.75} aria-hidden />
      </button>
    </div>
  );
}
