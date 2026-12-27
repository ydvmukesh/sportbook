"use client";

import type { ReactNode, Ref } from "react";
import { IconSearch } from "@tabler/icons-react";
import {
  ToolbarDropdown,
  type ToolbarDropdownPlacement,
} from "@/components/ui/toolbar-dropdown";

export type ScrollHeightMode = "dynamic" | "static";

export type SearchableToolbarDropdownProps = {
  placement?: ToolbarDropdownPlacement;
  align?: "left" | "center" | "right";
  showArrow?: boolean;
  /** `"dynamic"` uses viewport-clamped `maxHeightRem`; `"static"` uses fixed `staticHeightRem`. */
  scrollHeightMode?: ScrollHeightMode;
  maxHeightRem?: number;
  staticHeightRem?: number;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  searchAriaLabel?: string;
  overlay?: ReactNode;
  dataUi?: string;
  className?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  dropdownRef?: Ref<HTMLDivElement>;
  children: ReactNode;
};

/**
 * Reusable searchable dropdown with a pinned search header and a scrollable list body
 * supporting either dynamic viewport-clamped height or static max-height.
 */
export function SearchableToolbarDropdown({
  placement = "below",
  align = "left",
  showArrow = true,
  scrollHeightMode = "dynamic",
  maxHeightRem = 19,
  staticHeightRem = 19,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  searchAriaLabel,
  overlay,
  dataUi,
  className,
  onMouseEnter,
  onMouseLeave,
  dropdownRef,
  children,
}: SearchableToolbarDropdownProps) {
  const resolvedMaxHeightRem =
    scrollHeightMode === "static" ? staticHeightRem : maxHeightRem;

  return (
    <ToolbarDropdown
      dropdownRef={dropdownRef}
      dataUi={dataUi}
      placement={placement}
      maxHeightRem={resolvedMaxHeightRem}
      align={align}
      showArrow={showArrow}
      className={className}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      overlay={overlay}
      header={
        <div className="relative border-b border-border-list bg-white">
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchAriaLabel ?? searchPlaceholder}
            className="h-8 w-full border-0 bg-transparent pr-8 pl-2.5 text-md text-text-primary placeholder:text-text-muted focus-visible:outline-none"
          />
          <IconSearch
            className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-nav-mid"
            stroke={2}
            aria-hidden
          />
        </div>
      }
    >
      {children}
    </ToolbarDropdown>
  );
}
