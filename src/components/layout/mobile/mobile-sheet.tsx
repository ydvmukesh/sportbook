"use client";

import { useEffect, useRef } from "react";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

export function SheetOverlay({
  locale,
  onClose,
  children,
}: {
  locale: Locale;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
      <button
        type="button"
        aria-label={t(locale, "mobile.normal.close")}
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />
      {children}
    </div>
  );
}

export function BottomSheet({
  titleId,
  title,
  onClose,
  locale,
  children,
}: {
  titleId: string;
  title: string;
  onClose: () => void;
  locale: Locale;
  children: React.ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const previous = document.activeElement;
    return () => {
      if (previous instanceof HTMLElement) {
        previous.focus();
      }
    };
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Tab" || !sheetRef.current) return;
      const focusable = sheetRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      ref={sheetRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="relative flex max-h-[85dvh] w-full flex-col rounded-t-xl bg-surface-panel p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-xl"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 id={titleId} className="text-sm font-semibold text-text-primary">
          {title}
        </h2>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="rounded px-2 py-1 text-sm text-text-muted hover:bg-surface-main"
        >
          {t(locale, "mobile.normal.close")}
        </button>
      </div>
      <div className="min-h-0 overflow-y-auto [&_section]:shadow-none">{children}</div>
    </div>
  );
}