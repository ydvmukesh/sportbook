"use client";

import { useId } from "react";
import { SbScrollSelect } from "@/components/ui/sb-scroll-select";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import registrationCountries from "@/data/en/registration-countries.json";
import registrationCurrencies from "@/data/en/registration-currencies.json";

type RegistrationOneClickFieldsProps = {
  locale: Locale;
};

/** P4.3 / P8 — one-click fields with reusable scroll dropdowns. */
export function RegistrationOneClickFields({ locale }: RegistrationOneClickFieldsProps) {
  const promoId = useId();

  return (
    <div className="flex flex-col gap-2" data-region="registration-one-click-fields">
      <SbScrollSelect
        locale={locale}
        name="country"
        options={registrationCountries}
        defaultOptionId="in"
        ariaLabel={t(locale, "signup.normal.country")}
        searchable
        showFlag
      />
      <SbScrollSelect
        locale={locale}
        name="currency"
        options={registrationCurrencies}
        defaultOptionId="eur"
        ariaLabel={t(locale, "signup.normal.currency")}
        searchable
      />
      <label className="flex flex-col gap-1" htmlFor={promoId}>
        <span className="sr-only">{t(locale, "signup.normal.promoCode")}</span>
        <input
          id={promoId}
          type="text"
          name="promoCode"
          autoComplete="off"
          placeholder={t(locale, "signup.normal.promoCode")}
          className={cn(
            "w-full rounded-lg border border-border-list bg-surface-main",
            "p-2 px-2 text-md text-nav-mid placeholder:text-nav-mid/60",
            "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent-cta",
          )}
        />
      </label>
    </div>
  );
}