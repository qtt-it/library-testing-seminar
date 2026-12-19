import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // gop het vao mot thu muc de dong goi Docker cho nhe
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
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
