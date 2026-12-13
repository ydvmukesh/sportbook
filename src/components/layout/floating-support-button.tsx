"use client";

import { IconHeadset } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type FloatingSupportButtonProps = {
  locale: Locale;
};

/** Fixed bottom-right support/headset launcher matching reference chrome. */
export function FloatingSupportButton({ locale }: FloatingSupportButtonProps) {
  const label = t(locale, "common.normal.support");

  return (
    <SbTooltip content={label} side="top" align="end">
      <button
        type="button"
        data-region="floating-support-button"
        aria-label={label}
        className="fixed right-0 bottom-0 z-30 hidden h-12 w-12 cursor-pointer items-center justify-center rounded-tl-full border-0 bg-score-live pl-1.5 pt-1.5 text-text-on-nav shadow-md hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cta lg:flex"
      >
        <IconHeadset className="h-6 w-6" stroke={1.75} aria-hidden />
      </button>
    </SbTooltip>
  );
}
