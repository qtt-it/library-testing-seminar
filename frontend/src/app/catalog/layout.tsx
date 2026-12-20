import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    title: t("catalogTitle"),
    description: t("catalogDescription"),
  };
}

export default function CatalogLayout({ children }: LayoutProps<"/catalog">) {
  return children;
}
