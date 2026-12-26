"use client";

import { useId, type RefObject } from "react";
import { SbButton } from "@/components/ui/sb-button";
import { SbModal } from "@/components/ui/sb-modal";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type ClearBetSlipDialogProps = {
  locale: Locale;
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  /** Restores keyboard focus when the dialog closes (Cancel, Confirm, Escape). */
  returnFocusRef?: RefObject<HTMLElement | null>;
};

/** P8.33 — confirm before clearing every slip selection. */
export function ClearBetSlipDialog({
  locale,
  open,
  onCancel,
  onConfirm,
  returnFocusRef,
}: ClearBetSlipDialogProps) {
  const titleId = useId();
  const bodyId = useId();

  return (
    <SbModal
      open={open}
      onClose={onCancel}
      closeLabel={t(locale, "betSlip.normal.clearConfirmClose")}
      dataUi="clear-bet-slip-dialog"
      ariaLabelledBy={titleId}
      ariaDescribedBy={bodyId}
      initialFocusSelector='[data-ui="clear-bet-slip-confirm"]'
      returnFocusRef={returnFocusRef}
    >
      <span
        aria-hidden
        className="mb-3 flex size-16 items-center justify-center rounded-full bg-modal-question text-lg font-semibold text-text-on-nav"
      >
        ?
      </span>
      <h2
        id={titleId}
        className="m-0 text-center text-clear-modal-title font-semibold text-modal-title"
      >
        {t(locale, "betSlip.normal.clearConfirmTitle")}
      </h2>
      <p
        id={bodyId}
        className="mt-2 mb-5 text-center text-md leading-[1.35] text-modal-body"
      >
        {t(locale, "betSlip.normal.clearConfirmBody")}
      </p>
      <div className="mt-auto flex w-full gap-2">
        <SbButton
          type="button"
          variant="primary"
          className="flex-1 uppercase"
          data-ui="clear-bet-slip-confirm"
          onClick={onConfirm}
        >
          {t(locale, "betSlip.normal.clearConfirmAction")}
        </SbButton>
        <SbButton
          type="button"
          variant="subtle"
          className="flex-1 uppercase text-modal-cancel-text"
          onClick={onCancel}
        >
          {t(locale, "common.normal.cancel")}
        </SbButton>
      </div>
    </SbModal>
  );
}
