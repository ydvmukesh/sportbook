"use client";

import { IconInfoCircleFilled } from "@tabler/icons-react";
import { useEffect, useId, type ReactNode } from "react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { cn } from "@/lib/cn";

export type SbPopoverCardProps = {
  /** `false` plays the exit animation, then calls `onExited`. */
  open: boolean;
  onExited: () => void;
  title: string;
  /** Optional info icon next to the title; its text shows in a tooltip. */
  info?: string;
  /** Optional close X in the title row; Escape also calls it. */
  onClose?: () => void;
  closeLabel?: string;
  /** Optional bottom row (e.g. SAVE, or SAVE + trash). */
  footer?: ReactNode;
  /** Inner content; the caller owns its own spacing. */
  children: ReactNode;
  className?: string;
  "data-ui"?: string;
};

function TimesIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block bg-text-muted", className)}
      style={{
        maskImage: "url(/assets/ui/icon-times.svg)",
        WebkitMaskImage: "url(/assets/ui/icon-times.svg)",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskSize: "contain",
        WebkitMaskSize: "contain",
      }}
    />
  );
}

/**
 * P8.35 — reusable bet-slip popover card (BASELINE ODDS, BET SLIP SETTINGS).
 * Slide-up + fade enter, reverse exit; `onExited` fires after the exit so the
 * caller can unmount it.
 */
export function SbPopoverCard({
  open,
  onExited,
  title,
  info,
  onClose,
  closeLabel,
  footer,
  children,
  className,
  "data-ui": dataUi,
}: SbPopoverCardProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open || !onClose) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose?.();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      data-ui={dataUi}
      data-state={open ? "open" : "closed"}
      role="dialog"
      aria-labelledby={titleId}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && !open) onExited();
      }}
      className={cn(
        "flex flex-col rounded-lg border border-sidebar-row-active bg-surface-main p-2 shadow-bet-slip-popover",
        "motion-reduce:[animation-duration:1ms]",
        open
          ? "animate-[sb-popover-enter_200ms_ease-out_both]"
          : "pointer-events-none animate-[sb-popover-exit_160ms_ease-in_forwards]",
        className,
      )}
    >
      <div className="flex h-4 items-start justify-between gap-2 border-b border-border-list box-content pb-1">
        <div className="flex min-w-0 items-center gap-1">
          <span id={titleId} className="text-sm  uppercase text-nav-mid">
            {title}
          </span>
          {info ? (
            <SbTooltip content={info} side="auto" align="center">
              <button
                type="button"
                aria-label={info}
                className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-nav-mid"
              >
                <IconInfoCircleFilled className="size-3.5 shrink-0" aria-hidden />
              </button>
            </SbTooltip>
          ) : null}
        </div>
        {onClose ? (
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="flex size-4 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-text-muted transition-colors hover:text-nav-mid"
          >
            <TimesIcon className="size-2.5" />
          </button>
        ) : null}
      </div>

      {children}

      {footer ? <div className="mt-2 flex items-center gap-1.5">{footer}</div> : null}
    </div>
  );
}
