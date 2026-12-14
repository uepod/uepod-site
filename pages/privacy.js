import Head from "next/head";
import SiteChrome from "../src/components/SiteChrome";
import { SITE_URL } from "../src/lib/site";

const TITLE = "Privacy | Unit Economics";
const DESCRIPTION =
  "How Unit Economics handles visit statistics, hat checkout, and YouTube uploads.";
const CANONICAL = `${SITE_URL}/privacy`;

export default function PrivacyPage() {
  return (
    <>
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={CANONICAL} />
        <meta name="robots" content="index, follow" />

        <meta property="og:type" content="website" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={CANONICAL} />
        <meta property="og:image" content={`${SITE_URL}/og-image.png`} />
        <meta property="og:image:width" content="2400" />
        <meta property="og:image:height" content="1260" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:site_name" content="Unit Economics" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={`${SITE_URL}/twitter-image.png`} />
      </Head>
      <SiteChrome>
        <article className="partners-page privacy-page">
          <div className="privacy-copy">
            <h1>Privacy</h1>
            <p>
              Unit Economics (uepod.com) is a podcast by Josh Stabinsky.
            </p>
            <p className="privacy-updated">Last updated December 14, 2026.</p>

            <h2>What the site collects</h2>
            <p>
              This site does not ask you to create an account. There is no
              newsletter form and no advertising pixel. We don&apos;t sell
              personal data.
            </p>
            <p>
              When tracking is on, two tools record how the site is used.
              Vercel Web Analytics records anonymous page views and listen
              clicks. It does not use cookies, and it does not collect your
              name or email. Google Analytics records page views and clicks,
              including listen links, social links, partner links, navigation,
              and the newsletter subscribe button. It also receives the text
              typed into episode search. Google Analytics uses cookies. A page
              view includes the page address, and can include the query string.
            </p>
            <p>
              You can turn this tracking off on your device by adding
              ?notrack=1 to any page address. Adding ?notrack=0 turns it back
              on. That choice is saved in local storage on your device. With
              tracking off, Google Analytics is not loaded, and Vercel Web
              Analytics events are not sent.
            </p>
            <p>
              The shop sells a hat. Checkout is handled by Stripe, which
              receives your name, email, shipping address, and payment details
              to fulfill orders. Card details never touch our servers. You can
              also email{" "}
              <a href="mailto:hello@uepod.com">hello@uepod.com</a> to place an
              order.
            </p>

            <h2>Third parties</h2>
            <p>
              Episode pages can embed a player from Spotify, YouTube, or Apple
              Podcasts. Only the player you select is loaded. YouTube is
              embedded from youtube-nocookie.com. Those players are governed by
              their own policies.
            </p>
            <p>
              The site links to Substack, Spotify, YouTube, Apple Podcasts,
              Instagram, TikTok, LinkedIn, X, Stripe, partner sites, and guest
              websites. What happens after you leave is governed by those
              sites. The newsletter lives on Substack. Subscribing happens
              there.
            </p>

            <h2>YouTube uploading</h2>
            <p>
              Unit Economics uses a private tool, UE Poster, connected to our
              own Google account with the YouTube Data API. Permission is
              limited to uploading videos (youtube.upload). It is used only to
              upload our own approved podcast clips to the Unit Economics
              YouTube channel. It does not access other people&apos;s Google or
              YouTube data. The access token is stored privately on our own
              machine, is not shared with anyone, is not sold, and is not used
              to train AI or machine learning models. Access can be revoked
              anytime at{" "}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://myaccount.google.com/permissions
              </a>.
            </p>
            <p>
              UE Poster&apos;s use and transfer of information received from
              Google APIs adheres to the{" "}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google API Services User Data Policy
              </a>, including the Limited Use requirements.
            </p>
            <p>
              The{" "}
              <a
                href="https://www.youtube.com/t/terms"
                target="_blank"
                rel="noopener noreferrer"
              >
                YouTube Terms of Service
              </a>{" "}
              and the{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Privacy Policy
              </a>{" "}
              also apply.
            </p>

            <h2>Contact</h2>
            <p>
              Email <a href="mailto:hello@uepod.com">hello@uepod.com</a>.
            </p>
          </div>
        </article>
      </SiteChrome>
    </>
  );
}
