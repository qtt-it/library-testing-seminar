import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Danh muc sach",
  description:
    "Tra cuu danh muc sach va tinh trang con lai tai Thu vien Dai hoc Hoa Sen.",
};

export default function CatalogLayout({ children }: LayoutProps<"/catalog">) {
  return children;
}
