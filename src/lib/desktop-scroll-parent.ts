/** Primary vertical scroll owner @ lg (main scrollport or legacy shell/window). */
export function getVerticalScrollParent(): HTMLElement | Window {
  if (typeof window === "undefined") return window;
  const main = document.querySelector('[data-layout-column="main"]');
  if (main instanceof HTMLElement) {
    const oy = getComputedStyle(main).overflowY;
    if (
      (oy === "auto" || oy === "scroll") &&
      main.scrollHeight > main.clientHeight + 1
    ) {
      return main;
    }
  }
  const shell = document.querySelector('[data-layout="sportbook-shell"]');
  if (shell instanceof HTMLElement) {
    const oy = getComputedStyle(shell).overflowY;
    if (
      (oy === "auto" || oy === "scroll") &&
      shell.scrollHeight > shell.clientHeight + 1
    ) {
      return shell;
    }
  }
  return window;
}

export function addVerticalScrollListener(
  listener: () => void,
  options?: boolean | AddEventListenerOptions,
) {
  const target = getVerticalScrollParent();
  target.addEventListener("scroll", listener, options);
  return () => target.removeEventListener("scroll", listener, options as boolean);
}