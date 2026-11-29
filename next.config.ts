import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export", // fully static site in out/, served by Cloudflare Pages
  trailingSlash: true, // /examen/ → out/examen/index.html
  images: { unoptimized: true },
  // `npm run typecheck` (tsc) checks types; Next's own check doesn't support TypeScript 7 yet.
  typescript: { ignoreBuildErrors: true },
  poweredByHeader: false,
};

export default config;
