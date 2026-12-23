const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const { warnMissingEpisodeAssets } = require("../src/lib/episodeAssets");
const { substackUrlFor } = require("../src/lib/substackLinks");

test("every guest logo has a Substack post and a file, and the reverse", async () => {
  const { GUEST_LOGOS, guestLogo } = await import("../src/lib/guestLogos.js");
  const substack = require("../data/episode-substack.json");
  // Logos can be added before an episode is published and converted to a
  // native Substack post. Those slugs are listed here until their post exists.
  const awaitingSubstack = [
    "wizard-wellness-lorne-lucree",
    "listen-ellen-wilcox",
    "garnet-benjamin-laufer",
    "lola-kelly-murphy",
    "magic-milk-kevin-young",
    "heiree-emily-willett",
    "fruit-of-the-loom",
    "bark-bitter-nick-nemeth",
    "blake-mycoskie",
  ];
  const missingSubstack = Object.keys(GUEST_LOGOS).filter(
    (slug) => !substackUrlFor(slug) && !awaitingSubstack.includes(slug)
  );
  const missingLogo = Object.keys(substack).filter((slug) => !guestLogo(slug));
  assert.deepEqual(missingSubstack, []);
  assert.deepEqual(missingLogo, []);

  for (const slug of Object.keys(GUEST_LOGOS)) {
    const logo = guestLogo(slug);
    const file = path.join(
      __dirname,
      "..",
      "public",
      logo.src.replace(/^\//, "")
    );
    assert.equal(fs.existsSync(file), true, logo.src);
  }
});

test("openhouse has a white wordmark and its Substack post", async () => {
  const { guestLogo } = await import("../src/lib/guestLogos.js");
  const logo = guestLogo("openhouse-chris-breen");
  assert.ok(logo);
  assert.equal(logo.brand, "Openhouse");
  assert.equal(logo.w, 150);
  assert.equal(logo.h, 17.4);
  assert.equal(
    logo.src,
    "/logos/guests/openhouse-chris-breen.svg"
  );
  assert.equal(
    substackUrlFor("openhouse-chris-breen"),
    "https://uepod.substack.com/p/openhouse-chris-breen"
  );

  const svg = fs.readFileSync(
    path.join(
      __dirname,
      "../public/logos/guests/openhouse-chris-breen.svg"
    ),
    "utf8"
  );
  assert.match(svg, /#fff/);
  assert.doesNotMatch(svg, /#2[Dd]2[Dd]2[Bb]/);
  assert.equal(
    fs.existsSync(
      path.join(
        __dirname,
        "../public/logos/guests/png/openhouse-chris-breen.png"
      )
    ),
    true
  );
});

test("a missing logo or Substack link warns once and does not throw", () => {
  const warnings = [];
  const original = console.warn;
  console.warn = (...args) => warnings.push(args.join(" "));
  const episodes = [
    { slug: "asset-check-both", substack: "https://uepod.substack.com/p/both" },
    { slug: "asset-check-no-logo", substack: "https://uepod.substack.com/p/logo" },
    { slug: "asset-check-no-sub", substack: null },
    { slug: "asset-check-neither", substack: null },
  ];
  const hasLogo = (slug) =>
    slug === "asset-check-both" || slug === "asset-check-no-sub";
  try {
    warnMissingEpisodeAssets(episodes, hasLogo);
    warnMissingEpisodeAssets(episodes, hasLogo);
  } finally {
    console.warn = original;
  }
  assert.deepEqual(warnings, [
    "[uepod] asset-check-no-logo is missing guest logo",
    "[uepod] asset-check-no-sub is missing Substack link",
    "[uepod] asset-check-neither is missing guest logo and Substack link",
  ]);
});
