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
