import { useState, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import Head from "next/head";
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
import { guestLogo } from "../src/lib/guestLogos";
import { warnMissingEpisodeAssets } from "../src/lib/episodeAssets";
import { postArtFor } from "../src/lib/postArt";

const aboutBodyFont = `${spaceGrotesk.style.fontFamily.split(",")[0].trim()}, "Space Grotesk About Fallback", sans-serif`;

const SECTIONS = ["home", "episodes", "posts", "about", "contact"];

const ABOUT_LAYOUTS = [
  { slug: "tight-cluster", label: "Tight Cluster" },
  { slug: "tight-no-listen", label: "Tight (No Listen)" },
  { slug: "tight-original-photo", label: "Tight (Original Photo)" },
  { slug: "tight-right-aligned", label: "Tight (Right-Aligned)" },
  { slug: "single-column", label: "Single Column" },
  { slug: "current", label: "Current" },
];
const DEFAULT_ABOUT_LAYOUT = "tight-cluster";
const TIGHT_CLUSTER_LAYOUTS = new Set([
  "tight-cluster",
  "tight-no-listen",
  "tight-original-photo",
  "tight-right-aligned",
]);

function aboutLayoutClassName(layout) {
  const classes = [`about-layout-${layout}`];
  if (
    layout !== "tight-cluster" &&
    TIGHT_CLUSTER_LAYOUTS.has(layout)
  ) {
    classes.push("about-layout-tight-cluster");
  }
  return classes.join(" ");
}

const ABOUT_LISTEN_LINKS = [
  { label: "Spotify", href: SHOW_URLS.spotify },
  { label: "Apple Podcasts", href: SHOW_URLS.apple },
  { label: "YouTube", href: SHOW_URLS.youtube },
  { label: "Substack", href: SHOW_URLS.substack },
];

function aboutLayoutFromLocation() {
  const slug = new URLSearchParams(window.location.search).get(
    "aboutLayout"
  );
  return ABOUT_LAYOUTS.some((layout) => layout.slug === slug)
    ? slug
    : DEFAULT_ABOUT_LAYOUT;
}

function historyUrlForSection(section) {
  const params = new URLSearchParams(window.location.search);
  const layout = params.get("aboutLayout");
  const search = layout
    ? `?aboutLayout=${encodeURIComponent(layout)}`
    : "";
  return section === "home" ? `/${search}` : `/${search}#${section}`;
}

function sectionFromLocation() {
  const hash = window.location.hash.replace("#", "");
  return SECTIONS.includes(hash) ? hash : "home";
}

function currentHistoryUrl() {
  return (
    window.location.pathname +
    window.location.search +
    window.location.hash
  );
}

function stateWithScroll(scrollY) {
  const prev =
    history.state && typeof history.state === "object"
      ? history.state
      : {};
  return { ...prev, scrollY };
}

function scrollPageTo(content, y) {
  if (content) {
    const previous = content.style.scrollBehavior;
    content.style.scrollBehavior = "auto";
    content.scrollTop = 0;
    content.style.scrollBehavior = previous;
  }
  window.scrollTo(0, y);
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
function RowLogo({ ep, inline }) {
  return (
    <EpisodeLogo
      slug={ep.slug}
      className={inline ? "episode-logo-inline" : "episode-logo"}
      href={`/episodes/${ep.slug}`}
    />
  );
}

function EpisodeCard({ ep, index }) {
  const [brandHovered, setBrandHovered] = useState(false);
  const hasLogo = Boolean(guestLogo(ep.slug));

  return (
    <div
      className="episode-grid"
      style={{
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
        opacity: 0,
        animation: `fadeUp 0.4s ease ${index * 0.03}s forwards`,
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
        <RowLogo ep={ep} />
      ) : (
        <div className="episode-logo" aria-hidden="true" />
      )}

      {/* Main content */}
      <div>
        {hasLogo ? <RowLogo ep={ep} inline /> : null}
        {ep.category ? (
          <a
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
          </a>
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
          <a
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
          </a>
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
      className="post-row"
      style={{
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        padding: "28px 0",
        opacity: 0,
        animation: `fadeUp 0.4s ease ${index * 0.03}s forwards`,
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
            <img
              src={art.src}
              alt=""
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

/* ===== NAV LINK WITH HOVER ===== */
function NavButton({ label, active, onClick, href }) {
  const [hovered, setHovered] = useState(false);

  const style = {
    background: "none",
    border: "none",
    color: active
      ? "#fff"
      : hovered
        ? "rgba(255,255,255,0.9)"
        : "rgba(255,255,255,0.75)",
    fontFamily: "var(--font-jetbrains-mono), monospace",
    fontSize: "12px",
    fontWeight: 400,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    cursor: "pointer",
    transition: "color 0.2s",
    padding: "4px 0",
    borderBottom: active
      ? "1px solid rgba(255,255,255,0.6)"
      : "1px solid transparent",
    textDecoration: "none",
  };

  if (href) {
    return (
      <a
        href={href}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={style}
      >
        {label}
      </a>
    );
  }

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={style}
    >
      {label}
    </button>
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
  const [section, setSection] = useState(null);
  const [aboutLayout, setAboutLayout] = useState(
    DEFAULT_ABOUT_LAYOUT
  );
  const [layoutMenuOpen, setLayoutMenuOpen] = useState(false);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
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

  // Read hash on mount to determine initial section (no flicker)
  useEffect(() => {
    setSection(sectionFromLocation());
    setAboutLayout(aboutLayoutFromLocation());
  }, []);

  // Back/forward. pushState does not emit popstate, so this only runs
  // for browser history traversal. Restore the scroll position saved on
  // that history entry after the section has rendered.
  useEffect(() => {
    const onPopState = () => {
      const next = sectionFromLocation();
      const saved =
        history.state && typeof history.state.scrollY === "number"
          ? history.state.scrollY
          : 0;

      document.documentElement.style.overflowAnchor = "none";

      flushSync(() => {
        setSection(next);
        setAboutLayout(aboutLayoutFromLocation());
        if (next !== "episodes") {
          setFilter("All");
          setSearch("");
        }
        setMenuOpen(false);
        setLayoutMenuOpen(false);
      });

      scrollPageTo(contentRef.current, saved);
      requestAnimationFrame(() => {
        scrollPageTo(contentRef.current, saved);
        document.documentElement.style.overflowAnchor = "";
      });
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Keep the current history entry's scroll position current so Forward
  // returns to where the user left that view, not only where it opened.
  useEffect(() => {
    let frame = 0;

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const prev =
          history.state && typeof history.state === "object"
            ? history.state
            : {};
        if (prev.scrollY === window.scrollY) return;
        history.replaceState(
          { ...prev, scrollY: window.scrollY },
          "",
          currentHistoryUrl()
        );
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const handleScroll = () => setScrolled(el.scrollTop > 40);

    el.addEventListener("scroll", handleScroll);

    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  // Re-enable scroll anchoring after a section change. It is turned off
  // in navigate() so the swap itself cannot move the viewport.
  useEffect(() => {
    document.documentElement.style.overflowAnchor = "";
  }, [section]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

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

  const navigate = (s) => {
    if (s !== section) {
      // replaceState rewrites the current history entry, so Back skipped
      // home and left the site. Snapshot this entry's scroll position,
      // then push the next view so Back/Forward can return to it.
      // Push before scrolling: the browser stores the scroll position
      // we are leaving. The footer stays mounted across the section
      // swap, and scroll anchoring would otherwise keep it on screen
      // and open Listen at the bottom.
      history.replaceState(
        stateWithScroll(window.scrollY),
        "",
        currentHistoryUrl()
      );
      history.pushState(
        stateWithScroll(0),
        "",
        historyUrlForSection(s)
      );

      document.documentElement.style.overflowAnchor = "none";
      scrollPageTo(contentRef.current, 0);
    } else if (s === "home" && window.scrollY > 0) {
      scrollPageTo(contentRef.current, 0);
    }

    setSection(s);

    trackEvent("nav_click", {
      section: s,
    });

    if (s !== "episodes") {
      setFilter("All");
      setSearch("");
    }

    setMenuOpen(false);
    setLayoutMenuOpen(false);
  };

  const chooseAboutLayout = (slug) => {
    const next = ABOUT_LAYOUTS.some((layout) => layout.slug === slug)
      ? slug
      : DEFAULT_ABOUT_LAYOUT;
    const url = new URL(window.location.href);
    url.searchParams.set("aboutLayout", next);
    history.replaceState(
      stateWithScroll(window.scrollY),
      "",
      url.pathname + url.search + url.hash
    );
    setAboutLayout(next);
    setLayoutMenuOpen(false);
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

  // Don't render until we know which section to show. The series object
  // is head-only, so it is in the server HTML without changing the page.
  if (!section) return seriesJsonLd;

  return (
    <>
      {seriesJsonLd}

      <div
        style={{
          background: "#000",
          color: "#fff",
          minHeight: "100vh",
          fontFamily: "var(--font-space-grotesk), sans-serif",
          // clip, not hidden: hidden makes this a scroll container, which
          // would trap the sticky Top link.
          overflow: "clip",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* ===== NAV ===== */}
        <nav
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "28px 40px 20px",
            borderBottom: scrolled
              ? "1px solid rgba(255,255,255,0.06)"
              : "1px solid transparent",
            transition:
              "border-color 0.3s, backdrop-filter 0.3s",
            backdropFilter: scrolled ? "blur(20px)" : "none",
            WebkitBackdropFilter: scrolled
              ? "blur(20px)"
              : "none",
            background: scrolled
              ? "rgba(0,0,0,0.85)"
              : "transparent",
          }}
        >
          <a
            href="/"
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
              navigate("home");
            }}
            style={{
              display: "flex",
              alignItems: "center",
              lineHeight: 0,
              textDecoration: "none",
            }}
          >
            <img
              src="/logo-horizontal.svg"
              alt="Unit Economics"
              style={{
                height: "48px",
                width: "auto",
              }}
            />
          </a>

          {/* Desktop nav */}
          <div
            className="nav-links"
            style={{
              display: "flex",
              gap: "24px",
              alignItems: "center",
            }}
          >
            {[
              { key: "home", label: "Home" },
              { key: "episodes", label: "Listen" },
              { key: "posts", label: "Read" },
              { key: "about", label: "About" },
              { key: "shop", label: "Shop", href: "/shop" },
              { key: "contact", label: "Contact" },
            ].map(({ key, label, href }) => (
              <NavButton
                key={key}
                label={label}
                active={!href && section === key}
                onClick={() => navigate(key)}
                href={href}
              />
            ))}
          </div>

          {/* Hamburger */}
          <button
            className={`hamburger ${menuOpen ? "open" : ""}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span />
            <span />
            <span />
          </button>
        </nav>

        {/* Mobile menu overlay */}
        <div
          className={`mobile-menu ${
            menuOpen ? "open" : ""
          }`}
        >
          {[
            { key: "home", label: "Home" },
            { key: "episodes", label: "Listen" },
            { key: "posts", label: "Read" },
            { key: "about", label: "About" },
            { key: "shop", label: "Shop", href: "/shop" },
            { key: "contact", label: "Contact" },
          ].map(({ key, label, href }) => (
            href ? (
              <a
                key={key}
                href={href}
                onClick={() => setMenuOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "rgba(255,255,255,0.75)",
                  fontFamily: "var(--font-jetbrains-mono), monospace",
                  fontSize: "18px",
                  fontWeight: 400,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  transition: "color 0.2s",
                  padding: "8px 0",
                  textDecoration: "none",
                }}
              >
                {label}
              </a>
            ) : (
              <button
                key={key}
                className={
                  section === key ? "active" : ""
                }
                onClick={() => navigate(key)}
              >
                {label}
              </button>
            )
          ))}
        </div>

        {/* ===== CONTENT ===== */}
        <div
          ref={contentRef}
          className="home-scroll"
          style={{
            flex: 1,
            // clip (not auto/hidden) so it is not a scroll container and
            // the Top link can stick to the window.
            overflow: "clip",
            scrollBehavior: "smooth",
          }}
        >
          {/* ===== HOME ===== */}
          {section === "home" && (
            <div
              style={{
                animation: "fadeIn 0.5s ease",
              }}
            >
              {/* Hero */}
              <div
                className="hero-section"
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
                className="content-section home-latest-section"
                style={{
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

                  <NavButton
                    label="View all →"
                    active={false}
                    onClick={() =>
                      navigate("episodes")
                    }
                  />
                </div>

                {episodes
                  .slice(0, 3)
                  .map((ep, i) => (
                    <EpisodeCard
                      key={ep.id}
                      ep={ep}
                      index={i}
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
                    <a href="/start-here">START HERE →</a>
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
                animation: "fadeIn 0.4s ease",
              }}
            >
              {/* Header row: title + search */}
              <div
                className="episodes-header"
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
                  <a href="/start-here">Not sure where to start? →</a>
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
                animation: "fadeIn 0.4s ease",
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
              className="content-section"
              style={{
                padding: "80px 40px",
                animation: "fadeIn 0.5s ease",
              }}
            >
              <div
                className={`about-grid ${aboutLayoutClassName(aboutLayout)}`}
              >
                <div className="about-copy">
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
                    lives in San Francisco and spends a lot of time drinking
                    coffee. His interests include consumer goods and dogs.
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
                    <a
                      className="about-guest-link"
                      href="/episodes/brightland-aishwarya-iyer"
                    >
                      Brightland
                    </a>
                    ,{" "}
                    <a
                      className="about-guest-link"
                      href="/episodes/sourmilk-kiki-couchman-elan-halpern"
                    >
                      Sourmilk
                    </a>
                    ,{" "}
                    <a
                      className="about-guest-link"
                      href="/episodes/light-joe-hollier"
                    >
                      Light
                    </a>
                    ,{" "}
                    <a
                      className="about-guest-link"
                      href="/episodes/yardsale-cristina-ashbaugh"
                    >
                      Yardsale
                    </a>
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
                    Produced by{" "}
                    <a
                      className="about-guest-link"
                      href="https://gentleinvention.com"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Gentle Invention
                    </a>
                    .
                  </div>
                </div>

                <div className="about-image">
                  <div className="about-portrait">
                    <img
                      src="/josh-about.jpg"
                      alt="Josh Stabinsky"
                      width={3437}
                      height={4833}
                    />
                  </div>
                  <nav
                    className="about-listen"
                    aria-label="Listen"
                  >
                    <p>Listen</p>
                    <div>
                      {ABOUT_LISTEN_LINKS.map((link) => (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.label}
                        </a>
                      ))}
                    </div>
                  </nav>
                </div>
              </div>
            </div>
          )}

          {section === "about" && (
            <div className="about-layout-switcher">
              <button
                type="button"
                className="about-layout-toggle"
                aria-expanded={layoutMenuOpen}
                aria-haspopup="menu"
                onClick={() =>
                  setLayoutMenuOpen((open) => !open)
                }
              >
                Layout Preview
              </button>
              {layoutMenuOpen && (
                <div
                  className="about-layout-menu"
                  role="menu"
                  aria-label="About layout preview"
                >
                  {ABOUT_LAYOUTS.map((layout) => (
                    <button
                      key={layout.slug}
                      type="button"
                      role="menuitemradio"
                      aria-checked={aboutLayout === layout.slug}
                      className={
                        aboutLayout === layout.slug
                          ? "active"
                          : ""
                      }
                      onClick={() =>
                        chooseAboutLayout(layout.slug)
                      }
                    >
                      {layout.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===== CONTACT ===== */}
          {section === "contact" && (
            <div
              className="content-section"
              style={{
                padding: "80px 40px",
                maxWidth: "680px",
                animation: "fadeIn 0.5s ease",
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

          {/* ===== FOOTER ===== */}
          <footer
            style={{
              borderTop:
                "1px solid rgba(255,255,255,0.06)",
              padding: "48px 40px 40px",
            }}
          >
            <div
              className="footer-inner footer-follow"
              style={{
                marginBottom: "32px",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
              }}
            >
              <h3
                style={{
                  fontFamily:
                    "var(--font-jetbrains-mono), monospace",
                  fontWeight: 400,
                  fontSize: "18px",
                  textTransform: "uppercase",
                  marginBottom: "16px",
                  letterSpacing: "0.02em",
                }}
              >
                Follow
              </h3>

              <div
                style={{
                  display: "flex",
                  gap: "16px",
                  alignItems: "center",
                }}
              >
                {Object.entries(
                  SOCIAL_LINKS
                ).map(
                  ([
                    key,
                    {
                      url,
                      hc,
                      icon: Icon,
                      label,
                    },
                  ]) => (
                    <HoverLink
                      key={key}
                      href={url}
                      hoverColor={hc}
                      className="icon-hit"
                      style={{ "--hit-x": "8px" }}
                      aria-label={label}
                      onClick={() =>
                        trackEvent(
                          "footer_social_click",
                          {
                            platform: key,
                          }
                        )
                      }
                    >
                      <Icon />
                    </HoverLink>
                  )
                )}
              </div>
            </div>

            <div className="footer-bar">
              <div className="footer-links">
                <a className="footer-glossary" href="/glossary">
                  Glossary
                </a>
                <a className="footer-glossary" href="/partners">
                  Partners
                </a>
                <a className="footer-glossary" href="/privacy">
                  Privacy
                </a>
              </div>
              <div
                className="footer-copyright"
                style={{
                  fontFamily:
                    "var(--font-jetbrains-mono), monospace",
                  fontSize: "11px",
                  color:
                    "rgba(255,255,255,0.6)",
                  letterSpacing: "0.04em",
                  textAlign: "right",
                }}
              >
                © 2025–2026 Unit Economics Podcast
              </div>
            </div>
          </footer>
        </div>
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
