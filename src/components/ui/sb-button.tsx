"use client";

import { SbLoadingDots } from "@/components/ui/sb-loading-dots";
import { cn } from "@/lib/cn";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

export type SbButtonVariant = "primary" | "secondary" | "subtle";
export type SbButtonSize = "sm" | "md" | "lg";

const baseClass =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 border-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cta disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:pointer-events-none aria-disabled:opacity-60";

const sizeClass: Record<SbButtonSize, string> = {
  sm: "h-7 max-h-7 min-h-7 px-2.5 text-sm",
  md: "h-control max-h-control min-h-control px-3 text-md",
  lg: "h-9 max-h-9 min-h-9 px-4 text-base",
};

const variantClass: Record<SbButtonVariant, string> = {
  primary: "bg-primary text-text-on-nav hover:bg-button-primary-hover",
  secondary: "bg-accent-cta text-text-on-nav hover:bg-button-secondary-hover",
  subtle: "bg-sidebar-sport-sublink-bg text-sidebar-sport-sublink-text hover:bg-sidebar-sport-sublink-bg-hover focus-visible:outline-nav-mid",
};

/** `target="_blank"` → ensures `noopener noreferrer` on `rel`. */
export function sbButtonLinkRel(
  target?: string,
  rel?: string,
): string | undefined {
  if (target !== "_blank") {
    return rel;
  }
  const tokens = new Set(
    (rel ?? "")
      .split(/\s+/)
      .map((part) => part.trim())
      .filter(Boolean),
  );
  tokens.add("noopener");
  tokens.add("noreferrer");
  return [...tokens].join(" ");
}

/** Shared action button — primary (brand blue) / secondary (green CTA). Default size `md` is 32px (`h-control`). */
export function sbButtonClass({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: SbButtonVariant;
  size?: SbButtonSize;
  className?: string;
}) {
  return cn(baseClass, sizeClass[size], variantClass[variant], className);
}

type SbButtonCommon = {
  variant?: SbButtonVariant;
  size?: SbButtonSize;
  className?: string;
  children: ReactNode;
  disabled?: boolean;
  /** Shows 3-dot wave loader; blocks interaction. */
  loading?: boolean;
  /** Override loader status text (default: "Loading"). */
  loadingLabel?: string;
};

export type SbButtonProps =
  | (SbButtonCommon &
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof SbButtonCommon> & {
      href?: undefined;
    })
  | (SbButtonCommon &
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof SbButtonCommon> & {
      href: string;
    });

function SbButtonContent({
  loading,
  loadingLabel,
  children,
}: {
  loading: boolean;
  loadingLabel: string;
  children: ReactNode;
}) {
  if (loading) {
    return <SbLoadingDots ariaHidden label={loadingLabel} />;
  }
  return children;
}

export function SbButton(props: SbButtonProps) {
  const {
    variant = "primary",
    size = "md",
    className,
    children,
    disabled = false,
    loading = false,
    loadingLabel = "Loading",
    ...rest
  } = props;

  const inactive = disabled || loading;
  const classes = sbButtonClass({
    variant,
    size,
    className: cn(loading && "cursor-wait", className),
  });

  if ("href" in rest && rest.href !== undefined) {
    const {
      href,
      target,
      rel,
      onClick,
      tabIndex,
      "aria-label": ariaLabel,
      ...anchorRest
    } = rest as AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

    return (
      <a
        {...anchorRest}
        href={inactive ? undefined : href}
        target={target}
        rel={sbButtonLinkRel(target, rel)}
        aria-disabled={inactive || undefined}
        aria-busy={loading || undefined}
        aria-label={loading ? loadingLabel : ariaLabel}
        tabIndex={inactive ? -1 : tabIndex}
        onClick={inactive ? undefined : onClick}
        className={cn(classes, "no-underline")}
      >
        <SbButtonContent loading={loading} loadingLabel={loadingLabel}>
          {children}
        </SbButtonContent>
      </a>
    );
  }

  const {
    type = "button",
    "aria-label": ariaLabel,
    ...buttonRest
  } = rest as ButtonHTMLAttributes<HTMLButtonElement>;

  return (
    <button
      type={type}
      disabled={inactive}
      aria-busy={loading || undefined}
      aria-label={loading ? loadingLabel : ariaLabel}
      className={classes}
      {...buttonRest}
    >
      <SbButtonContent loading={loading} loadingLabel={loadingLabel}>
        {children}
      </SbButtonContent>
    </button>
  );
}