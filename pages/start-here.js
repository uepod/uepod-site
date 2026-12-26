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
const DRAWER_MS = 400;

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

function StartHereDrawer({ open, contentKey, labelledBy, children }) {
  const drawerRef = useRef(null);
  const innerRef = useRef(null);
  const primedRef = useRef(false);
  const prevOpenRef = useRef(open);
  const prevKeyRef = useRef(contentKey);
  const lastHeightRef = useRef(0);
  const [height, setHeight] = useState(open ? "auto" : 0);
  const [easing, setEasing] = useState(false);
  const [revealed, setRevealed] = useState(open);

  useLayoutEffect(() => {
    const drawer = drawerRef.current;
    const inner = innerRef.current;
    if (!drawer || !inner) return undefined;

    if (!primedRef.current) {
      primedRef.current = true;
      prevOpenRef.current = open;
      prevKeyRef.current = contentKey;
      setHeight(open ? "auto" : 0);
      setRevealed(open);
      lastHeightRef.current = drawer.getBoundingClientRect().height;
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

    const reduce = prefersReducedMotion();
    const target = open ? inner.scrollHeight : 0;

    if (reduce) {
      setEasing(false);
      setHeight(open ? "auto" : 0);
      setRevealed(open);
      return undefined;
    }

    if (!open) setRevealed(false);
    if (open && !switching) setRevealed(false);

    const settledOpen = drawer.style.height === "auto" || height === "auto";
    const fromHeight = !open
      ? inner.scrollHeight
      : switching
        ? settledOpen && lastHeightRef.current
          ? lastHeightRef.current
          : drawer.getBoundingClientRect().height
        : 0;

    drawer.style.transition = "none";
    drawer.style.height = `${fromHeight}px`;
    drawer.offsetHeight;
    setEasing(false);
    setHeight(fromHeight);

    let frame2 = 0;
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => {
        drawer.style.transition = "";
        setEasing(true);
        setHeight(target);
        if (open) setRevealed(true);
      });
    });

    let settleFrame = 0;
    const settle = window.setTimeout(() => {
      if (open) {
        const latest = inner.scrollHeight;
        lastHeightRef.current = latest;
        setHeight(latest);
        settleFrame = window.requestAnimationFrame(() => {
          const again = inner.scrollHeight;
          lastHeightRef.current = again;
          setHeight(again);
          if (again === latest) setHeight("auto");
        });
      } else {
        lastHeightRef.current = 0;
      }
    }, DRAWER_MS + 40);

    return () => {
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(frame2);
      cancelAnimationFrame(settleFrame);
      window.clearTimeout(settle);
    };
  }, [open, contentKey]);

  useEffect(() => {
    const inner = innerRef.current;
    if (!inner || !open || typeof ResizeObserver === "undefined") {
      return undefined;
    }
    const observer = new ResizeObserver(() => {
      const latest = inner.scrollHeight;
      if (height === "auto") {
        lastHeightRef.current = latest;
        return;
      }
      if (revealed && !easing && latest !== height) {
        lastHeightRef.current = latest;
        setHeight(latest);
      }
    });
    observer.observe(inner);
    return () => observer.disconnect();
  }, [height, open, revealed, easing]);

  return (
    <div
      ref={drawerRef}
      id="start-here-drawer"
      className={`start-here-drawer${open ? " is-open" : ""}${
        revealed ? " is-revealed" : ""
      }${easing ? " is-easing" : ""}`}
      role="tabpanel"
      aria-hidden={!open}
      aria-labelledby={labelledBy || undefined}
      style={{ height: typeof height === "number" ? `${height}px` : height }}
    >
      <div ref={innerRef} className="start-here-drawer-inner">
        {children}
      </div>
    </div>
  );
}

function StartHereTree({ subtitle, episodes, fromPath }) {
  return (
    <div className="start-here-tree">
      {subtitle ? (
        <p className="start-here-drawer-subtitle">{subtitle}</p>
      ) : null}
      <div className="start-here-tree-list">
        {episodes.map((episode, index) => (
          <div
            key={`${fromPath}-${episode.slug}`}
            className={`start-here-tree-row${
              index === episodes.length - 1 ? " is-last" : ""
            }`}
          >
            <span className="start-here-tree-branch" aria-hidden="true" />
            <EpisodeRow
              ep={episode}
              index={index}
              hook={episode.hook}
              fromPath={fromPath}
              fromName={FROM_NAME}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function StartHerePage({ topics, allEpisodes, initialTopic }) {
  const tabsRef = useRef(null);
  const [topic, setTopic] = useState(initialTopic);
  const [renderedTopic, setRenderedTopic] = useState(initialTopic);
  const [stemX, setStemX] = useState(16);
  const drawerOpen = Boolean(topic);
  const displayTopic = topic || renderedTopic;
  const stemEnabled =
    Boolean(displayTopic) && displayTopic !== SHOW_ALL_TOPIC;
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
      prefersReducedMotion() ? 0 : DRAWER_MS + 80
    );
    return () => window.clearTimeout(timer);
  }, [topic]);

  useLayoutEffect(() => {
    const measure = () => {
      const tabs = tabsRef.current;
      if (!tabs || !displayTopic || displayTopic === SHOW_ALL_TOPIC) {
        setStemX(16);
        return;
      }
      const tab = document.getElementById(`start-here-tab-${displayTopic}`);
      if (!tab) return;
      const tabsRect = tabs.getBoundingClientRect();
      const tabRect = tab.getBoundingClientRect();
      setStemX(tabRect.left + tabRect.width / 2 - tabsRect.left);
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [displayTopic, drawerOpen]);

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
            ref={tabsRef}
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

          <div
            className={`start-here-stem-rail${
              drawerOpen && stemEnabled ? " is-open" : ""
            }`}
            style={{ "--stem-x": `${stemX}px` }}
            aria-hidden="true"
          >
            <span className="start-here-tree-stem" />
            <span className="start-here-tree-bridge" />
          </div>

          <StartHereDrawer
            open={drawerOpen}
            contentKey={displayTopic || "closed"}
            labelledBy={labelledBy}
          >
            <StartHereTree
              subtitle={activeTopic ? activeTopic.subtitle : ""}
              episodes={drawerEpisodes}
              fromPath={fromPath}
            />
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
