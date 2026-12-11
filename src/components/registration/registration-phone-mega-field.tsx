"use client";

import Image from "next/image";
import { useId } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type RegistrationPhoneMegaFieldProps = {
  locale: Locale;
};

/** P4.3 — reference compact phone row + SMS confirmation (mock). */
export function RegistrationPhoneMegaField({ locale }: RegistrationPhoneMegaFieldProps) {
  const phoneId = useId();
  const codeId = useId();

  return (
    <div className="flex flex-col gap-sb-2" data-sb-region="registration-phone-mega">
      <div
        className={cn(
          "flex items-stretch gap-0 overflow-hidden rounded-sb-md border border-sb-border-subtle bg-sb-surface-main",
          "focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-sb-accent-cta",
        )}
      >
        <span className="hidden" aria-hidden>
          *
        </span>
        <button
          type="button"
          className={cn(
            "flex shrink-0 cursor-pointer items-center gap-1 border-0 border-r border-sb-border-subtle",
            "bg-sb-surface-panel p-2 px-1.5 text-sb-sm text-sb-text-primary hover:bg-sb-sidebar-row-hover",
          )}
          aria-label={t(locale, "registration.phoneCountryIndia")}
          aria-haspopup="listbox"
        >
          <Image
            src="/assets/ui/flag-in.svg"
            alt=""
            width={20}
            height={20}
            className="rounded-full"
            aria-hidden
          />
          <Image
            src="/assets/ui/nav-angle.svg"
            alt=""
            width={10}
            height={6}
            className="opacity-70"
            aria-hidden
          />
          <span className="tabular-nums whitespace-nowrap">+ 91</span>
        </button>
        <input
          id={phoneId}
          type="tel"
          name="phone"
          autoComplete="tel"
          required
          className="min-w-0 flex-1 border-0 bg-transparent p-2 px-sb-2 text-sb-sm focus-visible:outline-none"
          placeholder={t(locale, "registration.phonePlaceholder")}
          aria-label={t(locale, "registration.phone")}
        />
      </div>
      <label className="relative block" htmlFor={codeId}>
        <span className="sr-only">{t(locale, "registration.codeDelivery")}</span>
        <span
          className="pointer-events-none absolute top-1/2 right-2.5 z-[1] flex -translate-y-1/2 opacity-65"
          aria-hidden
        >
          <Image src="/assets/ui/nav-angle.svg" alt="" width={10} height={6} />
        </span>
        <select
          id={codeId}
          name="codeDelivery"
          defaultValue="sms"
          className={cn(
            "w-full cursor-pointer appearance-none rounded-sb-md border border-sb-border-subtle",
            "bg-sb-surface-main py-1.5 pr-7 pl-sb-2 text-sb-xs text-sb-text-primary",
            "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sb-accent-cta",
          )}
        >
          <option value="sms">{t(locale, "registration.codeSms")}</option>
          <option value="voice">{t(locale, "registration.codeVoice")}</option>
        </select>
      </label>
    </div>
  );
}