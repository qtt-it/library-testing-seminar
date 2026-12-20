import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Trường Đại học Hoa Sen - Thư viện",
    short_name: "HSU Library",
    description:
      "Trường Đại học Hoa Sen - Trường đại học đào tạo hàng đầu về Kinh doanh, Quản lý, Công nghệ và Sáng tạo.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: "vi-VN",
    categories: ["education", "books"],
    icons: [
      { src: "/hoa-sen-favicon.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
