/**
 * Returns the minimum safe viewport `top` coordinate below `SiteChrome`
 * so portaled dropdowns and calendars never overlap the site header.
 */
export function getViewportSafeTop(pad = 8): number {
  if (typeof document === "undefined") return pad;
  const chrome = document.querySelector('[data-layout="site-chrome"]');
  const chromeBottom = chrome ? chrome.getBoundingClientRect().bottom : 0;
  return Math.max(pad, Math.round(chromeBottom) + 4);
}
