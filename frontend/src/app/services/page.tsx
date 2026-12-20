import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  History,
  SearchCheck,
  Sparkles,
} from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PublicHeader } from "@/components/public-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("servicesTitle"), description: t("servicesDescription") };
}

export default async function ServicesPage() {
  const t = await getTranslations("services");
  const cards = [
    ["card1Title", "card1Text", BookOpenCheck],
    ["card2Title", "card2Text", Sparkles],
    ["card3Title", "card3Text", SearchCheck],
    ["card4Title", "card4Text", History],
  ] as const;

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main className="bg-[#f5f5f7] px-5 py-12 sm:py-16">
        <section className="mx-auto max-w-5xl text-center">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="display-tight mx-auto mt-3 max-w-4xl text-4xl font-semibold tracking-tight sm:text-7xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-xl">
            {t("subtitle")}
          </p>
          <Link
            href="/login"
            className="mt-8 inline-flex min-h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition hover:bg-primary/85"
          >
            {t("cta")}
          </Link>
        </section>
        <section
          className="mx-auto mt-12 max-w-6xl rounded-[2rem] bg-card p-5 shadow-sm sm:mt-14 sm:p-8"
          aria-label={t("title")}
        >
          <div className="flex flex-col gap-3 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-primary">
                {t("eyebrow")}
              </p>
              <h2 className="display-tight mt-1 text-2xl font-semibold sm:text-3xl">
                {t("processTitle")}
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-right">
              {t("processText")}
            </p>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(([title, text, Icon], index) => (
              <article
                key={title}
                className="group flex min-h-64 flex-col rounded-3xl border border-border/70 bg-background p-6 transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5"
              >
                <div className="flex items-center justify-between">
                  <Icon className="size-7 text-primary" aria-hidden="true" />
                  <span className="text-xs font-semibold tracking-[0.14em] text-muted-foreground">
                    0{index + 1}
                  </span>
                </div>
                <div className="mt-auto pt-12">
                  <h3 className="display-tight text-2xl font-semibold">
                    {t(title)}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {t(text)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className="mx-auto mt-5 flex max-w-6xl flex-col gap-5 rounded-[2rem] bg-[#0b3c5d] px-7 py-8 text-white sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div>
            <p className="text-sm font-semibold text-white/65">
              {t("nextTitle")}
            </p>
            <p className="mt-1 max-w-xl text-lg font-medium sm:text-xl">
              {t("nextText")}
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#0b3c5d] transition hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {t("cta")} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      </main>
    </div>
  );
}
