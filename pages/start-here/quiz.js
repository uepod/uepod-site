import { useRouter } from "next/router";
import SiteChrome from "../../src/components/SiteChrome";
import EpisodeRow from "../../src/components/EpisodeRow";
import EditorialHead from "../../src/components/EditorialHead";
import { fetchEpisodes } from "../../src/lib/fetchEpisodes";
import { guestLogo } from "../../src/lib/guestLogos";
import { warnMissingEpisodeAssets } from "../../src/lib/episodeAssets";
import {
  QUIZ_PATH,
  SHOW_ALL_LABEL,
  SEE_ALL_LABEL,
  START_OVER_LABEL,
  BACK_LABEL,
  QUIZ_FROM_NAME,
  quizViewFromQuery,
  quizFromPath,
  resultMetaLabel,
  playlistHref,
  wantMoreLabel,
  resolveQuizResults,
} from "../../src/lib/startHereQuiz";

const TITLE = "Start Here Quiz | Unit Economics";
const DESCRIPTION =
  "Answer two questions to get a short list of Unit Economics episodes.";

function queryFromRouter(router, initialQuery) {
  if (router.isReady) return router.query || {};
  return initialQuery || {};
}

function shouldClientNavigate(event) {
  return !(
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

function QuizLink({ href, className, children, router }) {
  return (
    <a
      className={className}
      href={href}
      onClick={(event) => {
        if (!shouldClientNavigate(event)) return;
        event.preventDefault();
        router.push(href);
      }}
    >
      {children}
    </a>
  );
}

function QuizChoice({ choice, router }) {
  return (
    <QuizLink href={choice.href} className="quiz-choice" router={router}>
      <span className="quiz-choice-index">{choice.index}</span>
      <span className="quiz-choice-label">{choice.label}</span>
      <span className="quiz-choice-arrow" aria-hidden="true">
        →
      </span>
    </QuizLink>
  );
}

export default function StartHereQuizPage({ results, initialQuery }) {
  const router = useRouter();
  const query = queryFromRouter(router, initialQuery);
  const view = quizViewFromQuery(query);
  const fromPath = quizFromPath(query);

  return (
    <>
      <EditorialHead title={TITLE} description={DESCRIPTION} path={QUIZ_PATH} />
      <SiteChrome>
        <article className="content-section editorial-page quiz-page">
          {view.kind === "question" ? (
            <>
              <div className="quiz-toolbar">
                <p className="quiz-kicker">{view.question.eyebrow}</p>
                {view.question.backHref ? (
                  <QuizLink
                    href={view.question.backHref}
                    className="quiz-quiet-link"
                    router={router}
                  >
                    {BACK_LABEL}
                  </QuizLink>
                ) : null}
              </div>
              <h1>{view.question.heading}</h1>
              <div className="quiz-choices">
                {view.question.choices.map((choice) => (
                  <QuizChoice
                    key={choice.href}
                    choice={choice}
                    router={router}
                  />
                ))}
              </div>
              <p className="quiz-footer-link">
                <a href="/start-here">{SHOW_ALL_LABEL}</a>
              </p>
            </>
          ) : (
            <>
              <div className="quiz-toolbar">
                <p className="quiz-kicker">{resultMetaLabel(view.result)}</p>
                <div className="quiz-toolbar-actions">
                  <QuizLink
                    href={view.result.backHref}
                    className="quiz-quiet-link"
                    router={router}
                  >
                    {BACK_LABEL}
                  </QuizLink>
                  <QuizLink
                    href={QUIZ_PATH}
                    className="quiz-quiet-link"
                    router={router}
                  >
                    {START_OVER_LABEL}
                  </QuizLink>
                </div>
              </div>
              <h1>{view.result.title}</h1>
              <p className="editorial-intro">{view.result.subtitle}</p>

              {(results[view.pick] || view.result).episodes.map(
                (episode, index) => (
                  <EpisodeRow
                    key={episode.slug}
                    ep={episode}
                    index={index}
                    hook={episode.hook}
                    fromPath={fromPath}
                    fromName={QUIZ_FROM_NAME}
                  />
                )
              )}

              <p className="quiz-result-links">
                <a href={playlistHref(view.result)}>
                  {wantMoreLabel(view.result)}
                </a>
                <a href="/start-here">{SEE_ALL_LABEL}</a>
              </p>
            </>
          )}
        </article>
      </SiteChrome>
    </>
  );
}

export async function getServerSideProps({ query }) {
  const episodes = await fetchEpisodes().catch((err) => {
    if (err.sheetUnavailable) throw err;
    console.error("Start Here quiz episode fetch failed:", err.message);
    return [];
  });

  warnMissingEpisodeAssets(episodes, (slug) => Boolean(guestLogo(slug)));

  return {
    props: {
      results: JSON.parse(JSON.stringify(resolveQuizResults(episodes))),
      initialQuery: {
        step: typeof query.step === "string" ? query.step : "",
        pick: typeof query.pick === "string" ? query.pick : "",
      },
    },
  };
}
