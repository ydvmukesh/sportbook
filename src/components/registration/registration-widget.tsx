"use client";

import Image from "next/image";
import { useState } from "react";
import { RegistrationOneClickFields } from "@/components/registration/registration-one-click-fields";
import { RegistrationPhoneMegaField } from "@/components/registration/registration-phone-mega-field";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type RegistrationTab = "phone" | "oneClick";

type RegistrationWidgetProps = {
  locale: Locale;
};

/** Reference tab order: One-click first. */
const TABS: RegistrationTab[] = ["oneClick", "phone"];

const TAB_ICONS: Record<RegistrationTab, string> = {
  phone: "/assets/ui/icon-phone-reg.svg",
  oneClick: "/assets/ui/icon-fast-reg.svg",
};

const legalLinkClass =
  "text-nav-mid underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid";

export function RegistrationWidget({ locale }: RegistrationWidgetProps) {
  const [tab, setTab] = useState<RegistrationTab>("oneClick");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <section
      data-region="registration-widget"
      aria-labelledby="sb-registration-heading"
      className="flex flex-col overflow-hidden rounded-md bg-registration-panel p-2 text-text-primary"
    >
      <h2
        id="sb-registration-heading"
        className="mb-2 text-center text-md font-bold tracking-wide text-nav-mid uppercase"
      >
        {t(locale, "shell.registration")}
      </h2>
      <div
        role="tablist"
        aria-label={t(locale, "registration.tabsLabel")}
        className="mb-2 flex gap-1 rounded-md bg-champ-head p-[3px]"
      >
        {TABS.map((id) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`sb-registration-tab-${id}`}
              aria-selected={active}
              aria-controls={`sb-registration-panel-${id}`}
              onClick={() => {
                setTab(id);
                setSubmitted(false);
              }}
              className={cn(
                "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-sm border-0",
                "p-2 px-2 text-sm font-medium",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
                active
                  ? "bg-nav-toggle-bg text-text-on-nav [&_img]:brightness-[1.4]"
                  : "bg-sidebar-surface text-nav-mid",
              )}
            >
              <Image
                src={TAB_ICONS[id]}
                alt=""
                width={11}
                height={15}
                className={cn("shrink-0", active ? "opacity-100" : "opacity-85")}
                aria-hidden
              />
              <span>{t(locale, `registration.tab.${id}`)}</span>
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`sb-registration-panel-${tab}`}
        aria-labelledby={`sb-registration-tab-${tab}`}
      >
        {tab === "phone" ? (
          <header className="mb-2">
            <p className="mb-1 text-sm font-semibold">
              {t(locale, "registration.tab.phone")}
            </p>
            <p className="m-0 text-xs leading-[1.35] text-text-muted">
              {t(locale, "registration.phoneHint")}
            </p>
          </header>
        ) : null}
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          {tab === "phone" ? (
            <RegistrationPhoneMegaField locale={locale} />
          ) : (
            <RegistrationOneClickFields locale={locale} />
          )}
          <button
            type="submit"
            className={cn(
              "mt-1 cursor-pointer rounded-md border-0 px-3 py-[11px]",
              "text-sm font-semibold tracking-wide text-white uppercase bg-accent-cta",
              "hover:bg-accent-cta-hover",
            )}
          >
            {t(locale, "registration.submitRegister")}
          </button>
          {submitted ? (
            <p role="status" className="m-0 text-center text-xs text-accent-cta">
              {t(locale, "registration.mockSuccess")}
            </p>
          ) : null}
          <p className="m-0 text-center text-2xs leading-[1.35] text-text-muted">
            {t(locale, "registration.legalIntro")}{" "}
            <a href="#" className={legalLinkClass}>
              {t(locale, "registration.termsLink")}
            </a>{" "}
            {t(locale, "registration.legalAnd")}{" "}
            <a href="#" className={legalLinkClass}>
              {t(locale, "registration.privacyLink")}
            </a>{" "}
            {t(locale, "registration.legalOutro")}
          </p>
        </form>
      </div>
      <p
        data-region="registration-bonus-ribbon"
        className={cn(
          "mt-2 py-2 text-center",
          "text-xs font-semibold tracking-wide text-text-on-nav uppercase",
          "bg-nav-toggle-bg",
        )}
      >
        {t(locale, "registration.firstDepositBonus")}
      </p>
    </section>
  );
}