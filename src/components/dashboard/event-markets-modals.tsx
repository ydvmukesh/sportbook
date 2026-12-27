"use client";

import { SbButton } from "@/components/ui/sb-button";
import { SbModal, SbModalBadge } from "@/components/ui/sb-modal";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type EventMarketsModalsProps = {
  locale: Locale;
  confirmBuilderClearOpen: boolean;
  onCancelBuilderClear: () => void;
  onConfirmBuilderClear: () => void;
  authErrorOpen: boolean;
  onCloseAuthError: () => void;
};

export function EventMarketsModals({
  locale,
  confirmBuilderClearOpen,
  onCancelBuilderClear,
  onConfirmBuilderClear,
  authErrorOpen,
  onCloseAuthError,
}: EventMarketsModalsProps) {
  return (
    <>
      <SbModal
        open={confirmBuilderClearOpen}
        onClose={onCancelBuilderClear}
        closeLabel={t(locale, "common.normal.cancel")}
        dataUi="bet-builder-clear-slip-dialog"
        ariaLabelledBy="bet-builder-clear-slip-body"
        widthClassName="w-80"
      >
        <SbModalBadge variant="question" />
        <p
          id="bet-builder-clear-slip-body"
          className="mt-2 mb-5 text-center text-md leading-[1.35] text-sidebar-menu-section-label"
        >
          {t(locale, "match.normal.betBuilderClearSlipConfirm")}
        </p>
        <div className="mt-auto flex w-full gap-2">
          <SbButton
            type="button"
            variant="primary"
            className="flex-1 uppercase"
            onClick={onConfirmBuilderClear}
          >
            {t(locale, "common.normal.ok")}
          </SbButton>
          <SbButton
            type="button"
            variant="subtle"
            className="flex-1 uppercase text-modal-cancel-text"
            onClick={onCancelBuilderClear}
          >
            {t(locale, "common.normal.cancel")}
          </SbButton>
        </div>
      </SbModal>

      <SbModal
        open={authErrorOpen}
        onClose={onCloseAuthError}
        closeLabel={t(locale, "common.normal.cancel")}
        dataUi="notification-auth-error-dialog"
        ariaLabelledBy="notification-auth-error-title"
        widthClassName="w-80"
      >
        <SbModalBadge variant="error" />
        <h2
          id="notification-auth-error-title"
          className="m-0 text-center text-clear-modal-title font-semibold text-red-500"
        >
          {t(locale, "common.error.title")}
        </h2>
        <p className="mt-2 mb-5 text-center text-md leading-[1.35] text-sidebar-menu-section-label">
          {t(locale, "common.error.loginRequired")}
        </p>
        <SbButton
          type="button"
          variant="subtle"
          className="w-full uppercase text-modal-cancel-text"
          onClick={onCloseAuthError}
        >
          {t(locale, "common.normal.ok")}
        </SbButton>
      </SbModal>
    </>
  );
}
