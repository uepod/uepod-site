const test = require("node:test");
const assert = require("node:assert/strict");
const {
  START_HERE,
  START_HERE_INTRO,
  resolveStartHere,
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

test("editorial copy avoids em dashes", () => {
  for (const text of editorialCopy()) {
    assert.equal(text.includes("\u2014"), false, text);
    assert.equal(text.includes("\u2013"), false, text);
  }
  assert.equal(
    START_HERE_INTRO,
    "Seven episodes on how founders make product, pricing, distribution, and growth decisions."
  );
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
  assert.equal(resolveStartHere(episodes)[0].hook, START_HERE[0].hook);
  assert.ok(editorialSlugs().includes("light-joe-hollier"));
});
