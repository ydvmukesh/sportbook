import { cn } from "@/lib/cn";

export type SbLoadingDotsProps = {
  className?: string;
  dotClassName?: string;
  /** Accessible name when used without visible label (e.g. inside a button). */
  label?: string;
  /** Hide from accessibility tree when parent already has `aria-busy`. */
  ariaHidden?: boolean;
};

/** Three-dot wave loader — use in buttons or inline status. */
export function SbLoadingDots({
  className,
  dotClassName = "size-1.5",
  label = "Loading",
  ariaHidden = false,
}: SbLoadingDotsProps) {
  return (
    <span
      data-ui="sb-loading-dots"
      role={ariaHidden ? undefined : "status"}
      aria-label={ariaHidden ? undefined : label}
      aria-hidden={ariaHidden ? true : undefined}
      className={cn("inline-flex items-center justify-center gap-1", className)}
    >
      <span className={cn("sb-loading-dot rounded-full bg-current", dotClassName)} />
      <span className={cn("sb-loading-dot rounded-full bg-current", dotClassName)} />
      <span className={cn("sb-loading-dot rounded-full bg-current", dotClassName)} />
    </span>
  );
}