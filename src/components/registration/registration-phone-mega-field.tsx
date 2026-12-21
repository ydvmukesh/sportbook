"use client";

import { IconCheck, IconChevronDown } from "@tabler/icons-react";
import Image from "next/image";
import { useId, useState } from "react";
import { SbButton } from "@/components/ui/sb-button";
import { SbScrollSelect } from "@/components/ui/sb-scroll-select";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import registrationCurrencies from "@/data/en/registration-currencies.json";

type RegistrationPhoneMegaFieldProps = {
  locale: Locale;
};

const CODE_DELIVERY_OPTIONS = [
  { id: "sms", labelKey: "signup.normal.codeSms" },
  { id: "voice", labelKey: "signup.normal.codeCall" },
  { id: "telegram", labelKey: "signup.normal.codeTelegram" },
];

/** P4.3 / P8.19–P8.20 — reference By phone registration fields (mock). */
export function RegistrationPhoneMegaField({ locale }: RegistrationPhoneMegaFieldProps) {
  const phoneId = useId();
  const confirmId = useId();
  const promoId = useId();
  const [phoneValue, setPhoneValue] = useState("");
  const [confirmCode, setConfirmCode] = useState("");

  const canSendSms = phoneValue.trim().length > 0;
  const canConfirm = confirmCode.trim().length > 0;

  return (
    <div className="flex flex-col gap-2" data-region="registration-phone-mega">
      <div
        className={cn(
          "flex h-control min-h-control items-stretch overflow-hidden rounded-md border border-tooltip-border bg-surface-main",
          "focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-accent-cta",
        )}
      >
        <button
          type="button"
          className="flex shrink-0 cursor-pointer items-center gap-1 border-0 bg-transparent px-2 text-md text-text-primary hover:bg-sidebar-row-hover"
          aria-label={t(locale, "signup.normal.phoneCountryIndia")}
          aria-haspopup="listbox"
        >
          <Image
            src="/assets/ui/flag-in.svg"
            alt=""
            width={18}
            height={18}
            className="rounded-full"
            aria-hidden
          />
          <IconChevronDown className="h-3.5 w-3.5 shrink-0 text-nav-mid" stroke={2} aria-hidden />
          <span className="tabular-nums whitespace-nowrap">+ 91</span>
        </button>
        <input
          id={phoneId}
          type="tel"
          name="phone"
          autoComplete="tel"
          required
          value={phoneValue}
          onChange={(e) => setPhoneValue(e.target.value)}
          className="min-w-0 flex-1 border-0 bg-transparent px-1.5 text-md text-nav-mid placeholder:text-text-muted focus-visible:outline-none"
          placeholder={t(locale, "signup.normal.phonePlaceholder")}
          aria-label={t(locale, "signup.normal.phone")}
        />
      </div>
      <SbScrollSelect
        locale={locale}
        name="codeDelivery"
        options={CODE_DELIVERY_OPTIONS}
        defaultOptionId="sms"
        ariaLabel={t(locale, "signup.normal.codeDelivery")}
        searchable={false}
      />
      <SbButton
        type="button"
        variant="primary"
        disabled={!canSendSms}
        className={cn(
          "w-full rounded-md font-medium uppercase",
          !canSendSms && "bg-text-muted/85 text-text-on-nav opacity-100",
        )}
      >
        {t(locale, "signup.normal.sendViaSms")}
      </SbButton>
      <SbScrollSelect
        locale={locale}
        name="currency"
        options={registrationCurrencies}
        defaultOptionId="inr"
        ariaLabel={t(locale, "signup.normal.currency")}
        searchable
      />
      <div
        className={cn(
          "flex h-control min-h-control items-stretch overflow-hidden rounded-md border border-tooltip-border bg-surface-main",
          "focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-accent-cta",
        )}
      >
        <label className="sr-only" htmlFor={confirmId}>
          {t(locale, "signup.normal.confirmationCode")}
        </label>
        <input
          id={confirmId}
          type="text"
          name="confirmationCode"
          autoComplete="one-time-code"
          value={confirmCode}
          onChange={(e) => setConfirmCode(e.target.value)}
          placeholder={t(locale, "signup.normal.confirmationCode")}
          className="min-w-0 flex-1 border-0 bg-transparent px-2.5 text-md text-nav-mid placeholder:text-text-muted focus-visible:outline-none"
        />
        <button
          type="button"
          disabled={!canConfirm}
          aria-label={t(locale, "signup.normal.confirmCode")}
          className={cn(
            "flex w-10 shrink-0 cursor-pointer items-center justify-center border-0 text-text-on-nav",
            canConfirm ? "bg-primary hover:bg-button-primary-hover" : "cursor-not-allowed bg-text-muted/85",
          )}
        >
          <IconCheck className="h-4 w-4" stroke={2} aria-hidden />
        </button>
      </div>
      <label className="block" htmlFor={promoId}>
        <span className="sr-only">{t(locale, "signup.normal.promoCode")}</span>
        <input
          id={promoId}
          type="text"
          name="promoCode"
          autoComplete="off"
          placeholder={t(locale, "signup.normal.promoCode")}
          className={cn(
            "h-control min-h-control w-full rounded-md border border-tooltip-border bg-surface-main px-2.5",
            "text-md text-nav-mid placeholder:text-text-muted",
            "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent-cta",
          )}
        />
      </label>
    </div>
  );
}
