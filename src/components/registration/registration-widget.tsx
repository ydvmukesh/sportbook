"use client";

import Image from "next/image";
import { useState } from "react";
import { RegistrationOneClickFields } from "@/components/registration/registration-one-click-fields";
import { RegistrationPhoneMegaField } from "@/components/registration/registration-phone-mega-field";
import { SbButton } from "@/components/ui/sb-button";
import { SbSegmentedTabs } from "@/components/ui/sb-segmented-tabs";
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
  "text-registration-legal-link underline underline-offset-2 hover:text-registration-legal-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-registration-legal-link";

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
      className="flex flex-col overflow-hidden rounded-md bg-surface-main text-text-primary"
    >
      <h2
        id="sb-registration-heading"
        className="mb-2 px-2 pt-2 text-center text-md font-bold tracking-wide text-nav-mid uppercase"
      >
        {t(locale, "shell.normal.registration")}
      </h2>
      <SbSegmentedTabs
        className="mb-2 px-2"
        ariaLabel={t(locale, "signup.normal.tabsLabel")}
        value={tab}
        onValueChange={(id) => {
          setTab(id as RegistrationTab);
          setSubmitted(false);
        }}
        items={TABS.map((id) => ({
          id,
          tabId: `sb-registration-tab-${id}`,
          panelId: `sb-registration-panel-${id}`,
          tooltip: t(locale, `signup.normal.tab.${id}`),
          label: (
            <>
              <Image
                src={TAB_ICONS[id]}
                alt=""
                width={11}
                height={15}
                className="shrink-0"
                aria-hidden
              />
              <span>{t(locale, `signup.normal.tab.${id}`)}</span>
            </>
          ),
        }))}
      />
      <div
        role="tabpanel"
        id={`sb-registration-panel-${tab}`}
        aria-labelledby={`sb-registration-tab-${tab}`}
      >
        {tab === "phone" ? (
          <header className="mb-2 px-2">
            <p className="mb-1 text-sm font-semibold">
              {t(locale, "signup.normal.tab.phone")}
            </p>
            <p className="m-0 text-xs leading-[1.35] text-text-muted">
              {t(locale, "signup.normal.phoneHint")}
            </p>
          </header>
        ) : null}
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 px-2">
          {tab === "phone" ? (
            <RegistrationPhoneMegaField locale={locale} />
          ) : (
            <RegistrationOneClickFields locale={locale} />
          )}
          <SbButton
            type="submit"
            variant="secondary"
            className="mt-1 flex w-full tracking-wide uppercase rounded-md"
          >
            {t(locale, "signup.normal.submitRegister")}
          </SbButton>
          {submitted ? (
            <p role="status" className="m-0 text-center text-xs text-accent-cta">
              {t(locale, "signup.success.mockSuccess")}
            </p>
          ) : null}
        </form>
      </div>
      <p
        data-region="registration-legal"
        className={cn(
          "m-0 px-2 py-2 text-center text-2xs leading-[1.35]",
          "bg-registration-panel text-registration-legal-text",
        )}
      >
        {t(locale, "signup.normal.legalIntro")}{" "}
        <a href="#" className={legalLinkClass}>
          {t(locale, "signup.normal.termsLink")}
        </a>{" "}
        {t(locale, "signup.normal.legalAnd")}{" "}
        <a href="#" className={legalLinkClass}>
          {t(locale, "signup.normal.privacyLink")}
        </a>{" "}
        {t(locale, "signup.normal.legalOutro")}
      </p>
      <SbButton
        href="/"
        variant="primary"
        data-region="registration-bonus-ribbon"
        className="m-0 w-full rounded-none text-sm font-bold tracking-wide uppercase"
      >
        {t(locale, "signup.normal.firstDepositBonus")}
      </SbButton>
    </section>
  );
}