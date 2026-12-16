/**
 * Native Substack post for an episode, keyed by episode slug.
 * The Episode Metadata sheet's Substack column wins; data/episode-substack.json
 * is the fallback for older episodes.
 * An episode with no entry shows no Substack icon.
 */
const fs = require("fs");
const path = require("path");

const DATA_PATH = path.join(process.cwd(), "data", "episode-substack.json");
const SUBSTACK_POST = /^https:\/\/[a-z0-9-]+\.substack\.com\/p\/[^\s?#]+/i;

let cache = null;

function load() {
  if (cache) return cache;
  try {
    cache = JSON.parse(fs.readFileSync(DATA_PATH, "utf8")) || {};
  } catch {
    cache = {};
  }
  return cache;
}

function substackUrlFor(slug, sheetUrl) {
  if (typeof sheetUrl === "string" && SUBSTACK_POST.test(sheetUrl.trim())) {
    return sheetUrl.trim();
  }
  if (!slug) return null;
  const url = load()[slug];
  return typeof url === "string" && SUBSTACK_POST.test(url.trim())
    ? url.trim()
    : null;
}

module.exports = { substackUrlFor, SUBSTACK_POST };
