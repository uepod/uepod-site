import { guestLogo, logoSize } from "../lib/guestLogos";
import FadeImage from "./FadeImage";
import InternalLink from "./InternalLink";

// Guest brand logo for an episode, in white. Desktop size is the normalized
// logo (width capped at 150 so there is always clear space beside it in the
// 190px column); mobile is 80% of that, capped to a 56px-tall slot.
export function episodeLogoSizes(logo, maxWidth = 150) {
  const d = logoSize(logo, 1, maxWidth);
  let m = logoSize(logo, 0.8, 150);
  if (m.height > 56) m = { width: Math.round((m.width * 56) / m.height), height: 56 };
  return { d, m };
}

export default function EpisodeLogo({
  slug,
  className,
  href,
  maxWidth,
  loading = "lazy",
}) {
  const logo = guestLogo(slug);
  if (!logo) return null;
  const { d, m } = episodeLogoSizes(logo, maxWidth);
  const img = (
    <FadeImage
      className="guest-logo"
      src={logo.src}
      alt=""
      width={d.width}
      height={d.height}
      loading={loading}
      decoding="async"
      style={{ "--mw": `${m.width}px`, "--mh": `${m.height}px` }}
    />
  );
  if (href) {
    return (
      <InternalLink className={className} href={href} aria-hidden="true" tabIndex={-1}>
        {img}
      </InternalLink>
    );
  }
  return (
    <div className={className} aria-hidden="true">
      {img}
    </div>
  );
}
