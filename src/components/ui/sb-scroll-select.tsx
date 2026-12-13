"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

export type SbScrollSelectOption = {
  id: string;
  labelKey: string;
  flagSrc?: string;
};

type SbScrollSelectProps = {
  locale: Locale;
  name: string;
  options: SbScrollSelectOption[];
  defaultOptionId: string;
  ariaLabel: string;
  searchable?: boolean;
  showFlag?: boolean;
  className?: string;
};

function SelectCaret({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 32 19"
      className={cn(
        "h-[6px] w-[10px] shrink-0 fill-current transition-transform",
        open && "rotate-180",
      )}
      aria-hidden
      focusable="false"
    >
      <path d="M15.2 18.6.4 4c-.5-.5-.5-1.1 0-1.6l1.9-2c.5-.5 1.3-.5 1.7 0l12 11.8L28 .4c.4-.5 1.2-.5 1.7 0l2 2c.4.5.4 1 0 1.6L17 18.6c-.5.5-1.3.5-1.7 0Z" />
    </svg>
  );
}

function CaretToggle({
  open,
  listId,
  popupLabel,
  onToggle,
}: {
  open: boolean;
  listId: string;
  popupLabel: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      data-ui="sb-scroll-select-caret"
      className={cn(
        "absolute right-0 top-0 flex h-full w-9 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-nav-mid",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-cta",
      )}
      aria-label={popupLabel}
      aria-expanded={open}
      aria-haspopup="listbox"
      aria-controls={listId}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onToggle();
      }}
    >
      <SelectCaret open={open} />
    </button>
  );
}

function FlagBadge({ src, label }: { src?: string; label: string }) {
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={20}
        height={20}
        className="size-5 shrink-0 rounded-full object-cover"
        aria-hidden
      />
    );
  }
  return (
    <span
      className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border-list bg-surface-panel text-2xs font-medium text-nav-mid"
      aria-hidden
    >
      {label.slice(0, 1).toUpperCase()}
    </span>
  );
}

/**
 * Reusable closed trigger + scrollable list (reference registration country dropdown).
 */
export function SbScrollSelect({
  locale,
  name,
  options,
  defaultOptionId,
  ariaLabel,
  searchable = false,
  showFlag = false,
  className,
}: SbScrollSelectProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(defaultOptionId);
  const [query, setQuery] = useState("");

  const selected = options.find((o) => o.id === selectedId) ?? options[0];

  const filtered = useMemo(() => {
    let list = options;
    if (searchable && query.trim()) {
      const q = query.trim().toLowerCase();
      list = options.filter((o) =>
        t(locale, o.labelKey).toLowerCase().includes(q),
      );
    } else if (!searchable || !query.trim()) {
      const selectedOpt = options.find((o) => o.id === selectedId);
      const rest = options
        .filter((o) => o.id !== selectedId)
        .sort((a, b) =>
          t(locale, a.labelKey).localeCompare(t(locale, b.labelKey)),
        );
      list = selectedOpt ? [selectedOpt, ...rest] : rest;
    }
    return list;
  }, [locale, options, query, searchable, selectedId]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        close();
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, close]);

  useEffect(() => {
    if (open && searchable) {
      searchRef.current?.focus();
    }
  }, [open, searchable]);

  function selectOption(id: string) {
    setSelectedId(id);
    close();
  }

  function toggleOpen() {
    if (open) {
      close();
    } else {
      setOpen(true);
    }
  }

  const fieldBorder = cn(
    "border border-dropdown-row-border bg-surface-main text-md text-nav-mid",
    open && "border-dropdown-row-border",
  );

  const triggerClosed = cn(
    fieldBorder,
    "relative flex w-full items-center gap-2 rounded-lg",
    "py-2 pr-9 text-left",
    showFlag ? "pl-9" : "pl-3",
  );

  return (
    <div
      ref={rootRef}
      data-ui="sb-scroll-select"
      data-name={name}
      data-open={open ? "true" : "false"}
      className={cn("relative", className)}
    >
      <input type="hidden" name={name} value={selected?.id ?? ""} />

      {!open ? (
        <div
          className={triggerClosed}
          role="combobox"
          aria-label={ariaLabel}
          aria-expanded={false}
          aria-controls={listId}
        >
          {showFlag && selected ? (
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2">
              <FlagBadge
                src={selected.flagSrc}
                label={t(locale, selected.labelKey)}
              />
            </span>
          ) : null}
          <span className="min-w-0 flex-1 truncate">
            {selected ? t(locale, selected.labelKey) : ""}
          </span>
          <CaretToggle
            open={false}
            listId={listId}
            popupLabel={ariaLabel}
            onToggle={toggleOpen}
          />
        </div>
      ) : (
        <div
          className={cn(
            fieldBorder,
            "overflow-hidden rounded-lg shadow-sm",
          )}
        >
          <div
            className={cn(
              "relative flex w-full items-center",
              showFlag ? "pl-9 pr-9" : "px-3 pr-9",
            )}
          >
            {showFlag && selected ? (
              <span className="pointer-events-none absolute left-2.5 top-1/2 z-[1] -translate-y-1/2">
                <FlagBadge
                  src={selected.flagSrc}
                  label={t(locale, selected.labelKey)}
                />
              </span>
            ) : null}
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={selected ? t(locale, selected.labelKey) : ""}
              aria-label={ariaLabel}
              aria-expanded
              aria-controls={listId}
              aria-autocomplete="list"
              role="combobox"
              className={cn(
                "w-full border-0 bg-transparent py-2 text-md text-nav-mid outline-none placeholder:text-nav-mid",
                showFlag && "pl-7",
              )}
            />
            <CaretToggle
              open
              listId={listId}
              popupLabel={ariaLabel}
              onToggle={toggleOpen}
            />
          </div>

          <ul
            id={listId}
            role="listbox"
            data-ui="sb-scroll-select-list"
            aria-label={ariaLabel}
            className={cn(
              "max-h-52 w-full overflow-y-auto border-t border-dropdown-row-border bg-surface-main py-0",
              "divide-y divide-dropdown-row-border",
            )}
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-sm text-text-muted">—</li>
            ) : (
              filtered.map((option) => {
                const label = t(locale, option.labelKey);
                const isSelected = option.id === selectedId;
                return (
                  <li key={option.id} role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => selectOption(option.id)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-2.5 rounded-none border-0",
                        "px-2.5 py-1.5 text-left text-md text-nav-mid",
                        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-cta",
                        isSelected
                          ? "bg-sidebar-row-active"
                          : "bg-surface-main hover:bg-sidebar-row-active",
                      )}
                    >
                      {showFlag ? (
                        <FlagBadge src={option.flagSrc} label={label} />
                      ) : null}
                      <span className="min-w-0 truncate">{label}</span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}