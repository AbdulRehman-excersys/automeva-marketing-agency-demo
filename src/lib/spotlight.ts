/** Brings a `data-tour` control into view and rings it, waiting for its screen to render. */
const CLASS = "tour-spot";
const HOLD_MS = 4000;
const WAIT_MS = 5000;

let waiting: number | undefined;
let clearing: number | undefined;

function find(key: string): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>(`[data-tour="${key}"]`)].find(
    (element) => element.getClientRects().length > 0,
  );
}

function clear() {
  window.clearTimeout(clearing);
  document.querySelectorAll(`.${CLASS}`).forEach((element) => element.classList.remove(CLASS));
}

export function spotlight(key: string) {
  window.clearInterval(waiting);
  clear();
  const started = Date.now();
  const attempt = () => {
    const element = find(key);
    if (!element) {
      if (Date.now() - started > WAIT_MS) window.clearInterval(waiting);
      return;
    }
    window.clearInterval(waiting);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    element.focus({ preventScroll: true });
    element.classList.add(CLASS);
    clearing = window.setTimeout(clear, HOLD_MS);
  };
  // The first try waits a tick so a navigation that was just requested can replace the screen.
  waiting = window.setInterval(attempt, 150);
}
