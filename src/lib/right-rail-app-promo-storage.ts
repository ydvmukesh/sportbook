const DISMISS_KEY = "sportbook:right-rail-app-promo:dismissed";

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
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

export function persistMobileAppPromoDismissed(): void {
  try {
    window.localStorage.setItem(DISMISS_KEY, "1");
    notifyMobileAppPromoDismissedChanged();
  } catch {
    /* ignore quota / privacy mode */
  }
}