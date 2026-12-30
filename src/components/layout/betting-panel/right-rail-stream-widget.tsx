"use client";

import { useRef, useState } from "react";
import {
  IconArrowBackUp,
  IconArrowsMove,
  IconBrandAndroid,
  IconBrandApple,
  IconBrandWindows,
  IconMaximize,
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
  IconVolume,
  IconVolumeOff,
  IconX,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { StreamLoadingWave } from "@/components/ui/stream-loading-wave";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import type { RightRailStreamItem } from "@/components/layout/shell/right-rail-provider";

type RightRailStreamWidgetProps = {
  locale: Locale;
  stream: RightRailStreamItem;
  onClose: (id: string) => void;
  isLoading?: boolean;
  /** Header title size (`"sm"` = 12px, `"md"` = 14px). Defaults to `"md"`. */
  titleSize?: "sm" | "md";
  /** When true, swaps `"Live stream"` to `"Go to match"` on hover/focus. Defaults to `false`. */
  swapTitleOnHover?: boolean;
  /** Hides the left header title (e.g. compact video player mode). Defaults to `false`. */
  hideTitle?: boolean;
  /** Optional download URLs for the Android/iOS/Windows app icons. */
  appLinks?: {
    android?: string;
    ios?: string;
    windows?: string;
  };
};

function formatPlayerTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function RightRailStreamWidget({
  locale,
  stream,
  onClose,
  isLoading = false,
  titleSize = "md",
  swapTitleOnHover = false,
  hideTitle = false,
  appLinks,
}: RightRailStreamWidgetProps) {
  const [titleHovered, setTitleHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0);
  const [volumeExpanded, setVolumeExpanded] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [durationSec, setDurationSec] = useState(5915);
  const [timeDisplayMode, setTimeDisplayMode] = useState<0 | 1 | 2 | 3>(0);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const isComplete = stream.status === "complete";
  const hasVideo = Boolean(stream.videoSrc);
  const showLoading = isLoading || stream.status === "loading";
  const currentSeconds = Math.round((progressPct / 100) * durationSec);
  const remainingSeconds = Math.max(0, Math.round(durationSec - currentSeconds));

  const togglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    if (videoRef.current) {
      if (next) {
        void videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && volume === 0) {
      setVolume(60);
    }
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const handleFullscreen = () => {
    const el = playerContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  return (
    <section
      data-region="right-rail-stream-widget"
      aria-label={t(locale, "match.normal.stream")}
      onMouseEnter={() => {
        if (swapTitleOnHover) setTitleHovered(true);
      }}
      onMouseLeave={() => {
        if (swapTitleOnHover) setTitleHovered(false);
      }}
      className="w-full shrink-0 overflow-hidden rounded-lg bg-nav-mid text-text-on-nav"
    >
      <div className="flex items-center justify-between gap-2 px-2 py-1.5">
        {hideTitle ? (
          <span aria-hidden="true" />
        ) : (
          <a
            href={stream.href}
            onClick={(e) => e.preventDefault()}
            onFocus={() => {
              if (swapTitleOnHover) setTitleHovered(true);
            }}
            onBlur={() => {
              if (swapTitleOnHover) setTitleHovered(false);
            }}
            className={cn(
              "truncate font-medium text-text-on-nav",
              titleSize === "sm" ? "text-sm" : "text-md",
              swapTitleOnHover && titleHovered ? "underline" : "no-underline",
            )}
          >
            {t(
              locale,
              swapTitleOnHover && titleHovered
                ? "match.normal.streamGoToMatch"
                : "match.normal.streamLiveTitle",
            )}
          </a>
        )}
        <div className="flex shrink-0 items-center gap-1.5">
          <SbTooltip content={t(locale, "match.normal.streamMoveWindow")}>
            <button
              type="button"
              aria-label={t(locale, "match.normal.streamMoveWindow")}
              className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-on-nav transition-opacity hover:opacity-65"
            >
              <IconArrowsMove className="size-3.5" stroke={2} aria-hidden />
            </button>
          </SbTooltip>
          <SbTooltip content={t(locale, "match.normal.streamReturnWindow")}>
            <button
              type="button"
              aria-label={t(locale, "match.normal.streamReturnWindow")}
              className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-on-nav transition-opacity hover:opacity-65"
            >
              <IconArrowBackUp className="size-3.5" stroke={2} aria-hidden />
            </button>
          </SbTooltip>
          <SbTooltip content={t(locale, "match.normal.streamClose")}>
            <button
              type="button"
              aria-label={t(locale, "match.normal.streamClose")}
              onClick={() => onClose(stream.id)}
              className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-on-nav transition-opacity hover:opacity-65"
            >
              <IconX className="size-4" stroke={2} aria-hidden />
            </button>
          </SbTooltip>
        </div>
      </div>

      {!showLoading && !isComplete && hasVideo ? (
        <div
          ref={playerContainerRef}
          className="relative mx-0.5 aspect-video overflow-hidden bg-[radial-gradient(50%_50%,var(--color-text-primary)_0,var(--color-stream-outer)_100%)]"
        >
          <video
            ref={videoRef}
            src={stream.videoSrc}
            poster={stream.posterSrc}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            onLoadedMetadata={(e) => {
              const dur = e.currentTarget.duration;
              if (Number.isFinite(dur) && dur > 0) {
                setDurationSec(dur);
              }
            }}
            onTimeUpdate={(e) => {
              const dur = e.currentTarget.duration;
              if (Number.isFinite(dur) && dur > 0) {
                setProgressPct(
                  Math.round((e.currentTarget.currentTime / dur) * 100),
                );
              }
            }}
            className="h-full w-full object-cover"
          />

          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-2 pt-4 pb-1.5">
            <div
              role="slider"
              aria-label={t(locale, "match.normal.streamProgress")}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
              tabIndex={0}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const pct = Math.max(
                  0,
                  Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)),
                );
                setProgressPct(pct);
                if (videoRef.current && Number.isFinite(videoRef.current.duration)) {
                  videoRef.current.currentTime =
                    (pct / 100) * videoRef.current.duration;
                }
              }}
              className="h-1 w-full cursor-pointer overflow-hidden rounded-full bg-white/30"
            >
              <div
                className="h-full rounded-full bg-button-primary-hover transition-[width]"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={t(
                    locale,
                    isPlaying
                      ? "match.normal.streamPause"
                      : "match.normal.streamPlay",
                  )}
                  onClick={togglePlay}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-xl border-0 bg-vpc-control-bg p-0 text-text-on-nav [backdrop-filter:var(--vpc-control-bg-filter)] transition-colors hover:bg-black/70"
                >
                  {isPlaying ? (
                    <IconPlayerPauseFilled className="size-3.5 [filter:var(--vpc-control-icon-bg-filter)]" aria-hidden />
                  ) : (
                    <IconPlayerPlayFilled className="size-3.5 [filter:var(--vpc-control-icon-bg-filter)]" aria-hidden />
                  )}
                </button>

                <div
                  onMouseEnter={() => setVolumeExpanded(true)}
                  onMouseLeave={() => setVolumeExpanded(false)}
                  className="flex h-7 items-center gap-1.5 rounded-xl bg-vpc-control-bg px-2 [backdrop-filter:var(--vpc-control-bg-filter)] transition-all"
                >
                  <button
                    type="button"
                    aria-label={t(
                      locale,
                      isMuted
                        ? "match.normal.streamUnmute"
                        : "match.normal.streamMute",
                    )}
                    onClick={toggleMute}
                    className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-on-nav"
                  >
                    {isMuted || volume === 0 ? (
                      <IconVolumeOff className="size-4 [filter:var(--vpc-control-icon-bg-filter)]" stroke={2} aria-hidden />
                    ) : (
                      <IconVolume className="size-4 [filter:var(--vpc-control-icon-bg-filter)]" stroke={2} aria-hidden />
                    )}
                  </button>
                  {volumeExpanded ? (
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={isMuted ? 0 : volume}
                      aria-label={t(locale, "match.normal.streamVolume")}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setVolume(val);
                        setIsMuted(val === 0);
                        if (videoRef.current) {
                          videoRef.current.volume = val / 100;
                          videoRef.current.muted = val === 0;
                        }
                      }}
                      className="h-1 w-16 cursor-pointer accent-button-primary-hover"
                    />
                  ) : null}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={t(locale, "match.normal.streamTimeToggle")}
                  onClick={() =>
                    setTimeDisplayMode((prev) => ((prev + 1) % 4) as 0 | 1 | 2 | 3)
                  }
                  className="flex h-7 cursor-pointer flex-col items-center justify-center rounded-xl border-0 bg-vpc-control-bg px-2 text-2xs leading-tight text-text-on-nav [backdrop-filter:var(--vpc-control-bg-filter)] [text-shadow:var(--vpc-control-text-shadow)] tabular-nums transition-colors hover:bg-black/70"
                >
                  {timeDisplayMode === 0 ? (
                    <>
                      <span>{formatPlayerTime(currentSeconds)} /</span>
                      <span>{formatPlayerTime(durationSec)}</span>
                    </>
                  ) : timeDisplayMode === 1 ? (
                    <>
                      <span>-{formatPlayerTime(remainingSeconds)} /</span>
                      <span>{formatPlayerTime(durationSec)}</span>
                    </>
                  ) : timeDisplayMode === 2 ? (
                    <span className="text-sm font-normal">
                      {formatPlayerTime(currentSeconds)}
                    </span>
                  ) : (
                    <span className="text-sm font-normal">
                      -{formatPlayerTime(remainingSeconds)}
                    </span>
                  )}
                </button>

                {!volumeExpanded ? (
                  <button
                    type="button"
                    aria-label={t(locale, "match.normal.streamFullscreen")}
                    onClick={handleFullscreen}
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-xl border-0 bg-vpc-control-bg p-0 text-text-on-nav [backdrop-filter:var(--vpc-control-bg-filter)] transition-colors hover:bg-black/70"
                  >
                    <IconMaximize className="size-3.5 [filter:var(--vpc-control-icon-bg-filter)]" stroke={2} aria-hidden />
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-0.5 flex min-h-[9rem] flex-col items-center justify-center gap-2.5 bg-[radial-gradient(50%_50%,var(--color-text-primary)_0,var(--color-stream-outer)_100%)] px-3 py-4 text-center">
          {showLoading ? (
            <StreamLoadingWave />
          ) : isComplete ? (
            <p className="m-0 text-base font-normal text-text-on-nav">
              {t(locale, "match.normal.streamComplete")}
            </p>
          ) : (
            <>
              <p className="m-0 text-sm font-medium text-text-on-nav">
                {t(locale, "match.normal.streamLoginPrompt")}
              </p>
              <button
                type="button"
                className="cursor-pointer rounded border-0 bg-accent-cta px-4 py-1.5 text-sm font-semibold text-text-on-nav uppercase transition-colors hover:bg-accent-cta-hover"
              >
                {t(locale, "match.normal.streamLoginButton")}
              </button>
            </>
          )}
        </div>
      )}

      <div className="flex items-center justify-end gap-2 px-2 py-1.5">
        <SbTooltip content={t(locale, "match.normal.streamAndroidApp")}>
          <a
            href={appLinks?.android ?? "/downloads/sportbook-android.apk"}
            download
            aria-label={t(locale, "match.normal.streamAndroidApp")}
            className="inline-flex cursor-pointer items-center justify-center text-text-on-nav transition-opacity hover:opacity-65"
          >
            <IconBrandAndroid className="size-3.5" aria-hidden />
          </a>
        </SbTooltip>
        <SbTooltip content={t(locale, "match.normal.streamIosApp")}>
          <a
            href={appLinks?.ios ?? "/downloads/sportbook-ios.dmg"}
            download
            aria-label={t(locale, "match.normal.streamIosApp")}
            className="inline-flex cursor-pointer items-center justify-center text-text-on-nav transition-opacity hover:opacity-65"
          >
            <IconBrandApple className="size-3.5" aria-hidden />
          </a>
        </SbTooltip>
        <SbTooltip content={t(locale, "match.normal.streamWindowsApp")}>
          <a
            href={appLinks?.windows ?? "/downloads/sportbook-windows.exe"}
            download
            aria-label={t(locale, "match.normal.streamWindowsApp")}
            className="inline-flex cursor-pointer items-center justify-center text-text-on-nav transition-opacity hover:opacity-65"
          >
            <IconBrandWindows className="size-3.5" aria-hidden />
          </a>
        </SbTooltip>
      </div>
    </section>
  );
}
