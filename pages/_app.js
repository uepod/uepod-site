import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import { fontVariables } from "../src/fonts";
import SiteChrome from "../src/components/SiteChrome";
import { getPageScroll, restorePageScroll } from "../src/lib/pageScroll";
import { startRouteTransition } from "../src/lib/viewTransition";
import "../src/styles/globals.css";

const GA_ID = "G-JZWSC4TBS0";

function trackingOff() {
  try {
    return window.localStorage.getItem("ue_notrack") === "1";
  } catch (err) {
    return false;
  }
}

function allowAnalyticsEvent(event) {
  if (trackingOff()) return null;
  return event;
}

function sendPageView() {
  if (trackingOff() || typeof window.gtag !== "function") return;
  window.gtag("event", "page_view", {
    page_path:
      window.location.pathname + window.location.search + window.location.hash,
    page_location: window.location.href,
  });
}

function pathKey(url) {
  try {
    const parsed = new URL(url, "https://uepod.com");
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch (err) {
    return url;
  }
}

function locationKey() {
  return pathKey(window.location.pathname + window.location.search + window.location.hash);
}

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [noTrack, setNoTrack] = useState(true);
  const [notice, setNotice] = useState("");
  const scrollPositions = useRef(new Map());
  const popping = useRef(false);
  const holdScrollSave = useRef(false);
  const restoreGen = useRef(0);
  const visibleKey = useRef("");
  const pendingKey = useRef("");
  const pendingScroll = useRef(null);
  const transitionRef = useRef(null);
  const routerRef = useRef(router);
  const bare = router.pathname === "/rho";
  routerRef.current = router;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const flag = params.get("notrack");
    if (flag === "1") {
      localStorage.setItem("ue_notrack", "1");
      setNotice("Tracking is off on this device.");
    } else if (flag === "0") {
      localStorage.removeItem("ue_notrack");
      setNotice("Tracking is on for this device.");
    }
    setNoTrack(localStorage.getItem("ue_notrack") === "1");
    setReady(true);
  }, [router.asPath]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 2400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!ready || noTrack) return undefined;
    const originalPush = history.pushState;
    history.pushState = function pushState(...args) {
      const result = originalPush.apply(this, args);
      sendPageView();
      return result;
    };
    window.addEventListener("popstate", sendPageView);
    return () => {
      history.pushState = originalPush;
      window.removeEventListener("popstate", sendPageView);
    };
  }, [ready, noTrack]);

  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    visibleKey.current = locationKey();

    let popFallback = 0;
    const onPopState = () => {
      popping.current = true;
      holdScrollSave.current = true;
      const dest = locationKey();
      window.clearTimeout(popFallback);
      // Rapid Back/Forward can cancel the Next route change after the URL
      // has already moved. The homepage still swaps sections from popstate,
      // but routeChangeComplete never runs, so the previous page's scroll
      // offset would otherwise stick. Ignore the timer if another history
      // move has already changed the address again.
      popFallback = window.setTimeout(() => {
        if (!holdScrollSave.current || !popping.current) return;
        if (locationKey() !== dest) return;
        const target = scrollPositions.current.has(dest)
          ? scrollPositions.current.get(dest)
          : 0;
        popping.current = false;
        pendingKey.current = "";
        visibleKey.current = dest;
        pendingScroll.current = target;
        const gen = restoreGen.current;
        restorePageScroll(target, () => {
          if (gen !== restoreGen.current) return;
          pendingScroll.current = null;
          holdScrollSave.current = false;
          if (transitionRef.current) {
            transitionRef.current.finish();
            transitionRef.current = null;
          }
        });
      }, 160);
    };

    const syncVisibleKey = () => {
      if (holdScrollSave.current || pendingKey.current) return;
      visibleKey.current = locationKey();
    };
    window.addEventListener("hashchange", syncVisibleKey);

    const onStart = (url) => {
      const nextKey = pathKey(url);
      // A second click on the route we are already opening must not cancel
      // the restore that puts the shared scroller back at the top.
      if (nextKey === pendingKey.current) return;
      // Hash changes on the homepage do not always emit a route event, so
      // the page being left is whatever the address bar showed before this
      // navigation. location may already be the destination by this event.
      const here = locationKey();
      const leaving = here === nextKey ? visibleKey.current || here : here;
      if (nextKey === leaving) return;
      visibleKey.current = leaving;
      // If Back/Forward interrupts a restore, keep the offset we were about
      // to apply. The scroller may still be sitting at the previous page's
      // clamped position, and saving that would replace the real history.
      const leavingScroll =
        pendingScroll.current == null ? getPageScroll() : pendingScroll.current;
      scrollPositions.current.set(leaving, leavingScroll);
      pendingKey.current = nextKey;
      holdScrollSave.current = true;
      restoreGen.current += 1;
      if (transitionRef.current) {
        transitionRef.current.finish();
        transitionRef.current = null;
      }
      transitionRef.current = startRouteTransition();
    };

    const onDone = (url) => {
      window.clearTimeout(popFallback);
      const nextKey = locationKey() || pathKey(url || "");
      visibleKey.current = nextKey;
      pendingKey.current = "";
      const restore = popping.current;
      popping.current = false;
      const target =
        restore && scrollPositions.current.has(nextKey)
          ? scrollPositions.current.get(nextKey)
          : 0;
      const gen = restoreGen.current;
      pendingScroll.current = target;

      // The shared scroller keeps its offset across pages. Home also paints
      // the short default section for a frame before a hash section such as
      // #episodes. Restoring immediately clamps to that shorter page, and the
      // clamped offset stays put after the real page grows — which is what
      // made a previous page's bottom show up after Back, Forward, Back.
      restorePageScroll(target, () => {
        if (gen !== restoreGen.current) return;
        pendingScroll.current = null;
        holdScrollSave.current = false;
        if (transitionRef.current) {
          transitionRef.current.finish();
          transitionRef.current = null;
        }
      });
    };

    const onError = (err) => {
      // A second click cancels the first route change. That cancellation is
      // not a failed navigation, and clearing the restore here leaves the
      // previous page's scroll offset on the next page.
      if (err && err.cancelled) return;
      popping.current = false;
      pendingKey.current = "";
      pendingScroll.current = null;
      holdScrollSave.current = false;
      restoreGen.current += 1;
      if (transitionRef.current) {
        transitionRef.current.finish();
        transitionRef.current = null;
      }
    };

    window.addEventListener("popstate", onPopState);
    router.events.on("routeChangeStart", onStart);
    router.events.on("routeChangeComplete", onDone);
    router.events.on("routeChangeError", onError);
    return () => {
      window.removeEventListener("popstate", onPopState);
      router.events.off("routeChangeStart", onStart);
      router.events.off("routeChangeComplete", onDone);
      router.events.off("routeChangeError", onError);
      window.removeEventListener("hashchange", syncVisibleKey);
      window.clearTimeout(popFallback);
    };
  }, [router.events]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (holdScrollSave.current) return;
        scrollPositions.current.set(locationKey(), getPageScroll());
      });
    };
    const scroller = document.querySelector(".site-scroll");
    window.addEventListener("scroll", onScroll, { passive: true });
    if (scroller) scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (scroller) scroller.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [router.asPath, bare]);

  const page = <Component {...pageProps} />;

  return (
    <div className={`font-scope ${fontVariables}`}>
      {bare ? page : <SiteChrome>{page}</SiteChrome>}
      <Analytics beforeSend={allowAnalyticsEvent} />
      {ready && !noTrack ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
          </Script>
        </>
      ) : null}
      {notice ? (
        <p className="track-notice" role="status">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
