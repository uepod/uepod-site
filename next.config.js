/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // The share-card route uses sharp's native binary. Leave it unbundled.
    serverComponentsExternalPackages: ["sharp"],
  },
  webpack: (config, { isServer }) => {
    if (isServer) config.externals.push("sharp");
    return config;
  },
  images: {
    domains: ['d3t3ozftmdmh3i.cloudfront.net', 'megaphone.imgix.net', 'i.scdn.co'],
    unoptimized: true,
  },
  async rewrites() {
    // Password-encrypted analytics dashboard (static file; only ciphertext is committed).
    return [{ source: '/dash', destination: '/dash/index.html' }];
  },
  async redirects() {
    // Runway has no dedicated landing page or tracked link; send the vanity URL to the partners page.
    const runway = ['/runway', '/Runway', '/RUNWAY'].map((source) => ({ source, destination: '/partners', permanent: false }));
    // The Jones Soda episode was retitled from "Shelf Stable: What happened to Jones Soda?"
    // to "What happened to Jones Soda?". The slug comes from the feed title, so keep the old links working.
    const jonesSoda = [
      { source: '/episodes/shelf-stable-what-happened-to-jones-soda', destination: '/episodes/what-happened-to-jones-soda', permanent: true },
      { source: '/api/og/shelf-stable-what-happened-to-jones-soda', destination: '/api/og/what-happened-to-jones-soda', permanent: true },
    ];
    // The Start Here quiz preview now lives on /start-here as the four-tab picker.
    const startHereQuiz = [
      { source: '/start-here/quiz', destination: '/start-here', permanent: false },
    ];
    // Games & Leisure was renamed to Toys & Games. Keep the old category URL working.
    const toysGames = [
      { source: '/category/games-leisure', destination: '/category/toys-games', permanent: true },
    ];
    return [...runway, ...jonesSoda, ...startHereQuiz, ...toysGames];
  },
  async headers() {
    return [
      {
        source: '/dash/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      {
        source: '/dash',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
    ];
  },
};

module.exports = nextConfig;
