import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookMarked, ShieldCheck, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PublicHeader } from "@/components/public-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("aboutTitle"), description: t("aboutDescription") };
}

export default async function AboutPage() {
  const t = await getTranslations();
  const features = [
    { number: "120", unit: "beat1Unit", line: "beat1Line", icon: BookMarked },
    { number: "3", unit: "beat2Unit", line: "beat2Line", icon: ShieldCheck },
    { number: "7", unit: "beat3Unit", line: "beat3Line", icon: Sparkles },
  ] as const;

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-5 py-10 sm:py-16">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("rules.backHome")}
        </Link>
        <div className="mt-8 max-w-2xl">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">
            {t("nav.brand")}
          </p>
          <h1 className="display-tight mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">
            {t("about.title")}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("about.subtitle")}
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {features.map(({ number, unit, line, icon: Icon }) => (
            <article
              key={unit}
              className="rounded-3xl border border-border/70 bg-card p-7 shadow-sm sm:p-8"
            >
              <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <p className="display-tight mt-8 text-5xl font-semibold">
                {number}
              </p>
              <p className="mt-2 text-base font-medium">{t(`home.${unit}`)}</p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {t(`home.${line}`)}
              </p>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
