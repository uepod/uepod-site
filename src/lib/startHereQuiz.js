/**
 * Start Here quiz: two questions, four result sets. Episode rows still come
 * from fetchEpisodes(); this file stores the approved copy, the URL state,
 * and the recommended slugs.
 */

const QUIZ_PATH = "/start-here/quiz";

const QUESTION_ONE = {
  eyebrow: "Start Here · 01 / 02",
  heading: "What would you like to learn about?",
  choices: [
    {
      index: "01",
      label: "How products get made",
      href: `${QUIZ_PATH}?step=made`,
    },
    {
      index: "02",
      label: "How products get sold",
      href: `${QUIZ_PATH}?step=sold`,
    },
  ],
};

const QUESTION_TWO_MADE = {
  eyebrow: "Start Here · 02 / 02 · How products get made",
  heading: "Which kind of product?",
  backHref: QUIZ_PATH,
  choices: [
    {
      index: "01",
      label: "Phones, robots, and clocks",
      href: `${QUIZ_PATH}?pick=A`,
    },
    {
      index: "02",
      label: "Boards, ski poles, and coffee machines",
      href: `${QUIZ_PATH}?pick=B`,
    },
  ],
};

const QUESTION_TWO_SOLD = {
  eyebrow: "Start Here · 02 / 02 · How products get sold",
  heading: "Which route sounds more interesting?",
  backHref: QUIZ_PATH,
  choices: [
    {
      index: "01",
      label: "Pickup drops and coffee shops",
      href: `${QUIZ_PATH}?pick=C`,
    },
    {
      index: "02",
      label: "New markets and pricing strategies",
      href: `${QUIZ_PATH}?pick=D`,
    },
  ],
};

const RESULTS = {
  A: {
    pick: "A",
    title: "Phones, robots, and clocks",
    subtitle: "Three founders building connected hardware.",
    q1: "How products get made",
    q2: "Phones, robots, and clocks",
    backHref: `${QUIZ_PATH}?step=made`,
    playlistTitle: "Hardware and Physical Objects",
    playlistSlug: "hardware-and-physical-objects",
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
  B: {
    pick: "B",
    title: "Boards, ski poles, and coffee machines",
    subtitle:
      "Three founders who sweated the design of a physical product.",
    q1: "How products get made",
    q2: "Boards, ski poles, and coffee machines",
    backHref: `${QUIZ_PATH}?step=made`,
    playlistTitle: "Product and Design as Strategy",
    playlistSlug: "product-and-design-as-strategy",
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
  C: {
    pick: "C",
    title: "Pickup drops and coffee shops",
    subtitle:
      "Two founders who found unusual ways to get their product to customers.",
    q1: "How products get sold",
    q2: "Pickup drops and coffee shops",
    backHref: `${QUIZ_PATH}?step=sold`,
    playlistTitle: "Distribution and Business Model Creativity",
    playlistSlug: "distribution-and-business-model-creativity",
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
  D: {
    pick: "D",
    title: "New markets and pricing strategies",
    subtitle:
      "Three founders who grew by opening new markets or rethinking price.",
    q1: "How products get sold",
    q2: "New markets and pricing strategies",
    backHref: `${QUIZ_PATH}?step=sold`,
    playlistTitle: "The Cannibalization Bet",
    playlistSlug: "the-cannibalization-bet",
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
};

const SHOW_ALL_LABEL = "Or just show all 7 →";
const SEE_ALL_LABEL = "See all 7 →";
const START_OVER_LABEL = "Start over";
const BACK_LABEL = "← Back";
const QUIZ_FROM_NAME = "Start Here";

function firstQueryValue(value) {
  if (Array.isArray(value)) return String(value[0] || "");
  return String(value || "");
}

function quizViewFromQuery(query = {}) {
  const pick = firstQueryValue(query.pick).toUpperCase();
  if (RESULTS[pick]) {
    return { kind: "result", pick, result: RESULTS[pick] };
  }
  const step = firstQueryValue(query.step);
  if (step === "made") {
    return { kind: "question", question: QUESTION_TWO_MADE };
  }
  if (step === "sold") {
    return { kind: "question", question: QUESTION_TWO_SOLD };
  }
  return { kind: "question", question: QUESTION_ONE };
}

function quizResultPath(pick) {
  const key = String(pick || "").toUpperCase();
  if (!RESULTS[key]) return QUIZ_PATH;
  return `${QUIZ_PATH}?pick=${key}`;
}

function quizFromPath(query = {}) {
  const view = quizViewFromQuery(query);
  if (view.kind === "result") return quizResultPath(view.pick);
  if (view.question === QUESTION_TWO_MADE) return `${QUIZ_PATH}?step=made`;
  if (view.question === QUESTION_TWO_SOLD) return `${QUIZ_PATH}?step=sold`;
  return QUIZ_PATH;
}

function resultMetaLabel(result) {
  const count = result.episodes.length;
  return `${count} picks · ${result.q1} / ${result.q2}`;
}

function playlistHref(result) {
  return `/playlists#${result.playlistSlug}`;
}

function wantMoreLabel(result) {
  return `Want more? ${result.playlistTitle} →`;
}

function episodesBySlug(episodes) {
  return new Map(
    (episodes || [])
      .filter((episode) => episode && episode.slug)
      .map((episode) => [episode.slug, episode])
  );
}

function resolveQuizResults(episodes) {
  const bySlug = episodesBySlug(episodes);
  const resolved = {};
  for (const [pick, result] of Object.entries(RESULTS)) {
    resolved[pick] = {
      ...result,
      episodes: result.episodes
        .map((item) => {
          const episode = bySlug.get(item.slug);
          if (!episode) return null;
          return { ...episode, hook: item.blurb };
        })
        .filter(Boolean),
    };
  }
  return resolved;
}

function quizCopy() {
  const questions = [QUESTION_ONE, QUESTION_TWO_MADE, QUESTION_TWO_SOLD];
  return [
    SHOW_ALL_LABEL,
    SEE_ALL_LABEL,
    START_OVER_LABEL,
    BACK_LABEL,
    ...questions.flatMap((question) => [
      question.eyebrow,
      question.heading,
      ...question.choices.flatMap((choice) => [choice.index, choice.label]),
    ]),
    ...Object.values(RESULTS).flatMap((result) => [
      result.title,
      result.subtitle,
      result.q1,
      result.q2,
      result.playlistTitle,
      resultMetaLabel(result),
      wantMoreLabel(result),
      ...result.episodes.map((episode) => episode.blurb),
    ]),
  ];
}

function quizSlugs() {
  return [
    ...new Set(
      Object.values(RESULTS).flatMap((result) =>
        result.episodes.map((episode) => episode.slug)
      )
    ),
  ];
}

module.exports = {
  QUIZ_PATH,
  QUESTION_ONE,
  QUESTION_TWO_MADE,
  QUESTION_TWO_SOLD,
  RESULTS,
  SHOW_ALL_LABEL,
  SEE_ALL_LABEL,
  START_OVER_LABEL,
  BACK_LABEL,
  QUIZ_FROM_NAME,
  quizViewFromQuery,
  quizResultPath,
  quizFromPath,
  resultMetaLabel,
  playlistHref,
  wantMoreLabel,
  resolveQuizResults,
  quizCopy,
  quizSlugs,
};
