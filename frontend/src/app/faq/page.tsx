import type { Metadata } from "next";
import { ChevronRight, CircleHelp } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PublicHeader } from "@/components/public-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("faqTitle"), description: t("faqDescription") };
}

export default async function FaqPage() {
  const t = await getTranslations("faq");
  const questions = [1, 2, 3, 4, 5] as const;

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main className="mx-auto max-w-4xl px-5 py-14 sm:py-24">
        <div className="text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <CircleHelp className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-6 text-sm font-semibold tracking-[0.16em] text-primary uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="display-tight mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("subtitle")}
          </p>
        </div>
        <div className="mt-12 divide-y divide-border rounded-3xl border border-border/70 bg-card px-6 shadow-sm sm:px-9">
          {questions.map((number) => (
            <section className="py-6 first:pt-8 last:pb-8" key={number}>
              <h2 className="flex items-start gap-3 text-lg font-semibold">
                <ChevronRight
                  className="mt-1 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                {t(`q${number}`)}
              </h2>
              <p className="ml-7 mt-3 text-sm leading-relaxed text-muted-foreground">
                {t(`a${number}`)}
              </p>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
