/**
 * Editorial list for new listeners: the Start Here set. Episode rows still
 * come from fetchEpisodes(); this file only stores the order and the hooks.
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

function editorialCopy() {
  return [START_HERE_INTRO, ...START_HERE.map((item) => item.hook)];
}

function editorialSlugs() {
  return [...new Set(START_HERE.map((item) => item.slug))];
}

module.exports = {
  START_HERE,
  START_HERE_INTRO,
  resolveStartHere,
  editorialCopy,
  editorialSlugs,
};
