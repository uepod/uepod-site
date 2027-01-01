export function getPageScroller() {
  if (typeof document === "undefined") return null;
  return document.querySelector(".site-scroll");
}

export function getPageScroll() {
  const el = getPageScroller();
  if (el) return el.scrollTop;
  return typeof window === "undefined" ? 0 : window.scrollY;
}

export function setPageScroll(y) {
  const top = Math.max(0, Number(y) || 0);
  const el = getPageScroller();
  if (el) {
    const previous = el.style.scrollBehavior;
    el.style.scrollBehavior = "auto";
    el.scrollTop = top;
    el.style.scrollBehavior = previous;
    return;
  }
  if (typeof window !== "undefined") window.scrollTo(0, top);
}

export function maxPageScroll() {
  const el = getPageScroller();
  if (el) return Math.max(0, el.scrollHeight - el.clientHeight);
  if (typeof window === "undefined") return 0;
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

// A saved offset is only safe to apply once the destination page is tall
// enough to hold it. Applying it earlier clamps to the shorter layout that
// is still on screen, and the clamped offset then sticks after the real
// page grows.
export function scrollRestoreReady(maxScroll, target) {
  const top = Math.max(0, Number(target) || 0);
  if (top === 0) return true;
  return top <= Math.max(0, Number(maxScroll) || 0) + 1;
}

export function restorePageScroll(y, onDone) {
  const target = Math.max(0, Number(y) || 0);
  let frames = 0;
  const started = typeof performance !== "undefined" ? performance.now() : 0;

  const tick = () => {
    const max = maxPageScroll();
    const timedOut = frames >= 16 || performance.now() - started > 480;
    if (scrollRestoreReady(max, target) || timedOut) {
      setPageScroll(Math.min(target, maxPageScroll()));
      if (onDone) onDone();
      return;
    }
    frames += 1;
    requestAnimationFrame(tick);
  };

  tick();
}
