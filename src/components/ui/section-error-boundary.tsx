"use client";

import { useRouter } from "next/navigation";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { SbButton } from "@/components/ui/sb-button";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type SectionErrorBoundaryProps = {
  locale: Locale;
  children: ReactNode;
  onRetry?: () => void;
};

type SectionErrorBoundaryState = {
  hasError: boolean;
};

class SectionErrorBoundaryInner extends Component<
  SectionErrorBoundaryProps & { onResetRouter: () => void },
  SectionErrorBoundaryState
> {
  state: SectionErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SectionErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[SectionErrorBoundary]", error, info);
    }
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
    if (this.props.onRetry) {
      this.props.onRetry();
    } else {
      this.props.onResetRouter();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <section
          role="alert"
          data-ui="section-error-fallback"
          className="flex flex-col items-center justify-center gap-2 rounded-lg border border-border-list bg-surface-main p-6 text-center"
        >
          <p className="m-0 text-sm font-medium text-text-primary">
            {t(this.props.locale, "common.error.loadFailed")}
          </p>
          <SbButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={this.handleRetry}
          >
            {t(this.props.locale, "common.normal.retry")}
          </SbButton>
        </section>
      );
    }

    return this.props.children;
  }
}

/** Isolates section-level render/stream failures with an accessible retry fallback. */
export function SectionErrorBoundary({
  locale,
  children,
  onRetry,
}: SectionErrorBoundaryProps) {
  const router = useRouter();
  return (
    <SectionErrorBoundaryInner
      locale={locale}
      onRetry={onRetry}
      onResetRouter={() => router.refresh()}
    >
      {children}
    </SectionErrorBoundaryInner>
  );
}
