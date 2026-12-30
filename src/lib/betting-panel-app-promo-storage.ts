import { safeGetItem, safeSetItem } from "@/lib/safe-storage";

const DISMISS_KEY = "sportbook:betting-panel-app-promo:dismissed";

const dismissListeners = new Set<() => void>();

export function subscribeMobileAppPromoDismissed(listener: () => void): () => void {
  dismissListeners.add(listener);
  return () => {
    dismissListeners.delete(listener);
  };
}

export function notifyMobileAppPromoDismissedChanged(): void {
  dismissListeners.forEach((listener) => listener());
}

/** NEXT-002 — null = unresolved (SSR / pre-sync); true/false = storage read complete. */
export type PromoDismissSnapshot = boolean | null;

export function getServerPromoDismissSnapshot(): PromoDismissSnapshot {
  return null;
}

export function getClientPromoDismissSnapshot(): PromoDismissSnapshot {
  if (typeof window === "undefined") return null;
  return readMobileAppPromoDismissed();
}

export function readMobileAppPromoDismissed(): boolean {
  return safeGetItem(DISMISS_KEY) === "1";
}

export function persistMobileAppPromoDismissed(): void {
  safeSetItem(DISMISS_KEY, "1");
  notifyMobileAppPromoDismissedChanged();
}