import { useState, useEffect, useLayoutEffect, useRef } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { fetchEpisodes } from "../src/lib/fetchEpisodes";
import { fetchPosts } from "../src/lib/fetchPosts";
import { formatEpisodeNumber } from "../src/lib/episodePage";
import { categoryPath } from "../src/lib/categories";
import { trackListenClick } from "../src/lib/listenTracking";
import {
  SpotifyIcon,
  AppleIcon,
  YouTubeIcon,
  SubstackIcon,
} from "../src/components/icons";
import { SHOW_URLS, podcastSeriesJsonLdScript } from "../src/lib/site";
import { spaceGrotesk } from "../src/fonts";
import TopLink from "../src/components/TopLink";
import GuestMarquee from "../src/components/GuestMarquee";
import EpisodeLogo from "../src/components/EpisodeLogo";
import InternalLink from "../src/components/InternalLink";
import FadeImage from "../src/components/FadeImage";
import { guestLogo } from "../src/lib/guestLogos";
import { warnMissingEpisodeAssets } from "../src/lib/episodeAssets";
import { postArtFor } from "../src/lib/postArt";

const aboutBodyFont = `${spaceGrotesk.style.fontFamily.split(",")[0].trim()}, "Space Grotesk About Fallback", sans-serif`;

const SECTIONS = ["home", "episodes", "posts", "about", "contact"];

// Full loads hydrate from the server HTML, which cannot see the hash, so the
// first client render has to start on "home". Later client-side mounts can
// read the hash immediately and avoid a one-frame short layout.
let homeClientMounted = false;

function sectionFromLocation() {
  const hash = window.location.hash.replace("#", "");
  return SECTIONS.includes(hash) ? hash : "home";
}

/* ===== GA4 EVENT HELPER ===== */
function trackEvent(eventName, params = {}) {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", eventName, params);
  }
}

/* ===== ICON COMPONENTS ===== */
const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
  </svg>
);

const TikTokIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
  </svg>
);

const SearchIcon = ({ size = 14 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

/* ===== SOCIAL LINKS ===== */
const SOCIAL_LINKS = {
  spotify: {
    url: SHOW_URLS.spotify,
    hc: "#1DB954",
    icon: SpotifyIcon,
  },
  youtube: {
    url: SHOW_URLS.youtube,
    hc: "#FF0000",
    icon: YouTubeIcon,
  },
  apple: {
    url: SHOW_URLS.apple,
    hc: "#9933CC",
    icon: AppleIcon,
  },
  instagram: {
    url: "https://www.instagram.com/ue.pod/",
    hc: "#E1306C",
    icon: InstagramIcon,
  },
  tiktok: {
    url: "https://www.tiktok.com/@ue.pod",
    hc: "#fff",
    icon: TikTokIcon,
  },
  linkedin: {
    url: "https://www.linkedin.com/company/the-unit-economics-podcast/",
    hc: "#0A66C2",
    icon: LinkedInIcon,
  },
  substack: {
    url: SHOW_URLS.substack,
    hc: "#FF6719",
    icon: SubstackIcon,
  },
  x: {
    url: "https://x.com/u_e_pod",
    hc: "#FFFFFF",
    icon: XIcon,
    label: "X",
  },
};

/* ===== HOVERABLE LINK COMPONENT ===== */
function HoverLink({
  href,
  hoverColor,
  children,
  style = {},
  onClick,
  ...props
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        color: hovered ? hoverColor : "rgba(255,255,255,0.6)",
        transition: "color 0.2s",
        textDecoration: "none",
        lineHeight: 0,
        ...style,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      {...props}
    >
      {children}
    </a>
  );
}

/* ===== EPISODE CARD ===== */
function RowLogo({ ep, inline, loading }) {
  return (
    <EpisodeLogo
      slug={ep.slug}
      className={inline ? "episode-logo-inline" : "episode-logo"}
      href={`/episodes/${ep.slug}`}
      loading={loading}
    />
  );
}

function EpisodeCard({ ep, index, rise = true }) {
  const [brandHovered, setBrandHovered] = useState(false);
  const hasLogo = Boolean(guestLogo(ep.slug));

  return (
    <div
      className={rise ? "episode-grid rise" : "episode-grid"}
      style={{
        ["--rise-delay"]: rise ? `${Math.min(index, 3) * 80}ms` : undefined,
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        padding: "28px 0",
        display: "grid",
        // Always keep the logo column, even when this episode has no mark,
        // so the title stays in the same column as the rows around it.
        gridTemplateColumns: "64px 190px 1fr auto",
        gap: "20px",
        // start keeps the episode number and date top-aligned. The logo
        // column centers on the text block via .episode-logo { align-self: center }.
        alignItems: "start",
      }}
    >
      {/* Episode number */}
      <div
        className="episode-number"
        style={{
          fontFamily: "var(--font-jetbrains-mono), monospace",
          fontSize: "12px",
          color: "rgba(255,255,255,0.6)",
          paddingTop: "4px",
          letterSpacing: "0.05em",
        }}
      >
        {formatEpisodeNumber(ep.id)}
      </div>

      {/* Guest brand logo. An empty slot holds the column when there is no logo.
          On small screens this slot is hidden and the inline logo above the
          category is the one that shows, only when a logo exists. */}
      {hasLogo ? (
        <RowLogo ep={ep} loading={index < 3 ? "eager" : "lazy"} />
      ) : (
        <div className="episode-logo" aria-hidden="true" />
      )}

      {/* Main content */}
      <div>
        {hasLogo ? <RowLogo ep={ep} inline loading={index < 3 ? "eager" : "lazy"} /> : null}
        {ep.category ? (
          <InternalLink
            className="category-label"
            href={categoryPath(ep.category)}
            style={{
              display: "inline-block",
              fontFamily: "var(--font-space-grotesk), sans-serif",
              fontSize: "11px",
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              marginBottom: "6px",
            }}
          >
            {ep.category}
          </InternalLink>
        ) : null}

        <div
          style={{
            fontFamily: '"AkkuratLLWeb-Bold", sans-serif',
            fontSize: "22px",
            lineHeight: 1.25,
            marginBottom: "4px",
            textTransform: "uppercase",
            letterSpacing: "-0.02em",
          }}
        >
          <InternalLink
            href={`/episodes/${ep.slug}`}
            style={{
              color: "#fff",
              textDecoration: brandHovered ? "underline" : "none",
            }}
            onMouseEnter={() => setBrandHovered(true)}
            onMouseLeave={() => setBrandHovered(false)}
            onClick={() =>
              trackEvent("episode_brand_click", {
                episode_name: ep.brand,
              })
            }
          >
            {ep.brand}
          </InternalLink>
        </div>

        <div
          style={{
            fontFamily: "var(--font-space-grotesk), sans-serif",
            fontSize: "15px",
            color: "rgba(255,255,255,0.75)",
            marginBottom: "10px",
            fontWeight: 400,
          }}
        >
          {ep.guest}
        </div>

        <div
          style={{
            fontFamily: "var(--font-space-grotesk), sans-serif",
            fontSize: "14px",
            color: "rgba(255,255,255,0.6)",
            lineHeight: 1.6,
            maxWidth: "640px",
          }}
        >
          {ep.desc}
        </div>

        {/* Inline date/duration for mobile */}
        <div
          className="episode-meta-inline"
          style={{
            display: "none",
            gap: "12px",
            marginTop: "10px",
            fontFamily: "var(--font-jetbrains-mono), monospace",
            fontSize: "11px",
            color: "rgba(255,255,255,0.6)",
          }}
        >
          <span>{ep.date}</span>
          <span>{ep.duration}</span>
        </div>

        {/* Platform links */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            marginTop: "16px",
            alignItems: "center",
          }}
        >
          <HoverLink
            className="icon-hit"
            href={ep.spotify}
            hoverColor="#1DB954"
            onClick={() => {
              trackEvent("episode_platform_click", {
                platform: "spotify",
                episode_name: ep.brand,
              });
              trackListenClick("spotify", ep.slug);
            }}
          >
            <SpotifyIcon />
          </HoverLink>

          <HoverLink
            className="icon-hit"
            href={ep.youtube}
            hoverColor="#FF0000"
            onClick={() => {
              trackEvent("episode_platform_click", {
                platform: "youtube",
                episode_name: ep.brand,
              });
              trackListenClick("youtube", ep.slug);
            }}
          >
            <YouTubeIcon />
          </HoverLink>

          <HoverLink
            className="icon-hit"
            href={ep.apple}
            hoverColor="#9933CC"
            onClick={() => {
              trackEvent("episode_platform_click", {
                platform: "apple_podcasts",
                episode_name: ep.brand,
              });
              trackListenClick("apple", ep.slug);
            }}
          >
            <AppleIcon />
          </HoverLink>

          {ep.substack ? (
            <HoverLink
              className="icon-hit"
              href={ep.substack}
              hoverColor="#FF6719"
              aria-label="Read on Substack"
              title="Substack"
              onClick={() => {
                trackEvent("episode_platform_click", {
                  platform: "substack",
                  episode_name: ep.brand,
                });
                trackListenClick("substack", ep.slug);
              }}
            >
              <SubstackIcon />
            </HoverLink>
          ) : null}
        </div>
      </div>

      {/* Date/duration — hidden on mobile */}
      <div
        className="episode-meta"
        style={{
          fontFamily: "var(--font-jetbrains-mono), monospace",
          fontSize: "12px",
          color: "rgba(255,255,255,0.6)",
          textAlign: "right",
          whiteSpace: "nowrap",
          paddingTop: "4px",
        }}
      >
        <div>{ep.date}</div>
        <div style={{ marginTop: "4px" }}>{ep.duration}</div>
      </div>
    </div>
  );
}

/* ===== POST CARD ===== */
function PostCard({ post, index, total }) {
  const art = postArtFor(post);
  const onPostClick = () =>
    trackEvent("post_click", {
      post_title: post.title,
    });

  return (
    <div
      className="post-row rise"
      style={{
        ["--rise-delay"]: `${Math.min(index, 3) * 80}ms`,
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        padding: "28px 0",
      }}
    >
      <div className="post-grid">
        {/* Post number */}
        <div
          className="post-num"
          style={{
            fontFamily: "var(--font-jetbrains-mono), monospace",
            fontSize: "12px",
            color: "rgba(255,255,255,0.6)",
            letterSpacing: "0.05em",
          }}
        >
          {String(total - index).padStart(2, "0")}
        </div>

        {art && post.link ? (
          <a
            className="post-art"
            href={post.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Read: ${post.title}`}
            onClick={onPostClick}
          >
            <FadeImage
              src={art.src}
              alt=""
              width={art.dw}
              height={art.dh}
              loading="lazy"
              style={{
                "--dw": `${art.dw}px`,
                "--dh": `${art.dh}px`,
                "--mw": `${art.mw}px`,
                "--mh": `${art.mh}px`,
              }}
            />
          </a>
        ) : (
          <div className="post-art" aria-hidden="true" />
        )}

        {/* Main content. The title's stretched hit area covers the row;
            the artwork link sits above it and goes to the same URL. */}
        <div className="post-txt">
          <a
            className="post-title"
            href={post.link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onPostClick}
          >
            {post.title}
          </a>

          {post.excerpt && (
            <div
              style={{
                fontFamily: "var(--font-space-grotesk), sans-serif",
                fontSize: "14px",
                color: "rgba(255,255,255,0.6)",
                lineHeight: 1.6,
                maxWidth: "640px",
              }}
            >
              {post.excerpt}
            </div>
          )}

          {/* Inline date/reading time for mobile */}
          <div
            className="episode-meta-inline"
            style={{
              display: "none",
              gap: "12px",
              marginTop: "10px",
              fontFamily: "var(--font-jetbrains-mono), monospace",
              fontSize: "11px",
              color: "rgba(255,255,255,0.6)",
            }}
          >
            <span>{post.date}</span>
            <span>{post.readingTime}</span>
          </div>
        </div>

        {/* Date/reading time - hidden on mobile */}
        <div
          className="episode-meta"
          style={{
            fontFamily: "var(--font-jetbrains-mono), monospace",
            fontSize: "12px",
            color: "rgba(255,255,255,0.6)",
            whiteSpace: "nowrap",
          }}
        >
          <div>{post.date}</div>
          <div style={{ marginTop: "4px" }}>{post.readingTime}</div>
        </div>
      </div>
    </div>
  );
}

/* ===== PLATFORM BUTTON WITH HOVER ===== */
function PlatformButton({
  href,
  hoverColor,
  icon: Icon,
  label,
  onClick,
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "12px 20px",
        border: `1px solid ${
          hovered ? hoverColor : "rgba(255,255,255,0.2)"
        }`,
        textDecoration: "none",
        color: hovered ? hoverColor : "#fff",
        fontSize: "13px",
        fontWeight: 500,
        letterSpacing: "0.04em",
        transition: "all 0.2s",
        fontFamily: "var(--font-space-grotesk), sans-serif",
        whiteSpace: "nowrap",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
    >
      <Icon /> {label}
    </a>
  );
}

/* ===== MAIN PAGE ===== */
export default function Home({ episodes, posts }) {
  const router = useRouter();
  const [section, setSection] = useState(() =>
    homeClientMounted ? sectionFromLocation() : "home"
  );
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const contentRef = useRef(null);
  const searchTimerRef = useRef(null);

  const categories = [
    "All",
    ...new Set(episodes.map((e) => e.category)),
  ].sort((a, b) => {
    if (a === "All") return -1;
    if (b === "All") return 1;
    return a.localeCompare(b);
  });

  useLayoutEffect(() => {
    homeClientMounted = true;
    const sync = () => {
      const next = sectionFromLocation();
      setSection(next);
      if (next !== "episodes") {
        setFilter("All");
        setSearch("");
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    router.events.on("routeChangeComplete", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
      router.events.off("routeChangeComplete", sync);
    };
  }, [router.asPath, router.events]);

  useLayoutEffect(() => {
    const pending = document.documentElement.getAttribute("data-pending-section");
    if (!pending || section === pending) {
      document.documentElement.removeAttribute("data-pending-section");
    }
  }, [section]);

  // Filter episodes by category and search
  const filtered = episodes.filter((e) => {
    const matchesCategory =
      filter === "All" || e.category === filter;

    if (!search.trim()) return matchesCategory;

    const q = search.toLowerCase();

    const matchesSearch =
      (e.brand && e.brand.toLowerCase().includes(q)) ||
      (e.guest && e.guest.toLowerCase().includes(q)) ||
      (e.desc && e.desc.toLowerCase().includes(q)) ||
      (e.category && e.category.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  const handleSearch = (value) => {
    setSearch(value);

    // Debounced GA tracking — fires 800ms after user stops typing
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    if (value.trim()) {
      searchTimerRef.current = setTimeout(() => {
        trackEvent("episode_search", {
          search_term: value.trim(),
        });
      }, 800);
    }
  };

  const seriesJsonLd = (
    <Head>
      <title>Unit Economics</title>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: podcastSeriesJsonLdScript() }}
      />
    </Head>
  );

  return (
    <>
      {seriesJsonLd}

        <div
          ref={contentRef}
          className="home-scroll"
        >
          {/* ===== HOME ===== */}
          {section === "home" && (
            <div>
              {/* Hero */}
              <div
                className="hero-section rise"
                style={{
                  padding: "60px 40px 56px",
                }}
              >
                <h1
                  className="hero-title"
                  style={{
                    fontFamily:
                      '"AkkuratLLWeb-Bold", sans-serif',
                    fontSize:
                      "clamp(36px, 5.5vw, 72px)",
                    textTransform: "uppercase",
                    lineHeight: 1.0,
                    letterSpacing: "-0.02em",
                    marginBottom: "40px",
                  }}
                >
                  How businesses actually work.
                </h1>

                <p
                  className="hero-subtitle"
                  style={{
                    fontFamily:
                      "var(--font-space-grotesk), sans-serif",
                    fontSize:
                      "clamp(16px, 2vw, 20px)",
                    fontWeight: 300,
                    color:
                      "rgba(255,255,255,0.85)",
                    lineHeight: 1.65,
                    maxWidth: "720px",
                  }}
                >
                  Conversations with founders, operators, and investors
                  about the decisions, economics, constraints, and
                  tradeoffs behind the scenes.
                </p>

                <div
                  className="platform-buttons"
                  style={{
                    display: "flex",
                    gap: "16px",
                    marginTop: "48px",
                  }}
                >
                  <PlatformButton
                    href={SOCIAL_LINKS.spotify.url}
                    hoverColor="#1DB954"
                    icon={SpotifyIcon}
                    label="Spotify"
                    onClick={() => {
                      trackEvent(
                        "hero_platform_click",
                        {
                          platform: "spotify",
                        }
                      );
                      trackListenClick("spotify", "");
                    }}
                  />

                  <PlatformButton
                    href={SOCIAL_LINKS.youtube.url}
                    hoverColor="#FF0000"
                    icon={YouTubeIcon}
                    label="YouTube"
                    onClick={() => {
                      trackEvent(
                        "hero_platform_click",
                        {
                          platform: "youtube",
                        }
                      );
                      trackListenClick("youtube", "");
                    }}
                  />

                  <PlatformButton
                    href={SOCIAL_LINKS.apple.url}
                    hoverColor="#9933CC"
                    icon={AppleIcon}
                    label="Apple Podcasts"
                    onClick={() => {
                      trackEvent(
                        "hero_platform_click",
                        {
                          platform:
                            "apple_podcasts",
                        }
                      );
                      trackListenClick("apple", "");
                    }}
                  />

                  <PlatformButton
                    href={SOCIAL_LINKS.substack.url}
                    hoverColor="#FF6719"
                    icon={SubstackIcon}
                    label="Substack"
                    onClick={() =>
                      trackEvent(
                        "hero_platform_click",
                        {
                          platform: "substack",
                        }
                      )
                    }
                  />
                </div>
              </div>

              {/* Guest brand logos */}
              <GuestMarquee />

              {/* Latest episodes preview */}
              <div
                className="content-section home-latest-section rise"
                style={{
                  "--rise-delay": "160ms",
                  borderTop:
                    "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent:
                      "space-between",
                    alignItems: "baseline",
                    paddingTop: "32px",
                    marginBottom: "8px",
                  }}
                >
                  <h2
                    style={{
                      fontFamily:
                        "var(--font-space-grotesk), sans-serif",
                      fontWeight: 600,
                      fontSize: "13px",
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      color:
                        "rgba(255,255,255,0.6)",
                    }}
                  >
                    Latest Episodes
                  </h2>

                  <InternalLink
                    href="/#episodes"
                    style={{
                      color: "rgba(255,255,255,0.75)",
                      fontFamily: "var(--font-jetbrains-mono), monospace",
                      fontSize: "12px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      textDecoration: "none",
                    }}
                  >
                    View all →
                  </InternalLink>
                </div>

                {episodes
                  .slice(0, 3)
                  .map((ep, i) => (
                    <EpisodeCard
                      key={ep.id}
                      ep={ep}
                      index={i}
                      rise={false}
                    />
                  ))}

                <aside className="start-here-callout">
                  <p className="start-here-callout-title">
                    Not sure where to start?
                  </p>
                  <p className="start-here-callout-copy">
                    Seven episodes that give a new listener a feel for the
                    show, the founders, and the decisions behind the
                    businesses.
                  </p>
                  <div className="start-here-callout-links">
                    <InternalLink href="/start-here">START HERE →</InternalLink>
                  </div>
                </aside>
              </div>
            </div>
          )}

          {/* ===== EPISODES ===== */}
          {section === "episodes" && (
            <div className="home-episodes-shell">
            <div
              className="content-section"
              style={{
                padding: "48px 40px 80px",
              }}
            >
              {/* Header row: title + search */}
              <div
                className="episodes-header rise"
                style={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  alignItems: "center",
                  gap: "24px",
                  marginBottom: "32px",
                  flexWrap: "wrap",
                }}
              >
                <div className="episodes-header-main">
                <h2
                  style={{
                    fontFamily:
                      '"AkkuratLLWeb-Bold", sans-serif',
                    fontSize:
                      "clamp(32px, 4vw, 48px)",
                    letterSpacing: "-0.02em",
                    textTransform: "uppercase",
                    margin: 0,
                  }}
                >
                  Episodes
                </h2>
                <p className="episodes-editorial-links">
                  <InternalLink href="/start-here">Not sure where to start? →</InternalLink>
                </p>
                </div>

                <div
                  style={{
                    position: "relative",
                    width: "280px",
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: "12px",
                      top: "50%",
                      transform:
                        "translateY(-50%)",
                      color:
                        "rgba(255,255,255,0.6)",
                      lineHeight: 0,
                      pointerEvents: "none",
                    }}
                  >
                    <SearchIcon />
                  </div>

                  <input
                    type="text"
                    value={search}
                    onChange={(e) =>
                      handleSearch(e.target.value)
                    }
                    placeholder="Search..."
                    style={{
                      width: "100%",
                      padding:
                        "6px 14px 6px 34px",
                      background: "transparent",
                      border:
                        "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontFamily:
                        "var(--font-space-grotesk), sans-serif",
                      fontSize: "12px",
                      fontWeight: 500,
                      letterSpacing: "0.06em",
                      outline: "none",
                      transition:
                        "border-color 0.2s",
                      boxSizing: "border-box",
                    }}
                    onFocus={(e) =>
                      (e.target.style.borderColor =
                        "rgba(255,255,255,0.3)")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor =
                        "rgba(255,255,255,0.12)")
                    }
                  />
                </div>
              </div>

              {/* Filter bar */}
              <div
                className="filter-bar"
                style={{
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                  marginBottom: "32px",
                }}
              >
                {categories.map((cat) => (
                  <FilterButton
                    key={cat}
                    label={cat}
                    active={filter === cat}
                    onClick={() => {
                      setFilter(cat);

                      trackEvent(
                        "filter_click",
                        {
                          category: cat,
                        }
                      );
                    }}
                  />
                ))}
              </div>

              <div
                style={{
                  fontFamily:
                    "var(--font-jetbrains-mono), monospace",
                  fontSize: "12px",
                  color:
                    "rgba(255,255,255,0.6)",
                  marginBottom: "16px",
                }}
              >
                {filtered.length} episode
                {filtered.length !== 1
                  ? "s"
                  : ""}
                {search.trim()
                  ? ` matching "${search.trim()}"`
                  : ""}
              </div>

              {filtered.map((ep, i) => (
                <EpisodeCard
                  key={ep.id}
                  ep={ep}
                  index={i}
                />
              ))}

              {filtered.length === 0 && (
                <div
                  style={{
                    fontFamily:
                      "var(--font-space-grotesk), sans-serif",
                    fontSize: "15px",
                    color:
                      "rgba(255,255,255,0.6)",
                    padding: "40px 0",
                  }}
                >
                  No episodes found. Try a different search or category.
                </div>
              )}
            </div>
              <TopLink />
            </div>
          )}

          {/* ===== POSTS ===== */}
          {section === "posts" && (
            <div
              className="content-section"
              style={{
                padding: "48px 40px 80px",
              }}
            >
              <h2
                className="rise"
                style={{
                  fontFamily:
                    '"AkkuratLLWeb-Bold", sans-serif',
                  fontSize:
                    "clamp(32px, 4vw, 48px)",
                  letterSpacing: "-0.02em",
                  textTransform: "uppercase",
                  marginBottom: "20px",
                }}
              >
                Read
              </h2>

              {/* Blurb + subscribe button */}
              <div
                className="posts-header"
                style={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  alignItems: "center",
                  gap: "28px",
                  flexWrap: "wrap",
                  marginBottom: "40px",
                }}
              >
                <div
                  style={{
                    fontFamily:
                      "var(--font-space-grotesk), sans-serif",
                    fontSize: "15px",
                    lineHeight: 1.75,
                    color:
                      "rgba(255,255,255,0.75)",
                    flex: "1 1 520px",
                    minWidth: 0,
                  }}
                >
                  A newsletter on what I'm learning — from the
                  founders I interview, and from building the show itself.
                </div>

                <PlatformButton
                  href={
                    SOCIAL_LINKS.substack.url
                  }
                  hoverColor="#FF6719"
                  icon={SubstackIcon}
                  label="Subscribe"
                  onClick={() =>
                    trackEvent(
                      "substack_subscribe_click",
                      {
                        location:
                          "posts_header",
                      }
                    )
                  }
                />
              </div>

              {posts.length > 0 && (
                <div
                  style={{
                    fontFamily:
                      "var(--font-jetbrains-mono), monospace",
                    fontSize: "12px",
                    color:
                      "rgba(255,255,255,0.6)",
                    marginBottom: "16px",
                  }}
                >
                  {posts.length} post
                  {posts.length !== 1
                    ? "s"
                    : ""}
                </div>
              )}

              {posts.map((post, i) => (
                <PostCard
                  key={post.id}
                  post={post}
                  index={i}
                  total={posts.length}
                />
              ))}

              {posts.length === 0 && (
                <div
                  style={{
                    fontFamily:
                      "var(--font-space-grotesk), sans-serif",
                    fontSize: "15px",
                    color:
                      "rgba(255,255,255,0.6)",
                    padding: "40px 0",
                  }}
                >
                  First issue is on its way. Subscribe above and it'll land in
                  your inbox.
                </div>
              )}
            </div>
          )}

          {/* ===== ABOUT ===== */}
          {section === "about" && (
            <div
              className="content-section rise"
              style={{
                padding: "80px 40px",
              }}
            >
              <div className="about-grid">
                <div className="about-copy" lang="en">
                  <h2
                    style={{
                      fontFamily:
                        '"AkkuratLLWeb-Bold", "AkkuratLLWeb-Bold Fallback", sans-serif',
                      fontSize:
                        "clamp(32px, 4vw, 48px)",
                      letterSpacing:
                        "-0.02em",
                      textTransform:
                        "uppercase",
                      marginTop: 0,
                      marginBottom: "40px",
                    }}
                  >
                    About
                  </h2>

                  <div
                    className="about-rule"
                    aria-hidden="true"
                  />

                  <div
                    className="about-lead"
                    style={{
                      fontFamily:
                        '"AkkuratLLWeb-Regular", "AkkuratLLWeb-Regular Fallback", sans-serif',
                      fontSize: "24px",
                      lineHeight: 1.45,
                      marginBottom: "40px",
                      color:
                        "rgba(255,255,255,0.85)",
                    }}
                  >
                    <a
                      href="https://joshstabinsky.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color:
                          "rgba(255,255,255,0.85)",
                        textDecoration: "none",
                      }}
                      onMouseEnter={(e) =>
                        (e.target.style.borderBottom =
                          "1px solid rgba(255,255,255,0.4)")
                      }
                      onMouseLeave={(e) =>
                        (e.target.style.borderBottom =
                          "none")
                      }
                    >
                      Josh Stabinsky
                    </a>{" "}
                    splits his time between San Francisco and New York and
                    spends a lot of time drinking coffee. His interests include
                    consumer goods and dogs.
                  </div>

                  <div
                    className="about-show"
                    style={{
                      fontFamily: aboutBodyFont,
                      fontSize: "15px",
                      lineHeight: 1.75,
                      color:
                        "rgba(255,255,255,0.75)",
                      marginBottom: "40px",
                    }}
                  >
                    Unit Economics is a long-form interview podcast about how
                    businesses actually work. Each episode is a conversation
                    with a founder, operator, investor, or other person with
                    firsthand experience, digging into the decisions,
                    economics, constraints, and tradeoffs that are often
                    invisible from the outside. Past guests include the
                    founders of{" "}
                    <InternalLink
                      className="about-guest-link"
                      href="/episodes/brightland-aishwarya-iyer"
                    >
                      Brightland
                    </InternalLink>
                    ,{" "}
                    <InternalLink
                      className="about-guest-link"
                      href="/episodes/sourmilk-kiki-couchman-elan-halpern"
                    >
                      Sourmilk
                    </InternalLink>
                    ,{" "}
                    <InternalLink
                      className="about-guest-link"
                      href="/episodes/light-joe-hollier"
                    >
                      Light
                    </InternalLink>
                    ,{" "}
                    <InternalLink
                      className="about-guest-link"
                      href="/episodes/yardsale-cristina-ashbaugh"
                    >
                      Yardsale
                    </InternalLink>
                    , and more.
                  </div>

                  <div
                    className="about-weekly"
                    style={{
                      fontFamily: aboutBodyFont,
                      fontSize: "15px",
                      lineHeight: 1.75,
                      color:
                        "rgba(255,255,255,0.75)",
                    }}
                  >
                    New episodes every week. Available on Spotify, Apple
                    Podcasts, and YouTube.
                  </div>

                  <div
                    className="about-producer"
                    style={{
                      fontFamily: aboutBodyFont,
                      fontSize: "15px",
                      lineHeight: 1.75,
                      color:
                        "rgba(255,255,255,0.75)",
                      marginTop: "40px",
                    }}
                  >
                    The show is produced by{" "}
                    <a
                      className="about-guest-link"
                      href="https://prescient.press/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Prescient Press
                    </a>
                    .
                  </div>
                </div>

                <div className="about-image">
                  <div className="about-portrait">
                    <FadeImage
                      src="/josh-about.jpg"
                      alt="Josh Stabinsky"
                      width={1200}
                      height={1687}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===== CONTACT ===== */}
          {section === "contact" && (
            <div
              className="content-section rise"
              style={{
                padding: "80px 40px",
                maxWidth: "680px",
              }}
            >
              <h2
                style={{
                  fontFamily:
                    '"AkkuratLLWeb-Bold", sans-serif',
                  fontSize:
                    "clamp(32px, 4vw, 48px)",
                  letterSpacing: "-0.02em",
                  textTransform: "uppercase",
                  marginBottom: "40px",
                }}
              >
                Contact
              </h2>

              <div
                style={{
                  fontFamily:
                    "var(--font-space-grotesk), sans-serif",
                  fontSize: "17px",
                  lineHeight: 1.7,
                  color:
                    "rgba(255,255,255,0.85)",
                  marginBottom: "32px",
                }}
              >
                Guest suggestions, press inquiries, sponsorship, or just want
                to say hi?
              </div>

              <a
                href="mailto:hello@uepod.com"
                style={{
                  fontFamily:
                    "var(--font-space-grotesk), sans-serif",
                  fontSize: "24px",
                  fontWeight: 400,
                  color: "#fff",
                  textDecoration: "none",
                  borderBottom:
                    "1px solid rgba(255,255,255,0.3)",
                  paddingBottom: "4px",
                }}
              >
                hello@uepod.com
              </a>
            </div>
          )}

        </div>
    </>
  );
}

/* ===== FILTER BUTTON ===== */
function FilterButton({ label, active, onClick }) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() =>
        setHovered(true)
      }
      onMouseLeave={() =>
        setHovered(false)
      }
      style={{
        background: active
          ? "#fff"
          : hovered
            ? "rgba(255,255,255,0.06)"
            : "transparent",
        color: active
          ? "#000"
          : hovered
            ? "rgba(255,255,255,0.6)"
            : "rgba(255,255,255,0.75)",
        border: active
          ? "1px solid #fff"
          : "1px solid rgba(255,255,255,0.12)",
        padding: "6px 14px",
        fontFamily:
          "var(--font-space-grotesk), sans-serif",
        fontSize: "12px",
        fontWeight: 500,
        letterSpacing: "0.06em",
        cursor: "pointer",
        transition: "all 0.2s",
      }}
    >
      {label}
    </button>
  );
}

/* ===== STATIC GENERATION + ISR ===== */
/**
 * Built at deploy time, then regenerated at most every 15 minutes on traffic
 * (ISR), plus on demand by the Vercel cron
 * (Vercel crons at 5am + 1pm Pacific -> /api/revalidate, which revalidates
 * `/` and every `/episodes/[slug]`).
 * `revalidate` is a safety net in case the cron ever fails silently.
 */
export async function getStaticProps() {
  const [episodes, posts] =
    await Promise.all([
      fetchEpisodes().catch((err) => {
        if (err.sheetUnavailable) throw err;
        console.error(
          "Episode RSS fetch failed, using empty array:",
          err.message
        );
        return [];
      }),
      fetchPosts().catch((err) => {
        console.error(
          "Substack post fetch failed, using empty array:",
          err.message
        );
        return [];
      }),
    ]);

  if (!episodes || episodes.length === 0) {
    console.warn(
      "No episodes from RSS, page will render with empty list."
    );
  }

  warnMissingEpisodeAssets(episodes, (slug) => Boolean(guestLogo(slug)));

  return {
    props: {
      episodes: JSON.parse(
        JSON.stringify(episodes || [])
      ),
      posts: JSON.parse(
        JSON.stringify(posts || [])
      ),
    },
    revalidate: 900,
  };
}
