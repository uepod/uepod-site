import { MARQUEE_BOOST, MARQUEE_SIZES, MARQUEE_SLUGS, guestLogo, logoSize } from "../lib/guestLogos";
import InternalLink from "./InternalLink";

// Desktop sizes come from MARQUEE_SIZES (same optical rule as the episode rows,
// with a 215px width cap). Logos missing from that table fall back to the row size.
// Mobile is 66% of desktop, with a wider width cap so long wordmarks stay legible.
const DESKTOP = { scale: 1.15, maxWidth: 215, maxHeight: 72 };
const MOBILE = { scale: 0.66, maxWidth: 140, maxHeight: 44 };

function capHeight(size, maxHeight) {
  if (size.height <= maxHeight) return size;
  return { width: Math.round((size.width * maxHeight) / size.height), height: maxHeight };
}

function sizes(logo) {
  const boost = MARQUEE_BOOST[logo.slug] || 1;
  const table = MARQUEE_SIZES[logo.slug];
  const base = table ? { w: table[0], h: table[1] } : { w: logo.w * DESKTOP.scale, h: logo.h * DESKTOP.scale };
  const d = capHeight(logoSize({ w: base.w, h: base.h }, boost, DESKTOP.maxWidth * boost), DESKTOP.maxHeight);
  const m = capHeight(logoSize({ w: base.w, h: base.h }, MOBILE.scale * boost, MOBILE.maxWidth * boost), MOBILE.maxHeight);
  return { d, m };
}

function Item({ logo, hidden }) {
  const { d, m } = sizes(logo);
  return (
    <div className="guest-marquee-item" aria-hidden={hidden ? "true" : undefined}>
      <InternalLink href={`/episodes/${logo.slug}`} tabIndex={hidden ? -1 : undefined} aria-label={hidden ? undefined : logo.brand}>
        <img
          className="guest-logo"
          src={logo.src}
          alt={hidden ? "" : logo.brand}
          width={d.width}
          height={d.height}
          loading="eager"
          decoding="async"
          style={{
            "--dw": `${d.width}px`,
            "--dh": `${d.height}px`,
            "--mw": `${m.width}px`,
            "--mh": `${m.height}px`,
          }}
        />
      </InternalLink>
    </div>
  );
}

export default function GuestMarquee({ slugs = MARQUEE_SLUGS }) {
  const logos = slugs.map(guestLogo).filter(Boolean);
  if (!logos.length) return null;
  // Row height = tallest logo, so the space above and below the row is exact.
  const rowD = Math.max(...logos.map((l) => sizes(l).d.height));
  const rowM = Math.max(...logos.map((l) => sizes(l).m.height));

  return (
    <section
      className="content-section guest-marquee-section rise"
      aria-label="Guests from"
      style={{ "--row-d": `${rowD}px`, "--row-m": `${rowM}px`, "--rise-delay": "80ms" }}
    >
      <div className="guest-marquee-head">
        <h2
          style={{
            fontFamily: "var(--font-space-grotesk), sans-serif",
            fontWeight: 600,
            fontSize: "13px",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.6)",
          }}
        >
          Guests from
        </h2>
      </div>
      <div className="guest-marquee">
        <div className="guest-marquee-track">
          {logos.map((logo) => (
            <Item key={logo.slug} logo={logo} />
          ))}
          {logos.map((logo) => (
            <Item key={`${logo.slug}-dup`} logo={logo} hidden />
          ))}
        </div>
      </div>
    </section>
  );
}

