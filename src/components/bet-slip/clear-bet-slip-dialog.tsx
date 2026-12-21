"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { SbButton } from "@/components/ui/sb-button";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

const TABBABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type ClearBetSlipDialogProps = {
  locale: Locale;
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  /** Restores keyboard focus when the dialog closes (Cancel, Confirm, Escape). */
  returnFocusRef?: RefObject<HTMLElement | null>;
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

/** P8.33 — confirm before clearing every slip selection. */
export function ClearBetSlipDialog({
  locale,
  open,
  onCancel,
  onConfirm,
  returnFocusRef,
}: ClearBetSlipDialogProps) {
  const titleId = useId();
  const bodyId = useId();
  const onCancelRef = useRef(onCancel);
  const dialogPanelRef = useRef<HTMLDivElement>(null);
  const returnFocusRefRef = useRef(returnFocusRef);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    returnFocusRefRef.current = returnFocusRef;
  }, [returnFocusRef]);

  const wasOpenRef = useRef(false);
  useLayoutEffect(() => {
    if (wasOpenRef.current && !open) {
      returnFocusRefRef.current?.current?.focus({ preventScroll: true });
    }
    wasOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const confirm = document.querySelector<HTMLButtonElement>(
      '[data-ui="clear-bet-slip-confirm"]',
    );
    confirm?.focus();

    const inertSaved = new Map<HTMLElement, boolean>();
    for (const child of Array.from(document.body.children)) {
      if (!(child instanceof HTMLElement)) continue;
      if (child.matches('[data-ui="clear-bet-slip-dialog"]')) continue;
      inertSaved.set(child, child.inert);
      child.inert = true;
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancelRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = dialogPanelRef.current;
      if (!panel) return;
      const tabbables = Array.from(
        panel.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR),
      ).filter((el) => {
        const style = window.getComputedStyle(el);
        return style.visibility !== "hidden" && style.display !== "none";
      });
      if (tabbables.length === 0) return;
      const first = tabbables[0];
      const last = tabbables[tabbables.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      for (const [el, prev] of inertSaved) {
        el.inert = prev;
      }
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      data-ui="clear-bet-slip-dialog"
    >
      <button
        type="button"
        aria-label={t(locale, "betSlip.normal.clearConfirmClose")}
        className="absolute inset-0 cursor-pointer border-0 bg-page/70"
        onClick={onCancel}
      />
      <div
        ref={dialogPanelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        className="relative z-10 flex w-clear-modal max-w-full flex-col items-center rounded-lg bg-surface-main p-4 shadow-lg"
      >
        <button
          type="button"
          aria-label={t(locale, "betSlip.normal.clearConfirmClose")}
          onClick={onCancel}
          className="absolute top-2.5 right-2.5 flex size-6 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0"
        >
          <TimesIcon className="size-3" />
        </button>
        <span
          aria-hidden
          className="mb-3 flex size-16 items-center justify-center rounded-full bg-modal-question text-lg font-semibold text-text-on-nav"
        >
          ?
        </span>
        <h2
          id={titleId}
          className="m-0 text-center text-clear-modal-title font-semibold text-modal-title"
        >
          {t(locale, "betSlip.normal.clearConfirmTitle")}
        </h2>
        <p
          id={bodyId}
          className="mt-2 mb-5 text-center text-md leading-[1.35] text-modal-body"
        >
          {t(locale, "betSlip.normal.clearConfirmBody")}
        </p>
        <div className="mt-auto flex w-full gap-2">
          <SbButton
            type="button"
            variant="primary"
            className="flex-1 uppercase"
            data-ui="clear-bet-slip-confirm"
            onClick={onConfirm}
          >
            {t(locale, "betSlip.normal.clearConfirmAction")}
          </SbButton>
          <SbButton
            type="button"
            variant="subtle"
            className="flex-1 uppercase text-modal-cancel-text"
            onClick={onCancel}
          >
            {t(locale, "common.normal.cancel")}
          </SbButton>
        </div>
      </div>
    </div>,
    document.body,
  );
}
