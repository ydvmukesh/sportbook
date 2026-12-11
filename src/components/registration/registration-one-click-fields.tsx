"use client";

import Image from "next/image";
import { useId } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type RegistrationOneClickFieldsProps = {
  locale: Locale;
};

const selectClass = cn(
  "w-full cursor-pointer appearance-none rounded-sb-md border border-sb-border-subtle",
  "bg-sb-surface-main py-2 pr-7 pl-sb-2 text-sb-sm text-sb-text-primary",
  "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sb-accent-cta",
);

const caretClass =
  "pointer-events-none absolute right-2.5 z-[1] flex opacity-65";

/** P4.3 — mock country + currency selects (reference one-click chrome). */
export function RegistrationOneClickFields({ locale }: RegistrationOneClickFieldsProps) {
  const countryId = useId();
  const currencyId = useId();
  const promoId = useId();

  return (
    <div className="flex flex-col gap-sb-2" data-sb-region="registration-one-click-fields">
      <label className="flex flex-col gap-1" htmlFor={countryId}>
        <span className="text-sb-xs text-sb-text-muted">
          {t(locale, "registration.country")}
        </span>
        <span className="relative flex items-center">
          <Image
            src="/assets/ui/flag-in.svg"
            alt=""
            width={18}
            height={18}
            className="pointer-events-none absolute left-2.5 z-[1] rounded-full"
            aria-hidden
          />
          <span className={caretClass} aria-hidden>
            <Image src="/assets/ui/nav-angle.svg" alt="" width={10} height={6} />
          </span>
          <select id={countryId} name="country" className={cn(selectClass, "pl-9")}>
            <option value="in">{t(locale, "registration.countryIndia")}</option>
          </select>
        </span>
      </label>
      <label className="flex flex-col gap-1" htmlFor={currencyId}>
        <span className="text-sb-xs text-sb-text-muted">
          {t(locale, "registration.currency")}
        </span>
        <span className="relative flex items-center">
          <span className={caretClass} aria-hidden>
            <Image src="/assets/ui/nav-angle.svg" alt="" width={10} height={6} />
          </span>
          <select id={currencyId} name="currency" className={selectClass}>
            <option value="inr">{t(locale, "registration.currencyInr")}</option>
          </select>
        </span>
      </label>
      <label className="flex flex-col gap-1" htmlFor={promoId}>
        <span className="text-sb-xs text-sb-text-muted">
          {t(locale, "registration.promoCode")}
        </span>
        <input
          id={promoId}
          type="text"
          name="promoCode"
          autoComplete="off"
          className={cn(
            "w-full rounded-sb-md border border-sb-border-subtle bg-sb-surface-main",
            "p-2 px-sb-2 text-sb-sm text-sb-text-primary",
            "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sb-accent-cta",
          )}
        />
      </label>
    </div>
  );
}