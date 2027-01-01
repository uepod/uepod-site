const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const { POST_ART, postSlug, postArtFor } = require("../src/lib/postArt");

test("maps the 26 ways essay to the seedling growth piece", () => {
  const art = postArtFor({
    link: "https://uepod.substack.com/p/26-ways-to-change-your-mind",
    title: "26 WAYS TO CHANGE YOUR MIND",
  });
  assert.equal(art.slug, "26-ways-to-change-your-mind");
  assert.equal(art.src, "/read-art/22.png");
  assert.equal(art.dw, 75.1);
  assert.equal(art.dh, 42);
  assert.equal(art.mw, 45.9);
  assert.equal(art.mh, 25.7);
});

test("maps the products we don't need essay to the dump-truck piece", () => {
  const art = postArtFor({
    link: "https://uepod.substack.com/p/products-we-dont-need",
    title: "PRODUCTS WE DON'T \"NEED\"",
  });
  assert.equal(art.slug, "products-we-dont-need");
  assert.equal(art.src, "/read-art/21.png");
  assert.equal(art.dw, 70.7);
  assert.equal(art.dh, 44.7);
  assert.equal(art.mw, 43.2);
  assert.equal(art.mh, 27.3);
});

test("maps the availability essay to the hand-truck piece", () => {
  const art = postArtFor({
    link: "https://uepod.substack.com/p/availability-does-not-equal-distribution",
    title: "AVAILABILITY DOES NOT EQUAL DISTRIBUTION.",
  });
  assert.equal(art.slug, "availability-does-not-equal-distribution");
  assert.equal(art.src, "/read-art/20.png");
  assert.equal(art.dw, 47.1);
  assert.equal(art.dh, 67);
  assert.equal(art.mw, 28.8);
  assert.equal(art.mh, 40.9);
});

test("maps a newsletter by its Substack slug, not list position", () => {
  const art = postArtFor({
    link: "https://uepod.substack.com/p/a-very-unit-economics-gift-guide",
    title: "A Very Unit Economics Gift Guide",
  });
  assert.equal(art.slug, "a-very-unit-economics-gift-guide");
  assert.equal(art.src, "/read-art/17.png");
  assert.equal(art.dw, 61.7);
  assert.equal(art.dh, 51.1);
  assert.equal(art.mw, 37.7);
  assert.equal(art.mh, 31.2);
});

test("sizes the peanut from its visible artwork and ignores query strings", () => {
  const art = postArtFor({
    link: "https://uepod.substack.com/p/two-episodes-a-pitch-contest-and?utm_source=substack",
  });
  assert.equal(art.src, "/read-art/16.png");
  assert.equal(art.dw, 82.3);
  assert.equal(art.dh, 38.4);
  assert.equal(art.mw, 50.3);
  assert.equal(art.mh, 23.4);
});

test("an explicit slug wins over a different url", () => {
  const art = postArtFor({
    slug: "Brand-Is-the-Moat",
    link: "https://uepod.substack.com/p/something-else",
  });
  assert.equal(art.src, "/read-art/18.png");
  assert.equal(art.dw, 74.5);
});

test("public relations uses its slug, which is not the title", () => {
  assert.equal(
    postSlug({
      link: "https://uepod.substack.com/p/pr-is-a-distribution-problem/",
    }),
    "pr-is-a-distribution-problem"
  );
  assert.equal(
    postArtFor({
      link: "https://uepod.substack.com/p/pr-is-a-distribution-problem/",
    }).src,
    "/read-art/03.png"
  );
});

test("a post without art, or without a slug, gets an empty slot", () => {
  assert.equal(
    postArtFor({ link: "https://uepod.substack.com/p/a-brand-new-post" }),
    null
  );
  assert.equal(postArtFor({ link: "https://uepod.substack.com/" }), null);
  assert.equal(postArtFor({}), null);
  assert.equal(postArtFor(null), null);
});

test("every mapped piece has a file and the approved size", () => {
  const dir = path.join(__dirname, "../public/read-art");
  assert.equal(Object.keys(POST_ART).length, 22);
  for (const [slug, art] of Object.entries(POST_ART)) {
    const file = path.join(dir, `${art.file}.png`);
    assert.equal(fs.existsSync(file), true, `${slug} missing ${file}`);
    for (const key of ["dw", "dh", "mw", "mh"]) {
      assert.equal(typeof art[key], "number");
      assert.ok(art[key] > 0);
    }
    assert.ok(art.dw <= 168, `${slug} desktop width`);
    assert.ok(art.dh <= 72, `${slug} desktop height`);
    assert.ok(art.mw <= 52, `${slug} mobile width`);
    assert.ok(art.mh <= 44, `${slug} mobile height`);
  }
  const areas = Object.values(POST_ART).map((art) => art.dw * art.dh);
  const min = Math.min(...areas);
  const max = Math.max(...areas);
  assert.ok(max / min < 1.01, `visible areas should match, got ${min} to ${max}`);
});
