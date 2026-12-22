/**
 * Safe localStorage wrapper for cross-origin / sandboxed iframe environments
 * where direct `window.localStorage` access can throw `SecurityError` or `QuotaExceededError`.
 */
export function safeGetItem(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetItem(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* ignore SecurityError / QuotaExceededError in restricted iframes */
  }
}

export function safeRemoveItem(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore SecurityError in restricted iframes */
  }
}
