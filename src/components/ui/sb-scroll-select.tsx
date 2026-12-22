"use client";

import Image from "next/image";
import { IconChevronDown } from "@tabler/icons-react";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { getViewportSafeTop } from "@/lib/viewport-bounds";
import type { ReactNode } from "react";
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
  leadingIcon?: ReactNode;
  className?: string;
  onValueChange?: (id: string) => void;
};

const PANEL_GAP = 4;
const MAX_LIST_PX = 208;
const MIN_LIST_PX = 120;
const VIEWPORT_PAD = 8;

type ListPlacement = "bottom" | "top";

type ListPanelCoords = {
  placement: ListPlacement;
  top: number;
  left: number;
  width: number;
  listMaxHeight: number;
};

function SelectCaret({ open }: { open: boolean }) {
  return (
    <IconChevronDown
      className={cn(
        "size-4 shrink-0 transition-transform",
        open && "rotate-180",
      )}
      stroke={2}
      aria-hidden
    />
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

function getScrollParents(el: HTMLElement | null): HTMLElement[] {
  const parents: HTMLElement[] = [];
  let node = el?.parentElement ?? null;
  while (node) {
    const { overflow, overflowY } = getComputedStyle(node);
    const scrollable = /(auto|scroll|overlay)/.test(overflow + overflowY);
    if (scrollable) parents.push(node);
    node = node.parentElement;
  }
  return parents;
}

function measureListPanel(trigger: HTMLElement): ListPanelCoords {
  const rect = trigger.getBoundingClientRect();
  const viewportH = window.innerHeight;
  const safeTop = getViewportSafeTop(VIEWPORT_PAD);
  const spaceBelow = viewportH - rect.bottom - VIEWPORT_PAD;
  const spaceAbove = rect.top - safeTop;

  let placement: ListPlacement = "bottom";
  if (spaceBelow < MIN_LIST_PX && spaceAbove > spaceBelow) {
    placement = "top";
  }

  const sideSpace = placement === "bottom" ? spaceBelow : spaceAbove;
  const listMaxHeight = Math.min(
    MAX_LIST_PX,
    Math.max(MIN_LIST_PX, sideSpace - PANEL_GAP),
  );

  const left = rect.left;
  const width = rect.width;
  let top =
    placement === "bottom"
      ? rect.bottom + PANEL_GAP
      : rect.top - PANEL_GAP - listMaxHeight;

  top = Math.max(
    safeTop,
    Math.min(top, viewportH - VIEWPORT_PAD - listMaxHeight),
  );

  return { placement, top, left, width, listMaxHeight };
}

/**
 * Registration country/currency — caret toggle; list portals with viewport flip.
 */
export function SbScrollSelect({
  locale,
  name,
  options,
  defaultOptionId,
  ariaLabel,
  searchable = false,
  showFlag = false,
  leadingIcon,
  className,
  onValueChange,
}: SbScrollSelectProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(defaultOptionId);
  const [query, setQuery] = useState("");
  const [listPanel, setListPanel] = useState<ListPanelCoords | null>(null);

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
    setListPanel(null);
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = rootRef.current;
    if (!trigger || !open) return;
    setListPanel(measureListPanel(trigger));
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition, filtered.length]);

  useEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    const scrollParents = getScrollParents(rootRef.current);
    for (const parent of scrollParents) {
      parent.addEventListener("scroll", updatePosition, { passive: true });
    }
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      for (const parent of scrollParents) {
        parent.removeEventListener("scroll", updatePosition);
      }
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        rootRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }
      close();
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, close]);

  const wasOpenRef = useRef(false);
  useLayoutEffect(() => {
    if (wasOpenRef.current && !open) {
      rootRef.current
        ?.querySelector<HTMLElement>('[role="combobox"]')
        ?.focus({ preventScroll: true });
    }
    wasOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      close();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  useEffect(() => {
    if (open) {
      searchRef.current?.focus();
    }
  }, [open]);

  function selectOption(id: string) {
    setSelectedId(id);
    onValueChange?.(id);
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

  const hasLeading = showFlag || leadingIcon != null;

  const triggerClosed = cn(
    fieldBorder,
    "relative flex h-control w-full cursor-pointer items-center gap-2 rounded-lg",
    "pr-9 text-left",
    hasLeading ? "pl-9" : "pl-3",
  );

  const triggerOpen = cn(
    fieldBorder,
    "relative flex h-control w-full items-center rounded-lg",
    hasLeading ? "pl-9 pr-9" : "px-3 pr-9",
  );

  const listContent = (
    <SbScrollArea
      orientation="vertical"
      type="auto"
      style={
        listPanel ? { maxHeight: `${listPanel.listMaxHeight}px` } : undefined
      }
      className={cn("w-full bg-surface-main", !listPanel && "max-h-52")}
    >
      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        data-ui="sb-scroll-select-list"
        aria-label={ariaLabel}
        className="w-full divide-y divide-dropdown-row-border bg-surface-main py-0"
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
    </SbScrollArea>
  );

  const listPortal =
    open && listPanel && typeof document !== "undefined"
      ? createPortal(
        <div
          ref={panelRef}
          data-ui="sb-scroll-select-panel"
          data-placement={listPanel.placement}
          className="fixed z-50 overflow-hidden rounded-lg border border-dropdown-row-border bg-surface-main shadow-sm"
          style={{
            top: listPanel.top,
            left: listPanel.left,
            width: listPanel.width,
          }}
        >
          {listContent}
        </div>,
        document.body,
      )
      : null;

  return (
    <div
      ref={rootRef}
      data-ui="sb-scroll-select"
      data-name={name}
      data-open={open ? "true" : "false"}
      data-placement={listPanel?.placement}
      className={cn("relative", className)}
    >
      <input type="hidden" name={name} value={selected?.id ?? ""} />

      {!open ? (
        <div
          className={triggerClosed}
          role="combobox"
          tabIndex={0}
          aria-label={ariaLabel}
          aria-expanded={false}
          aria-haspopup="listbox"
          aria-controls={listId}
          onClick={toggleOpen}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
              e.preventDefault();
              toggleOpen();
            }
          }}
        >
          {showFlag && selected ? (
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2">
              <FlagBadge
                src={selected.flagSrc}
                label={t(locale, selected.labelKey)}
              />
            </span>
          ) : leadingIcon ? (
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2">
              {leadingIcon}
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
        <div className={triggerOpen}>
          {showFlag && selected ? (
            <span className="pointer-events-none absolute left-2.5 top-1/2 z-[1] -translate-y-1/2">
              <FlagBadge
                src={selected.flagSrc}
                label={t(locale, selected.labelKey)}
              />
            </span>
          ) : leadingIcon ? (
            <span className="pointer-events-none absolute left-2.5 top-1/2 z-[1] -translate-y-1/2">
              {leadingIcon}
            </span>
          ) : null}
          <input
            ref={searchRef}
            type="text"
            value={query}
            readOnly={!searchable}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={selected ? t(locale, selected.labelKey) : ""}
            aria-label={ariaLabel}
            aria-expanded
            aria-controls={listId}
            aria-autocomplete="list"
            role="combobox"
            className="h-full w-full border-0 bg-transparent py-0 text-md leading-none text-nav-mid outline-none placeholder:text-nav-mid"
          />
          <CaretToggle
            open
            listId={listId}
            popupLabel={ariaLabel}
            onToggle={toggleOpen}
          />
        </div>
      )}

      {listPortal}
    </div>
  );
}