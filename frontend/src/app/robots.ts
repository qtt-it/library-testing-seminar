import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // Day la phan mem dung lam doi tuong kiem thu, khong phai dich vu
      // that, nen chan het. Doi thanh allow khi trien khai that.
      disallow: "/",
    },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
