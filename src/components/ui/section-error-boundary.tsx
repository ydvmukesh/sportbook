"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { SectionStatus } from "@/components/ui/section-status";
import type { Locale } from "@/types/sportbook";

type SectionErrorBoundaryProps = {
  locale: Locale;
  children: ReactNode;
  onRetry?: () => void;
};

type SectionErrorBoundaryState = {
  hasError: boolean;
};

/** Isolates unexpected render errors to one section. Request failures stay in explicit state. */
export class SectionErrorBoundary extends Component<
  SectionErrorBoundaryProps,
  SectionErrorBoundaryState
> {
  state: SectionErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SectionErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <SectionStatus
        locale={this.props.locale}
        state={{
          phase: "error",
          data: null,
          failure: {
            kind: "unexpected",
            messageKey: "common.error.loadFailed",
          },
          stale: false,
        }}
        onRetry={() => {
          this.setState({ hasError: false });
          this.props.onRetry?.();
        }}
      />
    );
  }
}
