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

const TABS: RegistrationTab[] = ["phone", "oneClick"];

const TAB_ICONS: Record<RegistrationTab, string> = {
  phone: "/assets/ui/icon-phone-reg.svg",
  oneClick: "/assets/ui/icon-fast-reg.svg",
};

export function RegistrationWidget({ locale }: RegistrationWidgetProps) {
  const [tab, setTab] = useState<RegistrationTab>("phone");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <section
      data-sb-region="registration-widget"
      aria-labelledby="sb-registration-heading"
      className="flex flex-col rounded-sb-md bg-sb-sidebar-surface p-sb-2 text-sb-text-primary"
    >
      <h2
        id="sb-registration-heading"
        className="mb-sb-2 text-sb-sm font-semibold tracking-wide text-sb-nav-mid uppercase"
      >
        {t(locale, "shell.registration")}
      </h2>
      <div
        role="tablist"
        aria-label={t(locale, "registration.tabsLabel")}
        className="mb-sb-2 flex gap-1 rounded-sb-md bg-sb-champ-head p-[3px]"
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
                "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-sb-sm border-0",
                "p-2 px-sb-2 text-sb-sm font-medium bg-sb-surface-main text-sb-text-muted",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sb-accent-cta",
                active && "bg-sb-nav-mid text-sb-text-on-nav [&_img]:brightness-[1.4]",
              )}
            >
              <Image
                src={TAB_ICONS[id]}
                alt=""
                width={11}
                height={15}
                className="shrink-0 opacity-85"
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
          <header className="mb-sb-2">
            <p className="mb-1 text-sb-sm font-semibold">
              {t(locale, "registration.tab.phone")}
            </p>
            <p className="m-0 text-sb-xs leading-[1.35] text-sb-text-muted">
              {t(locale, "registration.phoneHint")}
            </p>
          </header>
        ) : null}
        <form onSubmit={handleSubmit} className="flex flex-col gap-sb-2">
          {tab === "phone" ? (
            <RegistrationPhoneMegaField locale={locale} />
          ) : (
            <RegistrationOneClickFields locale={locale} />
          )}
          <button
            type="submit"
            className={cn(
              "mt-sb-1 cursor-pointer rounded-sb-md border-0 px-sb-3 py-[11px]",
              "text-sb-sm font-semibold tracking-wide text-white uppercase bg-sb-accent-cta",
              "hover:bg-sb-accent-cta-hover",
            )}
          >
            {t(locale, "registration.submitRegister")}
          </button>
          {submitted ? (
            <p role="status" className="m-0 text-center text-sb-xs text-sb-accent-cta">
              {t(locale, "registration.mockSuccess")}
            </p>
          ) : null}
          <p className="m-0 text-sb-2xs leading-[1.35] text-sb-text-muted">
            {t(locale, "registration.legalMock")}
          </p>
        </form>
      </div>
      <p
        data-sb-region="registration-bonus-ribbon"
        className={cn(
          "-mx-sb-2 -mb-sb-2 mt-sb-2 rounded-b-sb-md px-sb-2 py-2 text-center",
          "text-sb-xs font-semibold tracking-wide text-white uppercase",
          "bg-gradient-to-b from-[#3d8fd4] to-[#2f6a9e]",
        )}
      >
        {t(locale, "registration.firstDepositBonus")}
      </p>
    </section>
  );
}