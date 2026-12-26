import { useEffect, useLayoutEffect, useRef, useState } from "react";
import SiteChrome from "../src/components/SiteChrome";
import EpisodeRow from "../src/components/EpisodeRow";
import EditorialHead from "../src/components/EditorialHead";
import { fetchEpisodes } from "../src/lib/fetchEpisodes";
import { guestLogo } from "../src/lib/guestLogos";
import { warnMissingEpisodeAssets } from "../src/lib/episodeAssets";
import { START_HERE_INTRO, resolveStartHere } from "../src/lib/editorial";
import {
  START_HERE_PATH,
  SHOW_ALL_TOPIC,
  SHOW_ALL_LABEL,
  HIDE_ALL_LABEL,
  FROM_NAME,
  normalizeTopic,
  topicHref,
  topicFromPath,
  episodeCountLabel,
  resolveTopics,
} from "../src/lib/startHereTopics";

const TITLE = "Start Here | Unit Economics";
const DRAWER_MS = 440;
const DRAWER_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

function shouldClientNavigate(event) {
  return !(
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function topicFromLocation() {
  if (typeof window === "undefined") return "";
  return normalizeTopic(new URLSearchParams(window.location.search).get("topic"));
}

function readTranslateY(transform) {
  if (!transform || transform === "none") return 0;
  const match = transform.match(/matrix.*\((.+)\)/);
  if (!match) return 0;
  const parts = match[1].split(",").map((part) => Number(part.trim()));
  return parts.length === 6 ? parts[5] : parts[13] || 0;
}

function StartHereDrawer({ open, contentKey, labelledBy, children }) {
  const drawerRef = useRef(null);
  const innerRef = useRef(null);
  const primedRef = useRef(false);
  const prevOpenRef = useRef(open);
  const prevKeyRef = useRef(contentKey);
  const animsRef = useRef([]);
  const lastHeightRef = useRef(0);

  useLayoutEffect(() => {
    const drawer = drawerRef.current;
    const inner = innerRef.current;
    if (!drawer || !inner) return undefined;

    const commit = (nextOpen) => {
      drawer.style.height = nextOpen ? "auto" : "0px";
      inner.style.opacity = nextOpen ? "1" : "0";
      inner.style.transform = nextOpen ? "translateY(0px)" : "translateY(-28px)";
      drawer.style.willChange = "";
      inner.style.willChange = "";
      lastHeightRef.current = nextOpen
        ? drawer.getBoundingClientRect().height
        : 0;
    };

    if (!primedRef.current) {
      primedRef.current = true;
      prevOpenRef.current = open;
      prevKeyRef.current = contentKey;
      commit(open);
      return undefined;
    }

    const openingOrClosing = prevOpenRef.current !== open;
    const switching =
      prevOpenRef.current &&
      open &&
      prevKeyRef.current &&
      prevKeyRef.current !== contentKey;

    prevOpenRef.current = open;
    prevKeyRef.current = contentKey;

    if (!openingOrClosing && !switching) {
      return undefined;
    }

    const measuredHeight = drawer.getBoundingClientRect().height;
    const fromHeight =
      switching && lastHeightRef.current
        ? lastHeightRef.current
        : measuredHeight;
    const fromOpacity = Number(getComputedStyle(inner).opacity);
    const fromY = readTranslateY(getComputedStyle(inner).transform);

    animsRef.current.forEach((animation) => animation.cancel());
    animsRef.current = [];

    if (prefersReducedMotion()) {
      commit(open);
      return undefined;
    }

    const closing = !open && !switching;
    const settledClose =
      closing &&
      (drawer.style.height === "auto" ||
        Math.abs(fromHeight - inner.scrollHeight) < 2);
    const targetHeight = open ? inner.scrollHeight : 0;
    const startHeight = settledClose
      ? Math.max(fromHeight, inner.scrollHeight)
      : fromHeight;

    drawer.style.height = `${startHeight}px`;
    inner.style.opacity = closing ? "1" : String(fromOpacity);
    inner.style.transform = closing ? "translateY(0px)" : `translateY(${fromY}px)`;
    drawer.style.willChange = "height";
    inner.style.willChange = "transform, opacity";

    const reverseClose = settledClose;
    const heightAnim = drawer.animate(
      reverseClose
        ? [{ height: "0px" }, { height: `${startHeight}px` }]
        : [{ height: `${startHeight}px` }, { height: `${targetHeight}px` }],
      {
        duration: DRAWER_MS,
        easing: DRAWER_EASE,
        direction: reverseClose ? "reverse" : "normal",
        fill: "forwards",
      }
    );

    const motionAnim = inner.animate(
      reverseClose
        ? [
            { transform: "translateY(-28px)" },
            { transform: "translateY(0px)" },
          ]
        : [
            {
              transform: switching ? "translateY(0px)" : `translateY(${fromY}px)`,
            },
            {
              transform: open ? "translateY(0px)" : "translateY(-28px)",
            },
          ],
      {
        duration: DRAWER_MS,
        easing: DRAWER_EASE,
        direction: reverseClose ? "reverse" : "normal",
        fill: "forwards",
      }
    );

    const fadeAnim = inner.animate(
      reverseClose
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: switching ? 1 : fromOpacity },
            { opacity: open ? 1 : 0 },
          ],
      {
        duration: DRAWER_MS,
        easing: "cubic-bezier(0.4, 0, 0.2, 1)",
        direction: reverseClose ? "reverse" : "normal",
        fill: "forwards",
      }
    );

    animsRef.current = [heightAnim, motionAnim, fadeAnim];

    const finish = () => {
      if (
        heightAnim.playState === "idle" &&
        motionAnim.playState === "idle" &&
        fadeAnim.playState === "idle"
      ) {
        return;
      }
      commit(open);
      heightAnim.cancel();
      motionAnim.cancel();
      fadeAnim.cancel();
      animsRef.current = [];
    };

    heightAnim.addEventListener("finish", finish);

    return () => {
      heightAnim.removeEventListener("finish", finish);
    };
  }, [open, contentKey]);

  useEffect(() => {
    return () => {
      animsRef.current.forEach((animation) => animation.cancel());
    };
  }, []);

  return (
    <div
      ref={drawerRef}
      id="start-here-drawer"
      className={`start-here-drawer${open ? " is-open" : ""}`}
      role="tabpanel"
      aria-hidden={!open}
      aria-labelledby={labelledBy || undefined}
    >
      <div ref={innerRef} className="start-here-drawer-inner">
        {children}
      </div>
    </div>
  );
}

export default function StartHerePage({ topics, allEpisodes, initialTopic }) {
  const [topic, setTopic] = useState(initialTopic);
  const [renderedTopic, setRenderedTopic] = useState(initialTopic);
  const drawerOpen = Boolean(topic);
  const displayTopic = topic || renderedTopic;
  const activeTopic = topics.find((item) => item.id === displayTopic) || null;
  const showingAll = topic === SHOW_ALL_TOPIC;
  const displayAll = displayTopic === SHOW_ALL_TOPIC;
  const drawerEpisodes = displayAll
    ? allEpisodes
    : activeTopic
      ? activeTopic.episodes
      : [];
  const fromPath = topicFromPath(displayTopic);
  const labelledBy = showingAll
    ? "start-here-show-all"
    : topic
      ? `start-here-tab-${topic}`
      : undefined;

  useEffect(() => {
    const syncFromHistory = () => setTopic(topicFromLocation());
    window.addEventListener("popstate", syncFromHistory);
    return () => window.removeEventListener("popstate", syncFromHistory);
  }, []);

  useEffect(() => {
    if (topic) {
      setRenderedTopic(topic);
      return undefined;
    }

    const timer = window.setTimeout(
      () => setRenderedTopic(""),
      prefersReducedMotion() ? 0 : DRAWER_MS + 60
    );
    return () => window.clearTimeout(timer);
  }, [topic]);

  const goToTopic = (nextTopic) => {
    const normalized = normalizeTopic(nextTopic);
    setTopic(normalized);
    window.history.replaceState(
      window.history.state,
      "",
      topicHref(normalized)
    );
  };

  return (
    <>
      <EditorialHead
        title={TITLE}
        description={START_HERE_INTRO}
        path={START_HERE_PATH}
      />
      <SiteChrome>
        <article className="content-section editorial-page start-here-page">
          <div className="start-here-heading">
            <h1>Start Here</h1>
            <a
              id="start-here-show-all"
              className={`start-here-show-all${showingAll ? " is-active" : ""}`}
              href={topicHref(SHOW_ALL_TOPIC)}
              aria-expanded={showingAll}
              aria-controls="start-here-drawer"
              onClick={(event) => {
                if (!shouldClientNavigate(event)) return;
                event.preventDefault();
                goToTopic(showingAll ? "" : SHOW_ALL_TOPIC);
              }}
            >
              <span>{showingAll ? HIDE_ALL_LABEL : SHOW_ALL_LABEL}</span>
              <span className="start-here-show-all-icon" aria-hidden="true">
                {showingAll ? "−" : "+"}
              </span>
            </a>
          </div>
          <p className="editorial-intro">{START_HERE_INTRO}</p>

          <div
            className="start-here-tabs"
            role="tablist"
            aria-label="Start Here topics"
          >
            {topics.map((item) => {
              const selected = topic === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`start-here-tab-${item.id}`}
                  className={`start-here-tab${selected ? " is-active" : ""}`}
                  aria-selected={selected}
                  aria-controls="start-here-drawer"
                  onClick={() => goToTopic(selected ? "" : item.id)}
                >
                  <span className="start-here-tab-title">{item.title}</span>
                  <span className="start-here-tab-meta">
                    <span className="start-here-tab-count">
                      {episodeCountLabel(item.episodes.length)}
                    </span>
                    <span className="start-here-tab-icon" aria-hidden="true">
                      {selected ? "−" : "+"}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <StartHereDrawer
            open={drawerOpen}
            contentKey={displayTopic || "closed"}
            labelledBy={labelledBy}
          >
            {activeTopic ? (
              <p className="start-here-drawer-subtitle">{activeTopic.subtitle}</p>
            ) : null}
            {drawerEpisodes.map((episode, index) => (
              <EpisodeRow
                key={`${displayTopic}-${episode.slug}`}
                ep={episode}
                index={index}
                hook={episode.hook}
                fromPath={fromPath}
                fromName={FROM_NAME}
              />
            ))}
          </StartHereDrawer>
        </article>
      </SiteChrome>
    </>
  );
}

export async function getServerSideProps({ query }) {
  const episodes = await fetchEpisodes().catch((err) => {
    if (err.sheetUnavailable) throw err;
    console.error("Start Here episode fetch failed:", err.message);
    return [];
  });

  warnMissingEpisodeAssets(episodes, (slug) => Boolean(guestLogo(slug)));

  return {
    props: {
      topics: JSON.parse(JSON.stringify(resolveTopics(episodes))),
      allEpisodes: JSON.parse(JSON.stringify(resolveStartHere(episodes))),
      initialTopic: normalizeTopic(query.topic),
    },
  };
}
