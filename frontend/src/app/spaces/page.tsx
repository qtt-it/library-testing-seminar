import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpenText,
  MapPin,
  MessageCircleQuestion,
} from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PublicHeader } from "@/components/public-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("spacesTitle"), description: t("spacesDescription") };
}

export default async function SpacesPage() {
  const t = await getTranslations("spaces");
  const spaces = [
    { title: "card1Title", text: "card1Text", icon: BookOpenText },
    { title: "card2Title", text: "card2Text", icon: MapPin },
    { title: "card3Title", text: "card3Text", icon: MessageCircleQuestion },
  ] as const;

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-5 py-14 sm:py-20">
        <section className="overflow-hidden rounded-[2rem] bg-[#161617] px-7 py-12 text-white sm:px-12 sm:py-16">
          <p className="text-sm font-semibold tracking-[0.16em] text-white/65 uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="display-tight mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
            {t("title")}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
            {t("subtitle")}
          </p>
          <p className="mt-10 border-t border-white/15 pt-5 text-sm leading-relaxed text-white/80">
            {t("locationNote")}
          </p>
        </section>

        <section
          className="mt-5 grid gap-4 md:grid-cols-3"
          aria-label={t("eyebrow")}
        >
          {spaces.map(({ title, text, icon: Icon }, index) => (
            <article
              key={title}
              className={`min-h-64 rounded-3xl p-7 shadow-sm sm:p-8 ${index === 1 ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}
            >
              <Icon className="size-7" aria-hidden="true" />
              <h2 className="display-tight mt-16 text-2xl font-semibold">
                {t(title)}
              </h2>
              <p
                className={`mt-3 text-sm leading-relaxed ${index === 1 ? "text-primary-foreground/80" : "text-muted-foreground"}`}
              >
                {t(text)}
              </p>
            </article>
          ))}
        </section>

        <Link
          href="/contact"
          className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 text-sm font-medium text-primary transition-colors hover:bg-secondary"
        >
          {t("cta")} <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </main>
    </div>
  );
}
