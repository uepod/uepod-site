import { useEffect } from "react";
import SiteChrome from "../src/components/SiteChrome";
import EpisodeRow from "../src/components/EpisodeRow";
import EditorialHead from "../src/components/EditorialHead";
import { fetchEpisodes } from "../src/lib/fetchEpisodes";
import { guestLogo } from "../src/lib/guestLogos";
import { warnMissingEpisodeAssets } from "../src/lib/episodeAssets";
import {
  PLAYLISTS_INTRO,
  resolvePlaylists,
} from "../src/lib/editorial";

const TITLE = "Curated Playlists | Unit Economics";
const PATH = "/playlists";

function scrollToPlaylist(id) {
  const scroller = document.querySelector(".site-scroll");
  const target = document.getElementById(id);
  if (!target) return;
  if (!scroller) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const top =
    target.getBoundingClientRect().top -
    scroller.getBoundingClientRect().top +
    scroller.scrollTop -
    16;
  scroller.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}

export default function PlaylistsPage({ playlists }) {
  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (!id) return undefined;
    const frame = requestAnimationFrame(() => scrollToPlaylist(id));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <EditorialHead title={TITLE} description={PLAYLISTS_INTRO} path={PATH} />
      <SiteChrome>
        <article className="content-section editorial-page">
          <p className="editorial-kicker">Listen</p>
          <h1>Curated Playlists</h1>
          <p className="editorial-intro">{PLAYLISTS_INTRO}</p>
          <p className="editorial-related">
            <a href="/start-here">Start Here</a>
            <span aria-hidden="true"> · </span>
            <a href="/#episodes">All episodes</a>
          </p>

          <div className="playlist-jump" role="navigation" aria-label="Playlists">
            {playlists.map((playlist) => (
              <a
                key={playlist.slug}
                href={`#${playlist.slug}`}
                onClick={(event) => {
                  if (
                    event.button !== 0 ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  ) {
                    return;
                  }
                  event.preventDefault();
                  scrollToPlaylist(playlist.slug);
                  history.replaceState(null, "", `#${playlist.slug}`);
                }}
              >
                {playlist.title}
              </a>
            ))}
          </div>

          {playlists.map((playlist) => (
            <section
              key={playlist.slug}
              id={playlist.slug}
              className="playlist-section"
              aria-labelledby={`${playlist.slug}-heading`}
            >
              <h2 id={`${playlist.slug}-heading`}>{playlist.title}</h2>
              <p className="playlist-subtitle">{playlist.subtitle}</p>
              {playlist.episodes.map((episode, index) => (
                <EpisodeRow
                  key={`${playlist.slug}-${episode.slug}`}
                  ep={episode}
                  index={index}
                  fromPath={PATH}
                  fromName="Curated Playlists"
                />
              ))}
            </section>
          ))}
        </article>
      </SiteChrome>
    </>
  );
}

export async function getStaticProps() {
  const episodes = await fetchEpisodes().catch((err) => {
    if (err.sheetUnavailable) throw err;
    console.error("Playlists episode fetch failed:", err.message);
    return [];
  });

  warnMissingEpisodeAssets(episodes, (slug) => Boolean(guestLogo(slug)));

  return {
    props: {
      playlists: JSON.parse(JSON.stringify(resolvePlaylists(episodes))),
    },
    revalidate: 900,
  };
}
