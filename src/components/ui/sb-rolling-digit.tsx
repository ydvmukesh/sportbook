"use client";

import { cn } from "@/lib/cn";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

type SbRollingDigitProps = {
  digit: string | number;
  className?: string;
};

/** Single-digit cylindrical wheel that smoothly rolls vertically when `digit` changes. */
export function SbRollingDigit({ digit, className }: SbRollingDigitProps) {
  const char = String(digit);
  const numeric = Number(char);

  if (!/^[0-9]$/.test(char) || Number.isNaN(numeric)) {
    return (
      <span className={cn("inline-flex items-center justify-center leading-none", className)}>
        {char}
      </span>
    );
  }

  return (
    <span
      data-ui="sb-rolling-digit"
      className={cn(
        "relative inline-flex h-[1em] overflow-hidden align-middle leading-none tabular-nums",
        className,
      )}
    >
      <span className="invisible select-none" aria-hidden="true">
        {char}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 flex flex-col items-center transition-transform duration-300 ease-out will-change-transform"
        style={{ transform: `translateY(-${numeric * 10}%)` }}
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="flex h-[1em] w-full items-center justify-center leading-none"
          >
            {d}
          </span>
        ))}
      </span>
      <span className="sr-only">{char}</span>
    </span>
  );
}

type SbRollingValueProps = {
  value: string | number;
  className?: string;
  digitClassName?: string;
};

/** Multi-digit wrapper that rolls each numeric digit independently. */
export function SbRollingValue({
  value,
  className,
  digitClassName,
}: SbRollingValueProps) {
  const chars = Array.from(String(value));
  return (
    <span className={cn("inline-flex items-center tabular-nums", className)}>
      {chars.map((char, idx) => (
        <SbRollingDigit key={idx} digit={char} className={digitClassName} />
      ))}
    </span>
  );
}
