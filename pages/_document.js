import Document, { Html, Head, Main, NextScript } from "next/document";
import { HOMEPAGE_DESCRIPTION } from "../src/lib/site";

export default function MyDocument({ pathname }) {
  // Episode, topic, category, glossary, partners, privacy, start-here,
  // and 404 pages supply their own title, canonical, and social tags.
  const omitDefaultSeo =
    (pathname || "").startsWith("/episodes") ||
    (pathname || "").startsWith("/topics") ||
    (pathname || "").startsWith("/category") ||
    pathname === "/404" ||
    pathname === "/glossary" ||
    pathname === "/partners" ||
    pathname === "/privacy" ||
    pathname === "/start-here";

  return (
    <Html lang="en">
      <Head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var h=(location.hash||'').replace('#','');if(h==='episodes'||h==='posts'||h==='about'||h==='contact'){document.documentElement.setAttribute('data-pending-section',h);}if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('motion');}}catch(e){}})();",
          }}
        />
        {!omitDefaultSeo && (
          <meta name="description" content={HOMEPAGE_DESCRIPTION} />
        )}
        <meta name="theme-color" content="#000000" />

        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link
          rel="icon"
          type="image/png"
          sizes="512x512"
          href="/favicon.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        {!omitDefaultSeo && (
          <>
            <link rel="canonical" href="https://uepod.com" />

            {/* Open Graph */}
            <meta property="og:type" content="website" />
            <meta
              property="og:title"
              content="Unit Economics Podcast: How Businesses Actually Work"
            />
            <meta
              property="og:description"
              content="Conversations with founders, operators, and investors about the decisions, economics, constraints, and tradeoffs behind the scenes."
            />
            <meta property="og:url" content="https://uepod.com" />
            <meta property="og:image" content="https://uepod.com/og-image.png" />
            <meta property="og:image:width" content="2400" />
            <meta property="og:image:height" content="1260" />
            <meta property="og:image:type" content="image/png" />
            <meta property="og:site_name" content="Unit Economics" />

            {/* Twitter Card */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta
              name="twitter:title"
              content="Unit Economics Podcast: How Businesses Actually Work"
            />
            <meta
              name="twitter:description"
              content="Conversations with founders, operators, and investors about the decisions, economics, constraints, and tradeoffs behind the scenes."
            />
            <meta name="twitter:image" content="https://uepod.com/twitter-image.png" />
          </>
        )}
      </Head>

      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

MyDocument.getInitialProps = async (ctx) => {
  const initialProps = await Document.getInitialProps(ctx);
  return { ...initialProps, pathname: ctx.pathname || "" };
};
