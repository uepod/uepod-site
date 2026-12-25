import { useEffect, useState } from "react";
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

function playlistCountLabel(count) {
  return `${count} episode${count === 1 ? "" : "s"}`;
}

export default function PlaylistsPage({ playlists }) {
  const [openSlug, setOpenSlug] = useState("");

  useEffect(() => {
    const openFromHash = () => {
      const id = window.location.hash.replace("#", "");
      if (!id) return;
      setOpenSlug(id);
      requestAnimationFrame(() => scrollToPlaylist(id));
    };

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  const togglePlaylist = (slug) => {
    setOpenSlug((current) => {
      const next = current === slug ? "" : slug;
      if (next) {
        history.replaceState(null, "", `#${next}`);
      } else if (window.location.hash) {
        history.replaceState(null, "", PATH);
      }
      return next;
    });
  };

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

          <div className="playlist-accordion">
            {playlists.map((playlist) => {
              const expanded = openSlug === playlist.slug;
              const panelId = `${playlist.slug}-panel`;
              return (
                <section
                  key={playlist.slug}
                  id={playlist.slug}
                  className={`playlist-section${expanded ? " is-open" : ""}`}
                  aria-labelledby={`${playlist.slug}-heading`}
                >
                  <h2 id={`${playlist.slug}-heading`}>
                    <button
                      type="button"
                      className="playlist-toggle"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      onClick={() => togglePlaylist(playlist.slug)}
                    >
                      <span className="playlist-toggle-copy">
                        <span className="playlist-toggle-title">
                          {playlist.title}
                        </span>
                        <span className="playlist-toggle-subtitle">
                          {playlist.subtitle}
                        </span>
                      </span>
                      <span className="playlist-toggle-count">
                        {playlistCountLabel(playlist.episodes.length)}
                      </span>
                      <span className="playlist-toggle-icon" aria-hidden="true">
                        {expanded ? "−" : "+"}
                      </span>
                    </button>
                  </h2>
                  {expanded ? (
                    <div id={panelId} className="playlist-panel">
                      {playlist.episodes.map((episode, index) => (
                        <EpisodeRow
                          key={`${playlist.slug}-${episode.slug}`}
                          ep={episode}
                          index={index}
                          fromPath={PATH}
                          fromName="Curated Playlists"
                        />
                      ))}
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>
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
