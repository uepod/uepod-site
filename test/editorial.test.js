const test = require("node:test");
const assert = require("node:assert/strict");
const {
  START_HERE,
  START_HERE_INTRO,
  PLAYLISTS,
  PLAYLISTS_INTRO,
  resolveStartHere,
  resolvePlaylists,
  editorialCopy,
  editorialSlugs,
} = require("../src/lib/editorial");

const START_HERE_SLUGS = [
  "terra-kaffe-sahand-dilmaghani",
  "almond-surfboards-dave-allee",
  "yardsale-cristina-ashbaugh",
  "light-joe-hollier",
  "matic-robots-mehul-nariyawala",
  "loftie-matt-hassett",
  "sourmilk-kiki-couchman-elan-halpern",
];

test("Start Here keeps the seven flagship episodes in the locked order", () => {
  assert.deepEqual(
    START_HERE.map((item) => item.slug),
    START_HERE_SLUGS
  );
  assert.equal(START_HERE.length, 7);
  for (const item of START_HERE) {
    assert.ok(item.hook);
    assert.equal(item.hook.includes("\u2014"), false);
  }
});

test("curated playlists keep the requested episode sets", () => {
  assert.equal(PLAYLISTS.length, 5);
  assert.deepEqual(
    PLAYLISTS.map((playlist) => playlist.title),
    [
      "Product and Design as Strategy",
      "Hardware and Physical Objects",
      "The Cannibalization Bet",
      "Distribution and Business Model Creativity",
      "Brand as a Moat",
    ]
  );
  assert.deepEqual(PLAYLISTS[0].slugs, [
    "terra-kaffe-sahand-dilmaghani",
    "almond-surfboards-dave-allee",
    "yardsale-cristina-ashbaugh",
    "one-trick-pony-lucy-dana",
    "courier-matt-sims",
    "light-joe-hollier",
  ]);
  assert.deepEqual(PLAYLISTS[2].slugs, [
    "terra-kaffe-sahand-dilmaghani",
    "almond-surfboards-dave-allee",
    "alecs-ice-cream-alec-jaffe",
    "easy-does-it-kellen-roland",
  ]);
  assert.deepEqual(PLAYLISTS[4].slugs, [
    "craighill-zach-fried",
    "gob-lauryn-menard",
    "rite-of-way-alex-brands",
    "smearcase-joe-rotondo",
    "what-happened-to-jones-soda",
  ]);
});

test("editorial copy avoids em dashes", () => {
  for (const text of editorialCopy()) {
    assert.equal(text.includes("\u2014"), false, text);
    assert.equal(text.includes("\u2013"), false, text);
  }
  assert.match(START_HERE_INTRO, /product, pricing, distribution, and growth/);
  assert.match(PLAYLISTS_INTRO, /cannibalization, and brand/);
});

test("resolve helpers keep list order and drop missing episodes", () => {
  const episodes = [
    { slug: "light-joe-hollier", brand: "Light" },
    { slug: "terra-kaffe-sahand-dilmaghani", brand: "Terra Kaffe" },
    { slug: "sourmilk-kiki-couchman-elan-halpern", brand: "Sourmilk" },
  ];

  assert.deepEqual(
    resolveStartHere(episodes).map((episode) => episode.slug),
    [
      "terra-kaffe-sahand-dilmaghani",
      "light-joe-hollier",
      "sourmilk-kiki-couchman-elan-halpern",
    ]
  );
  assert.equal(
    resolveStartHere(episodes)[0].hook,
    START_HERE[0].hook
  );

  const playlists = resolvePlaylists(episodes);
  assert.deepEqual(
    playlists[0].episodes.map((episode) => episode.slug),
    ["terra-kaffe-sahand-dilmaghani", "light-joe-hollier"]
  );
  assert.ok(editorialSlugs().includes("easy-does-it-kellen-roland"));
});
