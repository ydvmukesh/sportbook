const DISMISS_KEY = "sportbook:right-rail-app-promo:dismissed";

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
  } catch {
    /* ignore quota / privacy mode */
  }
}