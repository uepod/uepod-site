/**
 * Start Here topic tabs. Episode rows still come from fetchEpisodes(); this
 * file stores the approved copy, URL state, and recommended slugs.
 */

const START_HERE_PATH = "/start-here";
const SHOW_ALL_TOPIC = "all";
const SHOW_ALL_LABEL = "Show all 7";
const HIDE_ALL_LABEL = "Hide all 7";
const FROM_NAME = "Start Here";

const TOPICS = [
  {
    id: "hardware",
    title: "Phones, robots, and clocks",
    subtitle: "Three founders building connected hardware.",
    episodes: [
      {
        slug: "light-joe-hollier",
        blurb:
          "Joe and his co-founder Kaiwei designed the Light Phone to be used as little as possible, with hard lines against a browser, social media, news, or email.",
      },
      {
        slug: "matic-robots-mehul-nariyawala",
        blurb:
          "Mehul spent seven years getting Matic's robot vacuum to market, building it around cameras, and assembling it in Mountain View, CA.",
      },
      {
        slug: "loftie-matt-hassett",
        blurb:
          "Matt walks through tariffs that reached 180% on one Loftie product, and how Shopify sales went from single digits to a high majority outside the US in 2025.",
      },
    ],
  },
  {
    id: "design",
    title: "Boards, ski poles, and coffee machines",
    subtitle: "Three founders who sweated the design of a physical product.",
    episodes: [
      {
        slug: "almond-surfboards-dave-allee",
        blurb:
          "Dave launched the R-Series, a made-in-USA, 100% recyclable foam surfboard priced at about 40% of a custom board, and it became Almond's most important product category.",
      },
      {
        slug: "yardsale-cristina-ashbaugh",
        blurb:
          "Cristina and her co-founder Kelly started Yardsale with magnetic ski poles that cost about $45 to $50 to make, and she explains why putting magnets in an injection-molded handle was so hard.",
      },
      {
        slug: "terra-kaffe-sahand-dilmaghani",
        blurb:
          "Sahand bootstrapped Terra Kaffe for its first one and a half to two years and iterated on prototypes like a software sprint.",
      },
    ],
  },
  {
    id: "distribution",
    title: "Pickup drops and coffee shops",
    subtitle:
      "Two founders who found unusual ways to get their product to customers.",
    episodes: [
      {
        slug: "sourmilk-kiki-couchman-elan-halpern",
        blurb:
          "Kiki and Elan sold yogurt through scheduled in-person pickups across New York City, moving 8,000 yogurts during the summer of 2025.",
      },
      {
        slug: "yardsale-cristina-ashbaugh",
        blurb:
          "Cristina and her co-founder Kelly opened Double Black, a coffee shop and retail space in San Francisco, where about 2% of coffee customers go on to buy a Yardsale product.",
      },
    ],
  },
  {
    id: "pricing",
    title: "New markets and pricing strategies",
    subtitle:
      "Three founders who grew by opening new markets or rethinking price.",
    episodes: [
      {
        slug: "loftie-matt-hassett",
        blurb:
          'Matt describes pushing into international markets out of necessity, and says the advice he learned in school, "to start with the biggest market first," has changed.',
      },
      {
        slug: "terra-kaffe-sahand-dilmaghani",
        blurb:
          "Sahand launched Demi, a smaller and lower-priced espresso machine, and says the flagship TK-02 is selling faster as a result.",
      },
      {
        slug: "almond-surfboards-dave-allee",
        blurb:
          "Dave launched the R-Series, a 100% recyclable foam surfboard priced at about 40% of a custom board, and it became the biggest part of Almond's business by revenue.",
      },
    ],
  },
];

function firstQueryValue(value) {
  if (Array.isArray(value)) return String(value[0] || "");
  return String(value || "");
}

function normalizeTopic(value) {
  const topic = firstQueryValue(value).toLowerCase();
  if (topic === SHOW_ALL_TOPIC) return SHOW_ALL_TOPIC;
  return TOPICS.some((item) => item.id === topic) ? topic : "";
}

function topicHref(topic) {
  const id = normalizeTopic(topic);
  return id ? `${START_HERE_PATH}?topic=${id}` : START_HERE_PATH;
}

function topicFromPath(topic) {
  return topicHref(topic);
}

function episodeCountLabel(count) {
  return `${count} EPISODE${count === 1 ? "" : "S"}`;
}

function episodesBySlug(episodes) {
  return new Map(
    (episodes || [])
      .filter((episode) => episode && episode.slug)
      .map((episode) => [episode.slug, episode])
  );
}

function resolveTopics(episodes) {
  const bySlug = episodesBySlug(episodes);
  return TOPICS.map((topic) => ({
    ...topic,
    episodes: topic.episodes
      .map((item) => {
        const episode = bySlug.get(item.slug);
        if (!episode) return null;
        return { ...episode, hook: item.blurb };
      })
      .filter(Boolean),
  }));
}

function topicCopy() {
  return [
    SHOW_ALL_LABEL,
    HIDE_ALL_LABEL,
    ...TOPICS.flatMap((topic) => [
      topic.title,
      topic.subtitle,
      episodeCountLabel(topic.episodes.length),
      ...topic.episodes.map((episode) => episode.blurb),
    ]),
  ];
}

function topicSlugs() {
  return [
    ...new Set(
      TOPICS.flatMap((topic) => topic.episodes.map((episode) => episode.slug))
    ),
  ];
}

module.exports = {
  START_HERE_PATH,
  SHOW_ALL_TOPIC,
  SHOW_ALL_LABEL,
  HIDE_ALL_LABEL,
  FROM_NAME,
  TOPICS,
  normalizeTopic,
  topicHref,
  topicFromPath,
  episodeCountLabel,
  resolveTopics,
  topicCopy,
  topicSlugs,
};
