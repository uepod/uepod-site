import { useState } from "react";
import { categoryPath } from "../lib/categories";
import { formatEpisodeNumber } from "../lib/episodePage";
import { guestLogo } from "../lib/guestLogos";
import { trackListenClick } from "../lib/listenTracking";
import { withFrom } from "../lib/fromLink";
import EpisodeLogo from "./EpisodeLogo";
import InternalLink from "./InternalLink";
import {
  SpotifyIcon,
  AppleIcon,
  YouTubeIcon,
  SubstackIcon,
} from "./icons";

function trackEvent(eventName, params = {}) {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", eventName, params);
  }
}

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

function RowLogo({ ep, inline, href, loading }) {
  return (
    <EpisodeLogo
      slug={ep.slug}
      className={inline ? "episode-logo-inline" : "episode-logo"}
      href={href}
      loading={loading}
    />
  );
}

export default function EpisodeRow({
  ep,
  index = 0,
  hook,
  fromPath,
  fromName,
}) {
  const [brandHovered, setBrandHovered] = useState(false);
  const hasLogo = Boolean(guestLogo(ep.slug));
  const episodeHref = withFrom(`/episodes/${ep.slug}`, fromPath, fromName);
  const categoryHref = ep.category
    ? withFrom(categoryPath(ep.category), fromPath, fromName)
    : "";
  const summary = hook || ep.desc;

  return (
    <div
      className="episode-grid rise"
      style={{
        ["--rise-delay"]: `${Math.min(index, 3) * 80}ms`,
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        padding: "28px 0",
        display: "grid",
        gridTemplateColumns: "64px 190px 1fr auto",
        gap: "20px",
        alignItems: "start",
      }}
    >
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

      {hasLogo ? (
        <RowLogo ep={ep} href={episodeHref} loading={index < 3 ? "eager" : "lazy"} />
      ) : (
        <div className="episode-logo" aria-hidden="true" />
      )}

      <div>
        {hasLogo ? <RowLogo ep={ep} inline href={episodeHref} loading={index < 3 ? "eager" : "lazy"} /> : null}
        {ep.category ? (
          <InternalLink
            className="category-label"
            href={categoryHref}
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
            href={episodeHref}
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
          {summary}
        </div>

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
            aria-label="Spotify"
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
            aria-label="YouTube"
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
            aria-label="Apple Podcasts"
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
