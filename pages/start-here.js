import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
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
const DRAWER_MS = 360;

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

function StartHereDrawer({ open, contentKey, labelledBy, children }) {
  const drawerRef = useRef(null);
  const innerRef = useRef(null);
  const lastHeightRef = useRef(0);
  const primedRef = useRef(false);
  const prevOpenRef = useRef(open);
  const prevKeyRef = useRef(contentKey);
  const [height, setHeight] = useState(open ? "auto" : 0);
  const [easing, setEasing] = useState(true);

  useLayoutEffect(() => {
    const drawer = drawerRef.current;
    const inner = innerRef.current;
    if (!drawer || !inner) return undefined;

    if (!primedRef.current) {
      primedRef.current = true;
      lastHeightRef.current = drawer.getBoundingClientRect().height;
      prevOpenRef.current = open;
      prevKeyRef.current = contentKey;
      return undefined;
    }

    const nextHeight = open ? inner.scrollHeight : 0;
    const visualHeight = drawer.getBoundingClientRect().height;
    const openingOrClosing = prevOpenRef.current !== open;
    const switching =
      prevOpenRef.current &&
      open &&
      prevKeyRef.current &&
      prevKeyRef.current !== contentKey;
    const settledOpen = drawer.style.height === "auto";
    const fromHeight =
      switching && settledOpen && lastHeightRef.current
        ? lastHeightRef.current
        : visualHeight;

    prevOpenRef.current = open;
    prevKeyRef.current = contentKey;

    if (!openingOrClosing && !switching) {
      return undefined;
    }

    if (prefersReducedMotion()) {
      setEasing(false);
      setHeight(open ? "auto" : 0);
      lastHeightRef.current = nextHeight;
      return undefined;
    }

    drawer.style.transition = "none";
    drawer.style.height = `${fromHeight}px`;
    drawer.offsetHeight;
    drawer.style.transition = "";

    setEasing(false);
    setHeight(fromHeight);

    const frame = requestAnimationFrame(() => {
      setEasing(true);
      setHeight(nextHeight);
    });

    const settle = window.setTimeout(() => {
      if (open) {
        setHeight("auto");
        lastHeightRef.current = inner.scrollHeight;
      } else {
        lastHeightRef.current = 0;
      }
    }, DRAWER_MS + 40);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
    };
  }, [open, contentKey]);

  useEffect(() => {
    const drawer = drawerRef.current;
    const inner = innerRef.current;
    if (!drawer || !inner || typeof ResizeObserver === "undefined") {
      return undefined;
    }

    const observer = new ResizeObserver(() => {
      if (height === "auto" && open) {
        lastHeightRef.current = drawer.getBoundingClientRect().height;
      }
    });
    observer.observe(inner);
    return () => observer.disconnect();
  }, [height, open]);

  return (
    <div
      ref={drawerRef}
      id="start-here-drawer"
      className={`start-here-drawer${open ? " is-open" : ""}${
        easing ? " is-easing" : ""
      }`}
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

export default function StartHerePage({ topics, allEpisodes, initialTopic }) {
  const router = useRouter();
  const urlTopic = router.isReady
    ? normalizeTopic(router.query.topic)
    : initialTopic;
  const [optimisticTopic, setOptimisticTopic] = useState(null);
  const topic = optimisticTopic !== null ? optimisticTopic : urlTopic;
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
    setOptimisticTopic(null);
  }, [urlTopic]);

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

  const goToTopic = (nextTopic) => {
    const normalized = normalizeTopic(nextTopic);
    setOptimisticTopic(normalized);
    router.push(topicHref(normalized), undefined, { scroll: false });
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

          <div className="start-here-tabs" role="tablist" aria-label="Start Here topics">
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
