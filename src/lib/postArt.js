/**
 * Artwork for Read rows, keyed by Substack slug (the /p/<slug> segment).
 * Desktop (dw/dh) and mobile (mw/mh) sizes are the approved mockup's
 * per-image pixels, including the hand-shrunk peanut. A post with no entry
 * keeps an empty column so the titles stay aligned.
 */

const POST_ART = {
  "on-networks-reputation-and-trust": { file: "19", dw: 138.9, dh: 75.6, mw: 70.4, mh: 38.3 },
  "brand-is-the-moat": { file: "18", dw: 135.0, dh: 77.8, mw: 68.5, mh: 39.4 },
  "a-very-unit-economics-gift-guide": { file: "17", dw: 112.4, dh: 93.4, mw: 57.0, mh: 47.4 },
  "two-episodes-a-pitch-contest-and": { file: "16", dw: 119.0, dh: 56.5, mw: 57.6, mh: 27.4 },
  "a-pretty-big-week-for-the-show": { file: "15", dw: 70.7, dh: 96.0, mw: 44.2, mh: 60.0 },
  "on-running-shorts-and-time-management": { file: "14", dw: 90.9, dh: 96.0, mw: 50.6, mh: 53.4 },
  "a-year-in-review": { file: "13", dw: 112.1, dh: 93.7, mw: 56.8, mh: 47.5 },
  "lactation-cookies-and-the-inconsistent": { file: "12", dw: 117.3, dh: 89.5, mw: 59.5, mh: 45.4 },
  "what-or-who-is-this-show": { file: "11", dw: 121.8, dh: 86.2, mw: 61.8, mh: 43.7 },
  "on-margins-of-error-and-paid-acquisition": { file: "10", dw: 139.5, dh: 75.3, mw: 70.7, mh: 38.2 },
  "on-independence-coffee-and-being": { file: "09", dw: 66.2, dh: 96.0, mw: 41.4, mh: 60.0 },
  "on-borrowing-brand-equity": { file: "08", dw: 97.3, dh: 96.0, mw: 52.3, mh: 51.6 },
  "standing-out-on-shelf": { file: "07", dw: 103.7, dh: 96.0, mw: 54.0, mh: 50.0 },
  "on-venture-capital-and-meaningful": { file: "06", dw: 123.1, dh: 85.3, mw: 62.4, mh: 43.3 },
  "on-franchising-momentum-and-in-person": { file: "05", dw: 105.3, dh: 96.0, mw: 54.4, mh: 49.6 },
  "on-conviction-cookies-and-changing": { file: "04", dw: 118.3, dh: 88.7, mw: 60.0, mh: 45.0 },
  "pr-is-a-distribution-problem": { file: "03", dw: 112.2, dh: 93.5, mw: 56.9, mh: 47.4 },
  "on-external-validation-food-paint": { file: "02", dw: 59.2, dh: 96.0, mw: 37.0, mh: 60.0 },
  "a-few-things-i-learned-this-week": { file: "01", dw: 117.3, dh: 89.5, mw: 59.5, mh: 45.4 },
};

function postSlug(post) {
  if (!post || typeof post !== "object") return "";
  if (typeof post.slug === "string" && post.slug.trim()) {
    return post.slug.trim().toLowerCase();
  }
  const link = typeof post.link === "string" ? post.link : "";
  const match = link.match(/\/p\/([^/?#]+)/i);
  if (!match) return "";
  try {
    return decodeURIComponent(match[1]).toLowerCase();
  } catch (err) {
    return match[1].toLowerCase();
  }
}

function postArtFor(post) {
  const slug = postSlug(post);
  const art = slug ? POST_ART[slug] : null;
  if (!art) return null;
  return {
    slug,
    src: `/read-art/${art.file}.png`,
    dw: art.dw,
    dh: art.dh,
    mw: art.mw,
    mh: art.mh,
  };
}

module.exports = { POST_ART, postSlug, postArtFor };
