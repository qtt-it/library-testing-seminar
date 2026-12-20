import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";
import path from "node:path";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // gop het vao mot thu muc de dong goi Docker cho nhe
  output: "standalone",
  // i18n nam o libs/ de Spring Boot va Next.js dung chung mot nguon. Dat
  // tracing root o repository de ban standalone van mang theo JSON nay.
  outputFileTracingRoot: path.join(process.cwd(), ".."),
  // cacheComponents va partialPrefetching da tat.
  //
  // Ngon ngu duoc giu trong cookie, nen moi trang phai duoc dung luc co yeu
  // cau. cacheComponents doi moi thu phai tinh san duoc luc build va tu
  // choi ca `export const dynamic`, nen hai thu nay khong di chung duoc.
  // Day la tinh nang con thu nghiem, bo di khong mat gi.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "covers.openlibrary.org",
        pathname: "/b/**",
      },
    ],
  },
  async rewrites() {
    const api = process.env.API_INTERNAL_URL ?? "http://localhost:8080";
    return [{ source: "/api/:path*", destination: `${api}/api/:path*` }];
  },
};

export default withNextIntl(nextConfig);
