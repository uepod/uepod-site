/**
 * Editorial lists for new listeners: the Start Here set and the curated
 * playlists. Episode rows still come from fetchEpisodes(); this file only
 * stores the order, the Start Here hooks, and the playlist copy.
 */

const START_HERE_INTRO =
  "These seven episodes are the fastest way to get a feel for Unit Economics. Each conversation follows a founder through the product, pricing, distribution, and growth decisions behind the business.";

const START_HERE = [
  {
    slug: "terra-kaffe-sahand-dilmaghani",
    hook: "Bootstrapping connected espresso hardware like software, launching a lower-priced SKU that accelerated flagship sales, and building a design-led countertop brand.",
  },
  {
    slug: "almond-surfboards-dave-allee",
    hook: "A bet-the-company launch of a cheaper recyclable surfboard that lifted custom board sales while preserving zero-waste craft.",
  },
  {
    slug: "yardsale-cristina-ashbaugh",
    hook: "Redesigning an overlooked everyday object (ski poles with magnets) and building a profitable coffee shop funnel around it.",
  },
  {
    slug: "light-joe-hollier",
    hook: "Defining a minimalist phone by the features it refuses to include and questioning venture-backed retention dogma.",
  },
  {
    slug: "matic-robots-mehul-nariyawala",
    hook: "First-principles home robotics using cameras and US assembly, backed by patient capital.",
  },
  {
    slug: "loftie-matt-hassett",
    hook: "Navigating 180% tariff math, pivoting to international growth, and challenging the advice to start in the biggest market first.",
  },
  {
    slug: "sourmilk-kiki-couchman-elan-halpern",
    hook: "A creative scheduled-pickup distribution model that moved 8,000 yogurts in a single summer.",
  },
];

const PLAYLISTS_INTRO =
  "Five editorial lists that follow a thread across the archive, from product strategy and hardware to distribution, cannibalization, and brand.";

const PLAYLISTS = [
  {
    slug: "product-and-design-as-strategy",
    title: "Product and Design as Strategy",
    subtitle:
      "Conversations where the product, the design choices, and the constraints of making the thing are the strategy.",
    slugs: [
      "terra-kaffe-sahand-dilmaghani",
      "almond-surfboards-dave-allee",
      "yardsale-cristina-ashbaugh",
      "one-trick-pony-lucy-dana",
      "courier-matt-sims",
      "light-joe-hollier",
    ],
  },
  {
    slug: "hardware-and-physical-objects",
    title: "Hardware and Physical Objects",
    subtitle:
      "Founders building connected devices, phones, robots, clocks, and other objects that have to work in the physical world.",
    slugs: [
      "terra-kaffe-sahand-dilmaghani",
      "light-joe-hollier",
      "matic-robots-mehul-nariyawala",
      "loftie-matt-hassett",
      "yardsale-cristina-ashbaugh",
      "almond-surfboards-dave-allee",
    ],
  },
  {
    slug: "the-cannibalization-bet",
    title: "The Cannibalization Bet",
    subtitle:
      "Founders who launched a cheaper or adjacent offer that could have eaten the original product, and how that bet played out.",
    slugs: [
      "terra-kaffe-sahand-dilmaghani",
      "almond-surfboards-dave-allee",
      "alecs-ice-cream-alec-jaffe",
      "easy-does-it-kellen-roland",
    ],
  },
  {
    slug: "distribution-and-business-model-creativity",
    title: "Distribution and Business Model Creativity",
    subtitle:
      "Conversations about unusual routes to the customer, from scheduled pickup and taprooms to retail, grocery, and new channels.",
    slugs: [
      "sourmilk-kiki-couchman-elan-halpern",
      "seremoni-saif-khawaja",
      "yuzuco-basil-beshkov",
      "terra-kaffe-sahand-dilmaghani",
      "maple-craft-foods-dave-ackert",
      "talea-beer-co-tara-hankinson-and-leann-darland",
    ],
  },
  {
    slug: "brand-as-a-moat",
    title: "Brand as a Moat",
    subtitle:
      "Episodes where the brand, the story, and the customer relationship hold the business together.",
    slugs: [
      "craighill-zach-fried",
      "gob-lauryn-menard",
      "rite-of-way-alex-brands",
      "smearcase-joe-rotondo",
      "what-happened-to-jones-soda",
    ],
  },
];

function episodesBySlug(episodes) {
  return new Map(
    (episodes || [])
      .filter((episode) => episode && episode.slug)
      .map((episode) => [episode.slug, episode])
  );
}

function resolveStartHere(episodes) {
  const bySlug = episodesBySlug(episodes);
  return START_HERE.map((item) => {
    const episode = bySlug.get(item.slug);
    if (!episode) return null;
    return { ...episode, hook: item.hook };
  }).filter(Boolean);
}

function resolvePlaylists(episodes) {
  const bySlug = episodesBySlug(episodes);
  return PLAYLISTS.map((playlist) => ({
    slug: playlist.slug,
    title: playlist.title,
    subtitle: playlist.subtitle,
    episodes: playlist.slugs
      .map((slug) => bySlug.get(slug) || null)
      .filter(Boolean),
  }));
}

function editorialCopy() {
  return [
    START_HERE_INTRO,
    PLAYLISTS_INTRO,
    ...START_HERE.map((item) => item.hook),
    ...PLAYLISTS.flatMap((playlist) => [playlist.title, playlist.subtitle]),
  ];
}

function editorialSlugs() {
  return [
    ...new Set([
      ...START_HERE.map((item) => item.slug),
      ...PLAYLISTS.flatMap((playlist) => playlist.slugs),
    ]),
  ];
}

module.exports = {
  START_HERE,
  START_HERE_INTRO,
  PLAYLISTS,
  PLAYLISTS_INTRO,
  resolveStartHere,
  resolvePlaylists,
  editorialCopy,
  editorialSlugs,
};
