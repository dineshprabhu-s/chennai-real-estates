import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The end-to-end suite runs its own dev server against a separate build
  // directory so it never fights a locally running `npm run dev`.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      {
        // The public catalogue starts from areas; individual property URLs
        // under /properties/{slug} stay valid.
        source: "/properties",
        destination: "/areas",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
