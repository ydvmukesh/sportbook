"use client";

import { IconBolt, IconDeviceMobile } from "@tabler/icons-react";
import { useRef, useState } from "react";
import { RegistrationOneClickFields } from "@/components/registration/registration-one-click-fields";
import { RegistrationPhoneMegaField } from "@/components/registration/registration-phone-mega-field";
import { SbButton } from "@/components/ui/sb-button";
import { SbSegmentedTabs } from "@/components/ui/sb-segmented-tabs";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import {
  registrationFailure,
  submitMockRegistration,
} from "@/lib/mock-registration-action";
import {
  createActionGate,
  IDLE_ACTION_STATE,
  type ActionState,
} from "@/lib/ui-state";
import type { Locale, RegistrationReferenceFeed } from "@/types/sportbook";

type RegistrationTab = "phone" | "oneClick";

type RegistrationWidgetProps = {
  locale: Locale;
  registrationReference: RegistrationReferenceFeed;
};

/** Reference tab order: One-click first. */
const TABS: RegistrationTab[] = ["oneClick", "phone"];

const legalLinkClass =
  "text-registration-legal-link underline underline-offset-2 hover:text-registration-legal-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-registration-legal-link";

export function RegistrationWidget({
  locale,
  registrationReference,
}: RegistrationWidgetProps) {
  const [tab, setTab] = useState<RegistrationTab>("oneClick");
  const [action, setAction] = useState<ActionState>(IDLE_ACTION_STATE);
  const gateRef = useRef(createActionGate());

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (gateRef.current.isPending()) {
      return;
    }
    setAction({ phase: "pending", failure: null });
    const outcome = await gateRef.current.run(() => submitMockRegistration());
    if (!outcome.started) {
      return;
    }
    if (!outcome.ok) {
      console.error(outcome.error);
      setAction({ phase: "error", failure: registrationFailure(outcome.error) });
      return;
    }
    setAction({ phase: "success", failure: null });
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
          setAction(IDLE_ACTION_STATE);
        }}
        items={TABS.map((id) => ({
          id,
          tabId: `sb-registration-tab-${id}`,
          panelId: `sb-registration-panel-${id}`,
          tooltip: t(locale, `signup.normal.tab.${id}`),
          label: (
            <>
              {id === "oneClick" ? (
                <IconBolt className="size-4 shrink-0" stroke={1.75} aria-hidden />
              ) : (
                <IconDeviceMobile className="size-4 shrink-0" stroke={1.75} aria-hidden />
              )}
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
          <header className="mb-2 px-2 text-center">
            <p className="mb-1 text-md font-semibold text-nav-mid">
              {t(locale, "signup.normal.tab.phone")}
            </p>
            <p className="m-0 text-sm leading-snug text-nav-mid">
              {t(locale, "signup.normal.phoneHint")}
            </p>
          </header>
        ) : null}
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 px-2">
          {tab === "phone" ? (
            <RegistrationPhoneMegaField
              locale={locale}
              currencies={registrationReference.currencies}
            />
          ) : (
            <RegistrationOneClickFields
              locale={locale}
              countries={registrationReference.countries}
              currencies={registrationReference.currencies}
            />
          )}
          <SbButton
            type="submit"
            variant="secondary"
            loading={action.phase === "pending"}
            loadingLabel={t(locale, "common.normal.loading")}
            className="mt-1 flex w-full tracking-wide uppercase rounded-md"
          >
            {t(locale, "signup.normal.submitRegister")}
          </SbButton>
          {action.phase === "success" ? (
            <p role="status" className="m-0 text-center text-xs text-accent-cta">
              {t(locale, "signup.success.mockSuccess")}
            </p>
          ) : null}
          {action.phase === "error" && action.failure ? (
            <p role="alert" className="m-0 text-center text-xs text-nav-mid">
              {t(locale, action.failure.messageKey)}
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
      {tab === "phone" ? (
        <label className="flex cursor-pointer items-start gap-2 bg-registration-panel px-2 pb-2 text-2xs leading-snug text-nav-mid">
          <input
            type="checkbox"
            defaultChecked
            className="mt-0.5 size-3.5 shrink-0 accent-primary"
          />
          <span>{t(locale, "signup.normal.marketingConsent")}</span>
        </label>
      ) : null}
      <SbButton
        href="/"
        variant="primary"
        data-region="registration-bonus-ribbon"
        className="m-0 w-full rounded-none text-sm  tracking-wide uppercase"
      >
        {t(locale, "signup.normal.firstDepositBonus")}
      </SbButton>
    </section>
  );
}