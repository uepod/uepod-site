import { useState } from "react";
import { SpotifyIcon, YouTubeIcon, AppleIcon, SubstackIcon } from "./icons";

/* Same icons, sizes, resting grey, 12px glyph gap and brand-color hover as the
   homepage episode rows. Hover colors: Spotify, YouTube and Substack match
   the rest of the site; Apple Podcasts purple is #9933CC. */
const PLATFORMS = {
  spotify: { icon: SpotifyIcon, hoverColor: "#1DB954" },
  youtube: { icon: YouTubeIcon, hoverColor: "#FF0000" },
  apple: { icon: AppleIcon, hoverColor: "#9933CC" },
  substack: { icon: SubstackIcon, hoverColor: "#FF6719" },
};

function IconLink({ link, onLinkClick }) {
  const [hovered, setHovered] = useState(false);
  const platform = PLATFORMS[link.key];
  if (!platform) return null;
  const Icon = platform.icon;
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      className="icon-hit"
      aria-label={`${link.label} (opens in a new tab)`}
      title={link.label}
      onClick={() => onLinkClick && onLinkClick(link)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={{
        color: hovered ? platform.hoverColor : "rgba(255,255,255,0.6)",
        transition: "color 0.2s",
        textDecoration: "none",
        lineHeight: 0,
      }}
    >
      <Icon />
    </a>
  );
}

export default function PlatformIconLinks({ links, onLinkClick }) {
  if (!links || !links.length) return null;
  return (
    <div
      className="episode-platform-icons"
      style={{
        display: "flex",
        gap: "12px",
        marginTop: "16px",
        alignItems: "center",
      }}
    >
      {links.map((link) => (
        <IconLink key={link.key} link={link} onLinkClick={onLinkClick} />
      ))}
    </div>
  );
}
