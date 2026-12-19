import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  // Chi liet ke trang cong khai. Hai trang danh muc va phieu muon deu phai
  // dang nhap moi xem duoc nen khong dua vao day.
  return [
    {
      url: SITE,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
