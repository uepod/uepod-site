const test = require("node:test");
const assert = require("node:assert/strict");
const {
  TOPICS,
  SHOW_ALL_LABEL,
  HIDE_ALL_LABEL,
  normalizeTopic,
  topicHref,
  topicFromPath,
  episodeCountLabel,
  resolveTopics,
  topicCopy,
  topicSlugs,
} = require("../src/lib/startHereTopics");

test("Start Here topics keep the approved titles, blurbs, and URL ids", () => {
  assert.deepEqual(
    TOPICS.map((topic) => [topic.id, topic.title, topic.episodes.length]),
    [
      ["hardware", "Phones, robots, and clocks", 3],
      ["design", "Boards, ski poles, and coffee machines", 3],
      ["distribution", "Pickup drops and coffee shops", 2],
      ["pricing", "New markets and pricing strategies", 3],
    ]
  );
  assert.equal(TOPICS[0].subtitle, "Three founders building connected hardware.");
  assert.equal(
    TOPICS[0].episodes[0].blurb,
    "Joe and his co-founder Kaiwei designed the Light Phone to be used as little as possible, with hard lines against a browser, social media, news, or email."
  );
  assert.equal(
    TOPICS[3].episodes[0].blurb,
    'Matt describes pushing into international markets out of necessity, and says the advice he learned in school, "to start with the biggest market first," has changed.'
  );
  assert.equal(SHOW_ALL_LABEL, "Show all 7");
  assert.equal(HIDE_ALL_LABEL, "Hide all 7");
});

test("topic copy avoids em dashes and en dashes", () => {
  for (const text of topicCopy()) {
    assert.equal(text.includes("\u2014"), false, text);
    assert.equal(text.includes("\u2013"), false, text);
  }
});

test("topic URL state maps tabs, show all, and episode return paths", () => {
  assert.equal(normalizeTopic(""), "");
  assert.equal(normalizeTopic("hardware"), "hardware");
  assert.equal(normalizeTopic("ALL"), "all");
  assert.equal(normalizeTopic("quiz"), "");
  assert.equal(topicHref("design"), "/start-here?topic=design");
  assert.equal(topicHref("all"), "/start-here?topic=all");
  assert.equal(topicHref(""), "/start-here");
  assert.equal(topicFromPath("pricing"), "/start-here?topic=pricing");
  assert.equal(episodeCountLabel(3), "3 EPISODES");
  assert.equal(episodeCountLabel(2), "2 EPISODES");
});

test("resolveTopics keeps blurbs and drops missing episodes", () => {
  const episodes = [
    { slug: "light-joe-hollier", brand: "Light", id: 20 },
    { slug: "loftie-matt-hassett", brand: "Loftie", id: 30 },
  ];
  const resolved = resolveTopics(episodes);
  assert.deepEqual(
    resolved[0].episodes.map((episode) => episode.slug),
    ["light-joe-hollier", "loftie-matt-hassett"]
  );
  assert.equal(resolved[0].episodes[0].hook, TOPICS[0].episodes[0].blurb);
  assert.equal(resolved[2].episodes.length, 0);
  assert.ok(topicSlugs().includes("sourmilk-kiki-couchman-elan-halpern"));
});
