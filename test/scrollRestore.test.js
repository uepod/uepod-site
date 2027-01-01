const test = require("node:test");
const assert = require("node:assert/strict");

// pageScroll.js is an ES module. Load the readiness check without pulling in
// the browser helpers' DOM calls.
async function load() {
  return import("../src/lib/pageScroll.js");
}

test("scroll restore waits until the destination can hold the saved offset", async () => {
  const { scrollRestoreReady } = await load();
  const homeMax = 1130;
  const episodesMax = 19490;
  const saved = 3600;

  assert.equal(scrollRestoreReady(homeMax, saved), false);
  assert.equal(scrollRestoreReady(episodesMax, saved), true);
  assert.equal(scrollRestoreReady(0, 0), true);
  assert.equal(scrollRestoreReady(463, 463), true);
});
