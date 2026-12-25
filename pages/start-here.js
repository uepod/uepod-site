import SiteChrome from "../src/components/SiteChrome";
import EpisodeRow from "../src/components/EpisodeRow";
import EditorialHead from "../src/components/EditorialHead";
import { fetchEpisodes } from "../src/lib/fetchEpisodes";
import { guestLogo } from "../src/lib/guestLogos";
import { warnMissingEpisodeAssets } from "../src/lib/episodeAssets";
import {
  START_HERE_INTRO,
  resolveStartHere,
} from "../src/lib/editorial";

const TITLE = "Start Here | Unit Economics";
const PATH = "/start-here";

export default function StartHerePage({ episodes }) {
  return (
    <>
      <EditorialHead title={TITLE} description={START_HERE_INTRO} path={PATH} />
      <SiteChrome>
        <article className="content-section editorial-page start-here-page">
          <p className="editorial-kicker">New listeners</p>
          <h1>Start Here</h1>
          <p className="start-here-quiz-link">
            <a href="/start-here/quiz">Not sure where to start? →</a>
          </p>
          <p className="editorial-intro">{START_HERE_INTRO}</p>
          <p className="editorial-related">
            <a href="/playlists">Curated Playlists</a>
            <span aria-hidden="true"> · </span>
            <a href="/#episodes">All episodes</a>
          </p>

          {episodes.map((episode, index) => (
            <EpisodeRow
              key={episode.slug}
              ep={episode}
              index={index}
              hook={episode.hook}
              fromPath={PATH}
              fromName="Start Here"
            />
          ))}
        </article>
      </SiteChrome>
    </>
  );
}

export async function getStaticProps() {
  const episodes = await fetchEpisodes().catch((err) => {
    if (err.sheetUnavailable) throw err;
    console.error("Start Here episode fetch failed:", err.message);
    return [];
  });

  warnMissingEpisodeAssets(episodes, (slug) => Boolean(guestLogo(slug)));

  return {
    props: {
      episodes: JSON.parse(JSON.stringify(resolveStartHere(episodes))),
    },
    revalidate: 900,
  };
}
