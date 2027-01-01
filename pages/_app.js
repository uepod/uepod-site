import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import { fontVariables } from "../src/fonts";
import SiteChrome from "../src/components/SiteChrome";
import { getPageScroll, setPageScroll } from "../src/lib/pageScroll";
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

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [noTrack, setNoTrack] = useState(true);
  const [notice, setNotice] = useState("");
  const scrollPositions = useRef(new Map());
  const popping = useRef(false);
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

    const onPopState = () => {
      popping.current = true;
    };

    const onStart = (url) => {
      const currentPath = routerRef.current.asPath;
      scrollPositions.current.set(pathKey(currentPath), getPageScroll());
      if (transitionRef.current) {
        transitionRef.current.finish();
        transitionRef.current = null;
      }
      if (pathKey(url) === pathKey(currentPath)) return;
      transitionRef.current = startRouteTransition();
    };

    const onDone = (url) => {
      const nextKey = pathKey(url || routerRef.current.asPath);
      const restore = popping.current;
      popping.current = false;

      const applyScroll = () => {
        if (restore && scrollPositions.current.has(nextKey)) {
          setPageScroll(scrollPositions.current.get(nextKey));
        } else {
          setPageScroll(0);
        }
      };

      try {
        applyScroll();
      } finally {
        // Resolve the view-transition callback immediately. Waiting for
        // requestAnimationFrame can stall until the transition times out.
        if (transitionRef.current) {
          transitionRef.current.finish();
          transitionRef.current = null;
        }
      }

      requestAnimationFrame(() => {
        applyScroll();
      });
    };

    const onError = () => {
      popping.current = false;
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
    };
  }, [router.events]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        scrollPositions.current.set(pathKey(router.asPath), getPageScroll());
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
