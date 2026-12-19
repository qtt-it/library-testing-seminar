import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Thu vien Hoa Sen - He thong muon tra sach",
    short_name: "Thu vien HSU",
    description:
      "Tra cuu danh muc, muon sach va gia han truc tuyen tai Thu vien Dai "
      + "hoc Hoa Sen.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: "vi-VN",
    categories: ["education", "books"],
  };
}
