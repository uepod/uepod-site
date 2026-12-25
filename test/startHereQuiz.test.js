const test = require("node:test");
const assert = require("node:assert/strict");
const {
  QUESTION_ONE,
  QUESTION_TWO_MADE,
  QUESTION_TWO_SOLD,
  RESULTS,
  quizViewFromQuery,
  quizResultPath,
  quizFromPath,
  resultMetaLabel,
  playlistHref,
  wantMoreLabel,
  resolveQuizResults,
  quizCopy,
  quizSlugs,
} = require("../src/lib/startHereQuiz");
const { PLAYLISTS } = require("../src/lib/editorial");

test("quiz questions keep the approved copy and destinations", () => {
  assert.equal(QUESTION_ONE.eyebrow, "Start Here · 01 / 02");
  assert.equal(QUESTION_ONE.heading, "What would you like to learn about?");
  assert.deepEqual(
    QUESTION_ONE.choices.map((choice) => [choice.index, choice.label, choice.href]),
    [
      ["01", "How products get made", "/start-here/quiz?step=made"],
      ["02", "How products get sold", "/start-here/quiz?step=sold"],
    ]
  );

  assert.equal(
    QUESTION_TWO_MADE.eyebrow,
    "Start Here · 02 / 02 · How products get made"
  );
  assert.equal(QUESTION_TWO_MADE.heading, "Which kind of product?");
  assert.deepEqual(
    QUESTION_TWO_MADE.choices.map((choice) => choice.label),
    ["Phones, robots, and clocks", "Boards, ski poles, and coffee machines"]
  );

  assert.equal(
    QUESTION_TWO_SOLD.eyebrow,
    "Start Here · 02 / 02 · How products get sold"
  );
  assert.equal(
    QUESTION_TWO_SOLD.heading,
    "Which route sounds more interesting?"
  );
  assert.deepEqual(
    QUESTION_TWO_SOLD.choices.map((choice) => choice.label),
    ["Pickup drops and coffee shops", "New markets and pricing strategies"]
  );
});

test("quiz results keep the approved titles, blurbs, and playlist anchors", () => {
  assert.equal(RESULTS.A.title, "Phones, robots, and clocks");
  assert.equal(RESULTS.A.subtitle, "Three founders building connected hardware.");
  assert.equal(RESULTS.A.playlistTitle, "Hardware and Physical Objects");
  assert.equal(playlistHref(RESULTS.A), "/playlists#hardware-and-physical-objects");
  assert.deepEqual(
    RESULTS.A.episodes.map((episode) => episode.slug),
    [
      "light-joe-hollier",
      "matic-robots-mehul-nariyawala",
      "loftie-matt-hassett",
    ]
  );
  assert.equal(
    RESULTS.A.episodes[0].blurb,
    "Joe and his co-founder Kaiwei designed the Light Phone to be used as little as possible, with hard lines against a browser, social media, news, or email."
  );

  assert.equal(RESULTS.B.playlistSlug, "product-and-design-as-strategy");
  assert.equal(
    RESULTS.C.subtitle,
    "Two founders who found unusual ways to get their product to customers."
  );
  assert.equal(RESULTS.C.episodes.length, 2);
  assert.equal(
    RESULTS.D.episodes[0].blurb,
    'Matt describes pushing into international markets out of necessity, and says the advice he learned in school, "to start with the biggest market first," has changed.'
  );

  const playlistSlugs = new Set(PLAYLISTS.map((playlist) => playlist.slug));
  for (const result of Object.values(RESULTS)) {
    assert.ok(playlistSlugs.has(result.playlistSlug), result.playlistSlug);
    assert.equal(
      PLAYLISTS.find((playlist) => playlist.slug === result.playlistSlug).title,
      result.playlistTitle
    );
  }
});

test("quiz copy avoids em dashes and en dashes", () => {
  for (const text of quizCopy()) {
    assert.equal(text.includes("\u2014"), false, text);
    assert.equal(text.includes("\u2013"), false, text);
  }
});

test("quiz URL state maps questions, results, Back, and episode return paths", () => {
  assert.equal(quizViewFromQuery({}).kind, "question");
  assert.equal(quizViewFromQuery({}).question.heading, QUESTION_ONE.heading);
  assert.equal(quizViewFromQuery({ step: "made" }).question, QUESTION_TWO_MADE);
  assert.equal(quizViewFromQuery({ step: "sold" }).question, QUESTION_TWO_SOLD);
  assert.equal(quizViewFromQuery({ pick: "A" }).pick, "A");
  assert.equal(quizViewFromQuery({ pick: "d" }).pick, "D");
  assert.equal(quizViewFromQuery({ pick: "Z" }).question.heading, QUESTION_ONE.heading);

  assert.equal(quizFromPath({}), "/start-here/quiz");
  assert.equal(quizFromPath({ step: "made" }), "/start-here/quiz?step=made");
  assert.equal(quizResultPath("C"), "/start-here/quiz?pick=C");
  assert.equal(quizFromPath({ pick: "B" }), "/start-here/quiz?pick=B");
  assert.equal(RESULTS.A.backHref, "/start-here/quiz?step=made");
  assert.equal(RESULTS.C.backHref, "/start-here/quiz?step=sold");
  assert.equal(
    resultMetaLabel(RESULTS.A),
    "3 picks · How products get made / Phones, robots, and clocks"
  );
  assert.equal(
    resultMetaLabel(RESULTS.C),
    "2 picks · How products get sold / Pickup drops and coffee shops"
  );
  assert.equal(
    wantMoreLabel(RESULTS.D),
    "Want more? The Cannibalization Bet →"
  );
});

test("resolveQuizResults keeps blurbs and drops missing episodes", () => {
  const episodes = [
    { slug: "light-joe-hollier", brand: "Light", id: 20 },
    { slug: "loftie-matt-hassett", brand: "Loftie", id: 30 },
  ];
  const resolved = resolveQuizResults(episodes);
  assert.deepEqual(
    resolved.A.episodes.map((episode) => episode.slug),
    ["light-joe-hollier", "loftie-matt-hassett"]
  );
  assert.equal(resolved.A.episodes[0].hook, RESULTS.A.episodes[0].blurb);
  assert.equal(resolved.C.episodes.length, 0);
  assert.ok(quizSlugs().includes("sourmilk-kiki-couchman-elan-halpern"));
});
