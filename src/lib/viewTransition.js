import { flushSync } from "react-dom";

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function canUseViewTransition() {
  // View transitions snapshot the previous page. On this site those snapshots
  // overlapped the next page, left footer fragments on screen, and blanked
  // the page during rapid clicks. Instant swaps are the reliable path.
  return false;
}

export function withViewTransition(update) {
  if (!canUseViewTransition()) {
    update();
    return Promise.resolve();
  }

  const transition = document.startViewTransition(() => {
    flushSync(update);
  });
  return transition.finished.catch(() => {});
}

export function startRouteTransition() {
  if (!canUseViewTransition()) return null;

  let settled = false;
  let resolveUpdate;
  const update = new Promise((resolve) => {
    resolveUpdate = resolve;
  });

  const transition = document.startViewTransition(() => update);
  const finish = () => {
    if (settled) return;
    settled = true;
    resolveUpdate();
  };

  const timeout = window.setTimeout(finish, 1200);
  transition.finished.finally(() => window.clearTimeout(timeout));

  return { finish, finished: transition.finished.catch(() => {}) };
}
