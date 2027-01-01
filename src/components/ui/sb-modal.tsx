"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { IconQuestionMark, IconX } from "@tabler/icons-react";
import { cn } from "@/lib/cn";

const TABBABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type SbModalProps = {
  open: boolean;
  onClose: () => void;
  closeLabel: string;
  dataUi?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  initialFocusSelector?: string;
  returnFocusRef?: RefObject<HTMLElement | null>;
  widthClassName?: string;
  panelClassName?: string;
  children: ReactNode;
};

function TimesIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block bg-text-muted transition-colors group-hover:bg-text-primary",
        className,
      )}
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

/** Reusable 4.5rem circular modal badge with top-right half-circle highlight. */
export function SbModalBadge({
  variant = "question",
}: {
  variant?: "question" | "error";
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative mb-3 flex size-[4.5rem] items-center justify-center overflow-hidden rounded-full text-text-on-nav",
        variant === "error" ? "bg-red-500" : "bg-modal-question",
      )}
    >
      <span className="pointer-events-none absolute inset-0 translate-x-[30%] -translate-y-[30%] rounded-[inherit] bg-white opacity-15" />
      {variant === "error" ? (
        <IconX className="relative z-10 size-8" stroke={2.5} />
      ) : (
        <IconQuestionMark className="relative z-10 size-9" stroke={2.5} />
      )}
    </span>
  );
}

/** Reusable portal modal matching the ClearBetSlipDialog backdrop, surface, focus trap, and Escape handling. */
export function SbModal({
  open,
  onClose,
  closeLabel,
  dataUi = "sb-modal",
  ariaLabelledBy,
  ariaDescribedBy,
  initialFocusSelector,
  returnFocusRef,
  widthClassName = "w-clear-modal",
  panelClassName,
  children,
}: SbModalProps) {
  const onCloseRef = useRef(onClose);
  const dialogPanelRef = useRef<HTMLDivElement>(null);
  const returnFocusRefRef = useRef(returnFocusRef);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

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

    const panel = dialogPanelRef.current;
    if (initialFocusSelector) {
      const target = document.querySelector<HTMLElement>(initialFocusSelector);
      target?.focus();
    } else if (panel) {
      const firstTabbable = panel.querySelector<HTMLElement>(TABBABLE_SELECTOR);
      firstTabbable?.focus();
    }

    const inertSaved = new Map<HTMLElement, boolean>();
    for (const child of Array.from(document.body.children)) {
      if (!(child instanceof HTMLElement)) continue;
      if (child.getAttribute("data-ui") === dataUi) continue;
      inertSaved.set(child, child.inert);
      child.inert = true;
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const currentPanel = dialogPanelRef.current;
      if (!currentPanel) return;
      const tabbables = Array.from(
        currentPanel.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR),
      ).filter((el) => {
        const style = window.getComputedStyle(el);
        return style.visibility !== "hidden" && style.display !== "none";
      });
      if (tabbables.length === 0) return;
      const first = tabbables[0];
      const last = tabbables[tabbables.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !currentPanel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !currentPanel.contains(active)) {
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
  }, [open, dataUi, initialFocusSelector]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      data-ui={dataUi}
    >
      <button
        type="button"
        aria-label={closeLabel}
        className="absolute inset-0 cursor-pointer border-0 bg-page/70"
        onClick={onClose}
      />
      <div
        ref={dialogPanelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        className={cn(
          "relative z-10 flex max-w-full flex-col items-center rounded-lg bg-surface-main p-4 shadow-lg",
          widthClassName,
          panelClassName,
        )}
      >
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="group absolute top-2.5 right-2.5 flex size-6 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0"
        >
          <TimesIcon className="size-5" />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
}
