/**
 * Notice for a public episode that has no guest logo or Substack post.
 * Logs once per slug and never throws, so a missing asset cannot fail a
 * production build. Episodes arrive from the podcast RSS, which this repo
 * does not list, so the check runs when that list is loaded.
 */
const seen = new Set();

function warnMissingEpisodeAssets(episodes, hasLogo) {
  for (const episode of episodes || []) {
    const slug = episode && episode.slug;
    if (!slug || seen.has(slug)) continue;
    const missing = [];
    if (typeof hasLogo === "function" ? !hasLogo(slug) : true) {
      missing.push("guest logo");
    }
    if (!episode.substack) missing.push("Substack link");
    if (!missing.length) continue;
    seen.add(slug);
    console.warn(`[uepod] ${slug} is missing ${missing.join(" and ")}`);
  }
}

module.exports = { warnMissingEpisodeAssets };
