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
  FROM_NAME,
  normalizeTopic,
  topicHref,
  topicFromPath,
  episodeCountLabel,
  resolveTopics,
} from "../src/lib/startHereTopics";

const TITLE = "Start Here | Unit Economics";

function shouldClientNavigate(event) {
  return !(
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

export default function StartHerePage({ topics, allEpisodes, initialTopic }) {
  const router = useRouter();
  const topic = router.isReady
    ? normalizeTopic(router.query.topic)
    : initialTopic;
  const activeTopic = topics.find((item) => item.id === topic) || null;
  const showingAll = topic === SHOW_ALL_TOPIC;
  const drawerOpen = Boolean(activeTopic) || showingAll;
  const drawerEpisodes = showingAll
    ? allEpisodes
    : activeTopic
      ? activeTopic.episodes
      : [];
  const fromPath = topicFromPath(topic);

  const goToTopic = (nextTopic) => {
    router.push(topicHref(nextTopic), undefined, { scroll: false });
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
          <h1>Start Here</h1>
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

          <div
            id="start-here-drawer"
            className={`start-here-drawer${drawerOpen ? " is-open" : ""}`}
            role="tabpanel"
            aria-hidden={!drawerOpen}
          >
            <div className="start-here-drawer-inner">
              {activeTopic ? (
                <p className="start-here-drawer-subtitle">{activeTopic.subtitle}</p>
              ) : null}
              {drawerEpisodes.map((episode, index) => (
                <EpisodeRow
                  key={`${topic}-${episode.slug}`}
                  ep={episode}
                  index={index}
                  hook={episode.hook}
                  fromPath={fromPath}
                  fromName={FROM_NAME}
                />
              ))}
            </div>
          </div>

          <p className="start-here-show-all">
            <a
              href={topicHref(SHOW_ALL_TOPIC)}
              onClick={(event) => {
                if (!shouldClientNavigate(event)) return;
                event.preventDefault();
                goToTopic(showingAll ? "" : SHOW_ALL_TOPIC);
              }}
            >
              {SHOW_ALL_LABEL}
            </a>
          </p>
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
