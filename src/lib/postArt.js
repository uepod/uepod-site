/**
 * Artwork for Read rows, keyed by Substack slug (the /p/<slug> segment).
 * Desktop (dw/dh) and mobile (mw/mh) sizes give every piece the same visible
 * area, measured from the artwork after transparent padding is trimmed.
 * A post with no entry keeps an empty column so the titles stay aligned.
 */

const POST_ART = {
  "26-ways-to-change-your-mind": { file: "22", dw: 75.1, dh: 42, mw: 45.9, mh: 25.7 },
  "products-we-dont-need": { file: "21", dw: 70.7, dh: 44.7, mw: 43.2, mh: 27.3 },
  "availability-does-not-equal-distribution": { file: "20", dw: 47.1, dh: 67, mw: 28.8, mh: 40.9 },
  "on-networks-reputation-and-trust": { file: "19", dw: 76.6, dh: 41.2, mw: 46.8, mh: 25.2 },
  "brand-is-the-moat": { file: "18", dw: 74.5, dh: 42.4, mw: 45.5, mh: 25.9 },
  "a-very-unit-economics-gift-guide": { file: "17", dw: 61.7, dh: 51.1, mw: 37.7, mh: 31.2 },
  "two-episodes-a-pitch-contest-and": { file: "16", dw: 82.3, dh: 38.4, mw: 50.3, mh: 23.4 },
  "a-pretty-big-week-for-the-show": { file: "15", dw: 48, dh: 65.7, mw: 29.4, mh: 40.1 },
  "on-running-shorts-and-time-management": { file: "14", dw: 54.6, dh: 57.8, mw: 33.4, mh: 35.3 },
  "a-year-in-review": { file: "13", dw: 61.7, dh: 51.2, mw: 37.7, mh: 31.3 },
  "lactation-cookies-and-the-inconsistent": { file: "12", dw: 64.5, dh: 48.9, mw: 39.4, mh: 29.9 },
  "what-or-who-is-this-show": { file: "11", dw: 67.1, dh: 47.1, mw: 41, mh: 28.8 },
  "on-margins-of-error-and-paid-acquisition": { file: "10", dw: 76.9, dh: 41, mw: 47, mh: 25.1 },
  "on-independence-coffee-and-being": { file: "09", dw: 46.3, dh: 68.1, mw: 28.3, mh: 41.6 },
  "on-borrowing-brand-equity": { file: "08", dw: 56.6, dh: 55.8, mw: 34.6, mh: 34.1 },
  "standing-out-on-shelf": { file: "07", dw: 58.2, dh: 54.2, mw: 35.6, mh: 33.1 },
  "on-venture-capital-and-meaningful": { file: "06", dw: 67.7, dh: 46.6, mw: 41.4, mh: 28.5 },
  "on-franchising-momentum-and-in-person": { file: "05", dw: 58.8, dh: 53.7, mw: 35.9, mh: 32.8 },
  "on-conviction-cookies-and-changing": { file: "04", dw: 65.2, dh: 48.4, mw: 39.8, mh: 29.6 },
  "pr-is-a-distribution-problem": { file: "03", dw: 61.6, dh: 51.2, mw: 37.7, mh: 31.3 },
  "on-external-validation-food-paint": { file: "02", dw: 43.8, dh: 72, mw: 26.8, mh: 44 },
  "a-few-things-i-learned-this-week": { file: "01", dw: 64.5, dh: 48.9, mw: 39.4, mh: 29.9 },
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
