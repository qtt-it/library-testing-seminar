import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    title: t("loansTitle"),
    description: t("loansDescription"),
  };
}

export default function LoansLayout({ children }: LayoutProps<"/loans">) {
  return children;
}
