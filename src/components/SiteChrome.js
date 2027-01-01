import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import {
  SpotifyIcon,
  AppleIcon,
  YouTubeIcon,
  InstagramIcon,
  TikTokIcon,
  LinkedInIcon,
  SubstackIcon,
  XIcon,
} from "./icons";
import { SHOW_URLS } from "../lib/site";
import InternalLink from "./InternalLink";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/#episodes", label: "Listen" },
  { href: "/#posts", label: "Read" },
  { href: "/#about", label: "About" },
  { href: "/shop", label: "Shop" },
  { href: "/#contact", label: "Contact" },
];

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

function trackEvent(eventName, params = {}) {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", eventName, params);
  }
}

function currentHash() {
  if (typeof window === "undefined") return "";
  return window.location.hash.replace("#", "");
}

function NavAnchor({ href, children, active }) {
  const [hovered, setHovered] = useState(false);

  return (
    <InternalLink
      href={href}
      onClick={() =>
        trackEvent("nav_click", {
          section: href === "/" ? "home" : href.replace("/#", "").replace("/", ""),
        })
      }
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        color: active
          ? "#fff"
          : hovered
            ? "rgba(255,255,255,0.75)"
            : "rgba(255,255,255,0.6)",
        fontFamily: "var(--font-jetbrains-mono), monospace",
        fontSize: "12px",
        fontWeight: 400,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        textDecoration: "none",
        transition: "color 150ms var(--ease-editorial), border-color 150ms var(--ease-editorial)",
        padding: "4px 0",
        borderBottom: active
          ? "1px solid rgba(255,255,255,0.6)"
          : "1px solid transparent",
      }}
    >
      {children}
    </InternalLink>
  );
}

function navIsActive(href, pathname, hash) {
  if (href === "/") return pathname === "/" && !hash;
  if (href.startsWith("/#")) return pathname === "/" && hash === href.slice(2);
  return pathname === href;
}

function HoverLink({ href, hoverColor, children, onClick, label }) {
  const [hovered, setHovered] = useState(false);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="icon-hit"
      style={{
        color: hovered ? hoverColor : "rgba(255,255,255,0.6)",
        transition: "color 0.2s",
        textDecoration: "none",
        lineHeight: 0,
        "--hit-x": "8px",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
    >
      {children}
    </a>
  );
}

export default function SiteChrome({ children }) {
  const router = useRouter();
  const pathname = router.pathname || "";
  const [hash, setHash] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const contentRef = useRef(null);

  useEffect(() => {
    const syncHash = () => setHash(currentHash());
    syncHash();
    window.addEventListener("hashchange", syncHash);
    router.events.on("routeChangeComplete", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      router.events.off("routeChangeComplete", syncHash);
    };
  }, [router.events]);

  useEffect(() => {
    setMenuOpen(false);
  }, [router.asPath]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return undefined;

    const handleScroll = () => setScrolled(el.scrollTop > 40);
    handleScroll();
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <div
      className="site-shell"
      style={{
        background: "#000",
        color: "#fff",
        fontFamily: "var(--font-space-grotesk), sans-serif",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        ref={contentRef}
        className="site-scroll"
        style={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}
      >
      <nav
        className="site-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "28px 40px 20px",
          borderBottom: scrolled
            ? "1px solid rgba(255,255,255,0.06)"
            : "1px solid transparent",
          transition: "border-color 0.3s, backdrop-filter 0.3s",
          backdropFilter: scrolled ? "blur(20px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(20px)" : "none",
          background: scrolled ? "rgba(0,0,0,0.85)" : "transparent",
        }}
      >
        <InternalLink href="/" style={{ display: "flex", alignItems: "center", lineHeight: 0 }}>
          <img
            src="/logo-horizontal.svg"
            alt="Unit Economics"
            style={{ height: "48px", width: "auto" }}
          />
        </InternalLink>

        <div
          className="nav-links"
          style={{ display: "flex", gap: "24px", alignItems: "center" }}
        >
          {NAV.map(({ href, label }) => (
            <NavAnchor
              key={href}
              href={href}
              active={navIsActive(href, pathname, hash)}
            >
              {label}
            </NavAnchor>
          ))}
        </div>

        <button
          className={`hamburger ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>

      <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
        {NAV.map(({ href, label }) => (
          <InternalLink
            key={href}
            href={href}
            onClick={() => setMenuOpen(false)}
            style={{
              color: navIsActive(href, pathname, hash)
                ? "#fff"
                : "rgba(255,255,255,0.75)",
              fontFamily: "var(--font-jetbrains-mono), monospace",
              fontSize: "18px",
              fontWeight: 400,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              textDecoration: "none",
              padding: "8px 0",
            }}
          >
            {label}
          </InternalLink>
        ))}
      </div>

        <div className="site-page">{children}</div>

        <footer
          className="site-footer"
          style={{
            borderTop: "1px solid rgba(255,255,255,0.06)",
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
                fontFamily: "var(--font-jetbrains-mono), monospace",
                fontWeight: 400,
                fontSize: "18px",
                textTransform: "uppercase",
                marginBottom: "16px",
                letterSpacing: "0.02em",
              }}
            >
              Follow
            </h3>

            <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
              {Object.entries(SOCIAL_LINKS).map(
                ([key, { url, hc, icon: Icon, label }]) => (
                  <HoverLink
                    key={key}
                    href={url}
                    hoverColor={hc}
                    label={label}
                    onClick={() =>
                      trackEvent("footer_social_click", { platform: key })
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
              <InternalLink className="footer-glossary" href="/glossary">
                Glossary
              </InternalLink>
              <InternalLink className="footer-glossary" href="/partners">
                Partners
              </InternalLink>
              <InternalLink className="footer-glossary" href="/privacy">
                Privacy
              </InternalLink>
            </div>
            <div
              className="footer-copyright"
              style={{
                fontFamily: "var(--font-jetbrains-mono), monospace",
                fontSize: "11px",
                color: "rgba(255,255,255,0.6)",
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
  );
}
