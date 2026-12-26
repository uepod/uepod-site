const test = require("node:test");
const assert = require("node:assert/strict");

const {
  parseTakeaways,
  resolveEpisodeImage,
  htmlToParagraphs,
  htmlToBlocks,
  blocksToParagraphs,
  linkedinProfileUrl,
  linkGuestName,
  toIsoDuration,
  youtubeVideoId,
  spotifyEpisodeId,
  appleEmbedSrc,
  listenOptions,
  normalizeWebsite,
  websiteLabel,
  relatedEpisodes,
  artworkAlt,
  buildEpisodeJsonLd,
  shareImage,
  shareTwitterImage,
  shareImageMeta,
  formatEpisodeNumber,
  FALLBACK_SHARE_IMAGE,
  FALLBACK_TWITTER_IMAGE,
} = require("../src/lib/episodePage");

test("episode numbers read E. 65 with no leading zero", () => {
  assert.equal(formatEpisodeNumber(65), "E. 65");
  assert.equal(formatEpisodeNumber(9), "E. 9");
  assert.equal(formatEpisodeNumber("09"), "E. 9");
  assert.equal(formatEpisodeNumber(""), "");
  assert.equal(formatEpisodeNumber(null), "");
});

test("takeaways stay empty until a sheet cell has them", () => {
  assert.deepEqual(parseTakeaways(undefined), []);
  assert.deepEqual(parseTakeaways(""), []);
  assert.deepEqual(parseTakeaways("   "), []);
});

test("takeaways split on pipes or newlines and keep the written text", () => {
  assert.deepEqual(parseTakeaways("First point | Second point"), [
    "First point",
    "Second point",
  ]);
  assert.deepEqual(parseTakeaways("One\nTwo\n"), ["One", "Two"]);
});

test("episode artwork prefers the item image and falls back to the show", () => {
  const show = "https://cdn.example/show.jpg";
  assert.equal(
    resolveEpisodeImage(
      { itunesImage: { $: { href: "https://cdn.example/ep.jpg" } } },
      show
    ),
    "https://cdn.example/ep.jpg"
  );
  assert.equal(
    resolveEpisodeImage({ itunes: { image: "https://cdn.example/itunes.jpg" } }, show),
    "https://cdn.example/itunes.jpg"
  );
  assert.equal(resolveEpisodeImage({}, show), show);
  assert.equal(resolveEpisodeImage({}, ""), null);
});

test("show notes become plain paragraphs without markup", () => {
  const paragraphs = htmlToParagraphs(
    "<p>On today’s episode, I sit down with <a href=\"https://example.com\"><strong>Mikey’s Pies</strong></a>.</p><p>Second paragraph.</p>"
  );
  assert.equal(paragraphs.length, 2);
  assert.match(paragraphs[0], /Mikey’s Pies/);
  assert.equal(paragraphs[0].includes("<"), false);
  assert.equal(paragraphs[1], "Second paragraph.");
});

test("duration converts to ISO 8601", () => {
  assert.equal(toIsoDuration("00:48:00"), "PT48M");
  assert.equal(toIsoDuration("01:01:36"), "PT1H1M36S");
  assert.equal(toIsoDuration(""), null);
});

test("player ids only come from episode links, not the channel or the show", () => {
  assert.equal(youtubeVideoId("https://youtu.be/UryCsPTJ-Sg"), "UryCsPTJ-Sg");
  assert.equal(
    youtubeVideoId("https://www.youtube.com/watch?v=JOzS8op2J2g"),
    "JOzS8op2J2g"
  );
  assert.equal(
    youtubeVideoId("https://www.youtube.com/@TheUnitEconomicsPodcast"),
    null
  );
  assert.equal(
    spotifyEpisodeId("https://open.spotify.com/episode/6DG2MmMkiAbGy15qZYzY64"),
    "6DG2MmMkiAbGy15qZYzY64"
  );
  assert.equal(
    spotifyEpisodeId("https://open.spotify.com/show/6uN9t3y2TvEkiYFZfl317F"),
    null
  );
});

test("listen embeds use official players and skip show-level fallbacks", () => {
  const options = listenOptions({
    brand: "Mikey's Pies",
    spotify: "https://open.spotify.com/episode/6DG2MmMkiAbGy15qZYzY64?si=abc",
    apple:
      "https://podcasts.apple.com/us/podcast/unit-economics/id1856362735?i=1000793637451",
    youtube: "https://youtu.be/UryCsPTJ-Sg",
  });
  assert.deepEqual(
    options.map((option) => option.key),
    ["spotify", "youtube", "apple"]
  );
  assert.equal(
    options[0].src,
    "https://open.spotify.com/embed/episode/6DG2MmMkiAbGy15qZYzY64?utm_source=generator&theme=0"
  );
  assert.equal(
    options[2].src,
    "https://embed.podcasts.apple.com/us/podcast/unit-economics/id1856362735?i=1000793637451"
  );
  assert.equal(
    options[1].src,
    "https://www.youtube-nocookie.com/embed/UryCsPTJ-Sg"
  );
  assert.equal(
    appleEmbedSrc("https://podcasts.apple.com/us/podcast/unit-economics/id1856362735"),
    null
  );
  assert.deepEqual(
    listenOptions({
      youtube: "https://www.youtube.com/@TheUnitEconomicsPodcast",
      spotify: "https://open.spotify.com/show/6uN9t3y2TvEkiYFZfl317F",
      apple: "https://podcasts.apple.com/us/podcast/unit-economics/id1856362735",
    }),
    []
  );
});

test("website links gain a protocol and keep an existing one", () => {
  assert.equal(normalizeWebsite("mikeyspies.com"), "https://mikeyspies.com");
  assert.equal(
    normalizeWebsite("https://www.tofugosnacks.com/"),
    "https://www.tofugosnacks.com/"
  );
  assert.equal(normalizeWebsite(""), null);
  assert.equal(websiteLabel("https://www.tofugosnacks.com/"), "tofugosnacks.com");
});

test("related episodes are the same category, excluding the current one", () => {
  const episodes = [
    { slug: "a", category: "Food & Beverage", published: true },
    { slug: "b", category: "Food & Beverage", published: true },
    { slug: "c", category: "Logistics", published: true },
    { slug: "d", category: "Food & Beverage", published: true },
    { slug: "e", category: "Food & Beverage", published: true },
    { slug: "draft", category: "Food & Beverage", published: false },
  ];
  const related = relatedEpisodes(episodes, episodes[0], 3);
  assert.deepEqual(
    related.map((episode) => episode.slug),
    ["b", "d", "e"]
  );
});

function note(slug, category, text, extra = {}) {
  return {
    slug,
    category,
    title: text,
    brand: slug,
    desc: text,
    descriptionParagraphs: [text],
    published: true,
    ...extra,
  };
}

test("same-category episodes are ordered by similarity, then other categories fill", () => {
  const episodes = [
    note("self", "Food & Beverage", "sourdough bakery wholesale crumb"),
    note("same-weak", "Food & Beverage", "warehouse pallets freight lanes"),
    note("same-strong", "Food & Beverage", "sourdough bakery crumb loaf"),
    note("other-strong", "Logistics", "sourdough bakery wholesale crumb loaf"),
    note("draft", "Food & Beverage", "sourdough bakery crumb", { published: false }),
  ];
  const related = relatedEpisodes(episodes, episodes[0], 3);
  assert.deepEqual(
    related.map((episode) => episode.slug),
    ["same-strong", "same-weak", "other-strong"]
  );
  assert.equal(related.some((episode) => episode.slug === "self"), false);
  assert.equal(new Set(related.map((episode) => episode.slug)).size, related.length);
});

test("a unique category is filled with the most similar other episodes", () => {
  const episodes = [
    note("self", "Jewelry", "heirloom gold rings casting"),
    note("close", "Apparel", "heirloom gold rings"),
    note("also", "Art & Design", "casting gold jewelry"),
    note("far", "Logistics", "warehouse pallets freight"),
  ];
  const related = relatedEpisodes(episodes, episodes[0], 3);
  assert.deepEqual(
    related.map((episode) => episode.slug),
    ["close", "also", "far"]
  );
});

test("pins come first, then mentions by count, then similarity", () => {
  const episodes = [
    note("self", "Venture Capital", "venture fund founders"),
    note("pinned-last", "Food & Beverage", "warehouse pallets freight"),
    note("pinned-first", "Venture Capital", "venture fund founders"),
    note("mentioned-high", "Apparel", "unrelated cloth"),
    note("mentioned-low", "Media", "unrelated press"),
    note("similar", "Venture Capital", "venture fund founders operators"),
    note("draft", "Venture Capital", "venture fund founders", { published: false }),
  ];
  const related = relatedEpisodes(episodes, episodes[0], 3, {
    overrides: {
      self: ["pinned-first", "missing-slug", "self", "pinned-last", "pinned-first"],
    },
    mentions: {
      self: [
        { slug: "mentioned-low", count: 1 },
        { slug: "mentioned-high", count: 4 },
        { slug: "pinned-first", count: 9 },
        { slug: "draft", count: 8 },
        { slug: "not-an-episode", count: 3 },
      ],
    },
  });
  assert.deepEqual(
    related.map((episode) => episode.slug),
    ["pinned-first", "pinned-last", "mentioned-high"]
  );
});

test("a missing or partial mentions entry falls through to similarity", () => {
  const episodes = [
    note("self", "Jewelry", "heirloom gold rings"),
    note("close", "Apparel", "heirloom gold rings"),
    note("other", "Food & Beverage", "sourdough bakery"),
  ];
  const related = relatedEpisodes(episodes, episodes[0], 3, {
    overrides: {},
    mentions: { "someone-else": [{ slug: "other", count: 5 }] },
  });
  assert.equal(related[0].slug, "close");
  assert.equal(related.some((episode) => episode.slug === "self"), false);
});

test("incoming mentions count, and an equal count prefers the outgoing mention", () => {
  const episodes = [
    note("self", "Food & Beverage", "alpha"),
    note("outgoing-one", "Media", "beta"),
    note("incoming-one", "Media", "gamma"),
    note("incoming-many", "Apparel", "delta"),
    note("both", "Logistics", "epsilon"),
  ];
  const related = relatedEpisodes(episodes, episodes[0], 3, {
    mentions: {
      self: [
        { slug: "outgoing-one", count: 1 },
        { slug: "both", count: 1 },
      ],
      "incoming-one": [{ slug: "self", count: 1 }],
      "incoming-many": [{ slug: "self", count: 3 }],
      both: [{ slug: "self", count: 1 }],
    },
  });
  assert.deepEqual(
    related.map((episode) => episode.slug),
    ["incoming-many", "both", "outgoing-one"]
  );
});

test("equal mention counts are a stable slug order", () => {
  const episodes = [
    note("self", "Food & Beverage", "alpha"),
    note("b", "Media", "beta"),
    note("a", "Media", "gamma"),
  ];
  const related = relatedEpisodes(episodes, episodes[0], 2, {
    mentions: {
      self: [
        { slug: "b", count: 2 },
        { slug: "a", count: 2 },
      ],
    },
  });
  assert.deepEqual(
    related.map((episode) => episode.slug),
    ["a", "b"]
  );
});

test("equal similarity is a stable slug order", () => {
  const episodes = [
    note("self", "Food & Beverage", "alpha beta gamma"),
    note("b", "Food & Beverage", "alpha beta gamma"),
    note("a", "Food & Beverage", "alpha beta gamma"),
  ];
  const once = relatedEpisodes(episodes, episodes[0], 2).map((episode) => episode.slug);
  const twice = relatedEpisodes(episodes, episodes[0], 2).map((episode) => episode.slug);
  assert.deepEqual(once, ["a", "b"]);
  assert.deepEqual(twice, once);
});

test("great circle pins are seeded and mentions are optional", () => {
  const overrides = require("../data/related-overrides.json");
  assert.deepEqual(overrides["great-circle-ventures-jacob-afriat"], [
    "springdale-ventures-dan-graham-mollye-santulli",
    "one-trick-pony-lucy-dana",
    "alecs-ice-cream-alec-jaffe",
  ]);

  const fs = require("fs");
  const os = require("os");
  const path = require("path");
  const { loadRelatedSources } = require("../src/lib/relatedSources");
  const sources = loadRelatedSources();
  assert.deepEqual(
    sources.overrides["great-circle-ventures-jacob-afriat"],
    overrides["great-circle-ventures-jacob-afriat"]
  );

  const missing = loadRelatedSources({
    mentions: path.join(os.tmpdir(), "uepod-mentions-missing.json"),
  });
  assert.deepEqual(missing.mentions, {});

  const brokenPath = path.join(os.tmpdir(), "uepod-mentions-broken.json");
  fs.writeFileSync(brokenPath, "{");
  const broken = loadRelatedSources({ mentions: brokenPath });
  assert.deepEqual(broken.mentions, {});
  fs.unlinkSync(brokenPath);
});

test("committed mentions keep both directions and pins still lead", () => {
  const mentions = require("../data/episode-mentions.json");
  const overrides = require("../data/related-overrides.json");
  let pairs = 0;
  for (const rows of Object.values(mentions)) {
    assert.equal(Array.isArray(rows), true);
    pairs += rows.length;
  }
  assert.equal(pairs, 25);

  const catalog = [
    note("great-circle-ventures-jacob-afriat", "Venture Capital", "venture fund"),
    note("springdale-ventures-dan-graham-mollye-santulli", "Venture Capital", "venture fund"),
    note("one-trick-pony-lucy-dana", "Food & Beverage", "snack bar"),
    note("alecs-ice-cream-alec-jaffe", "Food & Beverage", "ice cream"),
    note("honey-dept-noah-phillips", "Food & Beverage", "honey"),
    note("laurels-coffee-isabel-washington", "Food & Beverage", "coffee"),
    note("lotties-meats-chelsey-cassie-maschhoff", "Food & Beverage", "meat"),
    note("sourmilk-kiki-couchman-elan-halpern", "Food & Beverage", "milk"),
  ];
  const bySlug = Object.fromEntries(catalog.map((episode) => [episode.slug, episode]));

  assert.deepEqual(
    relatedEpisodes(catalog, bySlug["great-circle-ventures-jacob-afriat"], 3, {
      overrides,
      mentions,
    }).map((episode) => episode.slug),
    overrides["great-circle-ventures-jacob-afriat"]
  );

  assert.deepEqual(
    relatedEpisodes(catalog, bySlug["one-trick-pony-lucy-dana"], 3, {
      mentions,
    }).map((episode) => episode.slug),
    [
      "honey-dept-noah-phillips",
      "great-circle-ventures-jacob-afriat",
      "laurels-coffee-isabel-washington",
    ]
  );
});

test("linkedin profile urls are kept and placeholders are dropped", () => {
  assert.equal(
    linkedinProfileUrl("https://www.linkedin.com/in/jane-doe/"),
    "https://www.linkedin.com/in/jane-doe/"
  );
  assert.equal(linkedinProfileUrl("https://www.linkedin.com/feed/#"), null);
  assert.equal(linkedinProfileUrl("javascript:alert(1)"), null);
  assert.equal(linkedinProfileUrl("https://example.com/in/jane"), null);

  const blocks = htmlToBlocks(
    '<p>I sit down with <a href="https://www.linkedin.com/in/jane-doe"><strong>Jane Doe</strong></a>, founder of <a href="https://example.com">Example</a>.</p><p>Second paragraph.</p>'
  );
  assert.equal(blocks[0][1].href, "https://www.linkedin.com/in/jane-doe");
  assert.equal(blocks[0][1].text, "Jane Doe");
  assert.equal(blocks[0][3].href, "https://example.com");
  assert.equal(blocks[0][3].text, "Example");
  assert.equal(blocksToParagraphs(blocks)[1], "Second paragraph.");

  const placeholder = htmlToBlocks(
    '<p>I sit down with <a href="https://www.linkedin.com/feed/#"><strong>Saif</strong></a>.</p>'
  );
  assert.equal(placeholder[0][1].href, "https://www.linkedin.com/feed/#");
  assert.equal(linkedinProfileUrl(placeholder[0][1].href), null);

  const fromSheet = linkGuestName(
    htmlToBlocks("<p>I sit down with Jane Doe, founder.</p>"),
    "Jane Doe",
    "https://www.linkedin.com/in/jane-doe"
  );
  assert.equal(fromSheet[0][1].href, "https://www.linkedin.com/in/jane-doe");
  assert.equal(fromSheet[0][1].text, "Jane Doe");

  const untouched = linkGuestName(blocks, "Jane Doe", "https://www.linkedin.com/in/other");
  assert.equal(untouched[0][1].href, "https://www.linkedin.com/in/jane-doe");
});

test("show notes keep brand and sponsor links in RSS order", () => {
  const html = [
    "<p>Today's episode is a bit more personal than the average.</p>",
    '<p>In it, I sit down with my uncle, <a href="https://www.linkedin.com/in/daveackert"><strong>Dave Ackert</strong></a>, founder of <a href="https://maplecraftfoods.com/"><strong>Maple Craft Foods</strong></a>.</p>',
    "<p><br></p>",
    '<p>This episode is brought to you in part by <a href="https://www.rho.co/"><strong>Rho</strong></a>, a paid partner of the show. Open an account at <a href="https://uepod.com/rho"><strong>uepod.com/rho</strong></a>. Terms apply.</p>',
    '<p>This episode is also brought to you in part by <a href="https://runway.com/"><strong>Runway</strong></a>. Go to <a href="https://uepod.com/runway"><strong>uepod.com/runway</strong></a>. Terms apply.</p>',
  ].join("");
  const blocks = htmlToBlocks(html);
  assert.equal(blocks.length, 4);
  assert.deepEqual(
    blocks[1].filter((part) => part.href).map((part) => [part.text, part.href]),
    [
      ["Dave Ackert", "https://www.linkedin.com/in/daveackert"],
      ["Maple Craft Foods", "https://maplecraftfoods.com/"],
    ]
  );
  assert.deepEqual(
    blocks[2].filter((part) => part.href).map((part) => [part.text, part.href]),
    [
      ["Rho", "https://www.rho.co/"],
      ["uepod.com/rho", "https://uepod.com/rho"],
    ]
  );
  assert.deepEqual(
    blocks[3].filter((part) => part.href).map((part) => [part.text, part.href]),
    [
      ["Runway", "https://runway.com/"],
      ["uepod.com/runway", "https://uepod.com/runway"],
    ]
  );
  assert.match(blocksToParagraphs(blocks)[2], /^This episode is brought to you in part by Rho/);
  assert.match(blocksToParagraphs(blocks)[3], /^This episode is also brought to you/);
});

test("scheme-less show-note links gain https and unsafe hrefs are dropped", () => {
  const blocks = htmlToBlocks(
    [
      '<p>Co-founder of <a href="wa-chaa.com/"><strong>Wa-Chaa!</strong></a> and <a href="runway.com" target="_blank" rel="noopener noreferer"><strong>Runway</strong></a>.</p>',
      '<p>Also <a href="http://gob.earth/">GOB</a>, <a href="javascript:alert(1)">nope</a>, and <a href="">Yardsale</a>.</p>',
    ].join("")
  );
  assert.deepEqual(
    blocks[0].filter((part) => part.href).map((part) => part.href),
    ["https://wa-chaa.com/", "https://runway.com"]
  );
  assert.equal(blocks[1].find((part) => part.text === "GOB").href, "http://gob.earth/");
  assert.equal(blocks[1].find((part) => part.text === "nope").href, undefined);
  assert.equal(blocks[1].find((part) => part.text === "Yardsale").href, undefined);
  assert.match(blocksToParagraphs(blocks)[1], /nope/);
  assert.match(blocksToParagraphs(blocks)[1], /Yardsale/);
});

test("JSON-LD uses the full-color artwork, guest, and series", () => {
  const image = "https://cdn.example/mikey.jpg";
  const episode = {
    slug: "mikeys-pies-mikey-deegan",
    title: "[Mikey's Pies] Mikey Deegan",
    brand: "Mikey's Pies",
    guest: "Mikey Deegan",
    desc: "Short description.",
    descriptionParagraphs: ["Full show notes."],
    isoDate: "2026-10-07T10:00:00.000Z",
    durationIso: "PT48M",
    id: 65,
    image,
    audioUrl: "https://example.com/ep.mp3",
    audioType: "audio/mpeg",
    published: true,
  };

  assert.equal(artworkAlt(episode), "Episode artwork for Mikey's Pies with Mikey Deegan");
  const card = `https://uepod.com/api/og/${episode.slug}?v=`;
  assert.equal(shareImage(episode).startsWith(card), true);
  assert.equal(shareTwitterImage(episode), shareImage(episode));
  assert.equal(shareImage({}), FALLBACK_SHARE_IMAGE);
  assert.equal(shareTwitterImage({}), FALLBACK_TWITTER_IMAGE);
  const meta = shareImageMeta(episode);
  assert.equal(meta.url, shareImage(episode));
  assert.equal(meta.width, 1200);
  assert.equal(meta.height, 630);
  assert.equal(meta.type, "image/jpeg");
  assert.deepEqual(shareImageMeta({}), {
    url: FALLBACK_SHARE_IMAGE,
    width: 2400,
    height: 1260,
    type: "image/png",
  });

  const json = buildEpisodeJsonLd(episode);
  assert.equal(json["@type"], "PodcastEpisode");
  assert.equal(json.image, image);
  assert.equal(json.actor.name, "Mikey Deegan");
  assert.equal(json.datePublished, "2026-10-07T10:00:00.000Z");
  assert.equal(json.partOfSeries["@type"], "PodcastSeries");
  assert.equal(json.partOfSeries.name, "Unit Economics");
  assert.equal(json.episodeNumber, 65);
  assert.equal(json.url, "https://uepod.com/episodes/mikeys-pies-mikey-deegan");
  assert.equal(JSON.stringify(json).includes("grayscale"), false);
});

test("episode icon links run Spotify, YouTube, Apple, Substack and skip fallbacks", () => {
  const { episodeIconLinks } = require("../src/lib/episodePage");
  const { substackUrlFor } = require("../src/lib/substackLinks");
  const links = episodeIconLinks({
    spotify: "https://open.spotify.com/episode/6DG2MmMkiAbGy15qZYzY64",
    apple:
      "https://podcasts.apple.com/us/podcast/unit-economics/id1856362735?i=1000793637451",
    youtube: "https://youtu.be/UryCsPTJ-Sg",
    substack: "https://uepod.substack.com/p/maple-craft-foods-dave-ackert",
  });
  assert.deepEqual(
    links.map((link) => link.key),
    ["spotify", "youtube", "apple", "substack"]
  );
  assert.deepEqual(
    episodeIconLinks({
      spotify: "https://open.spotify.com/episode/6DG2MmMkiAbGy15qZYzY64",
    }).map((link) => link.key),
    ["spotify"]
  );
  assert.equal(
    substackUrlFor("maple-craft-foods-dave-ackert"),
    "https://uepod.substack.com/p/maple-craft-foods-dave-ackert"
  );
  assert.equal(substackUrlFor("no-such-episode"), null);
  assert.equal(substackUrlFor(""), null);
  assert.equal(
    substackUrlFor(
      "brand-new-episode",
      "https://uepod.substack.com/p/brand-new-episode"
    ),
    "https://uepod.substack.com/p/brand-new-episode"
  );
  assert.equal(substackUrlFor("brand-new-episode"), null);
  assert.equal(
    substackUrlFor("tuneshine-tobias-butler"),
    "https://uepod.substack.com/p/tuneshine-tobias-butler"
  );
});

test("episode pages keep the sheet-resolved Substack URL", () => {
  const fs = require("fs");
  const path = require("path");
  const src = fs.readFileSync(
    path.join(__dirname, "../pages/episodes/[slug].js"),
    "utf8"
  );
  assert.doesNotMatch(src, /substack:\s*substackUrlFor\(episode\.slug\)/);
  assert.match(src, /JSON\.parse\(JSON\.stringify\(episode\)\)/);
});
