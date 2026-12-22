import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

type AppStatusScreenProps = {
  title: string;
  description: string;
  actions: ReactNode;
  "data-ui": string;
};

/** Centered status screen for app-level error / not-found (no shell). */
export function AppStatusScreen({
  title,
  description,
  actions,
  "data-ui": dataUi,
}: AppStatusScreenProps) {
  return (
    <main
      data-ui={dataUi}
      className="flex min-h-[min(100vh,100dvh)] flex-1 items-center justify-center bg-page px-4 py-10 text-text-primary"
    >
      <div className="w-full max-w-md rounded-lg border border-border-list bg-surface-main p-6 shadow-[var(--shadow-surface-hairline)]">
        <h1 className="m-0 text-lg font-semibold text-text-primary">{title}</h1>
        <p className="mt-2 mb-0 text-md text-text-muted">{description}</p>
        <div className={cn("mt-6 flex flex-wrap gap-2")}>{actions}</div>
      </div>
    </main>
  );
}