import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeDollarSign,
  BookOpenCheck,
  CalendarClock,
} from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PublicHeader } from "@/components/public-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    title: t("rulesTitle"),
    description: t("rulesDescription"),
  };
}

export default async function RulesPage() {
  const t = await getTranslations();
  const memberships = [
    {
      key: "student",
      limit: "studentLimit",
      rules: ["studentRule1", "studentRule2", "studentRule3"],
      icon: BookOpenCheck,
    },
    {
      key: "lecturer",
      limit: "lecturerLimit",
      rules: ["lecturerRule1", "lecturerRule2", "lecturerRule3"],
      icon: CalendarClock,
    },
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
            {t("rules.title")}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("rules.subtitle")}
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {memberships.map(({ key, limit, rules, icon: Icon }) => (
            <article
              key={key}
              className="group relative overflow-hidden rounded-3xl border border-border/70 bg-card p-7 shadow-sm transition-shadow hover:shadow-xl hover:shadow-black/5 sm:p-9"
            >
              <div className="absolute -right-6 -top-7 size-28 rounded-full bg-primary/[0.07] transition-transform group-hover:scale-125" />
              <div className="relative flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <p className="relative mt-7 text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                {t(`rules.${key}`)}
              </p>
              <p className="display-tight relative mt-2 text-4xl font-semibold">
                {t(`rules.${limit}`)}
              </p>
              <ul className="relative mt-8 grid gap-4 text-sm leading-relaxed text-muted-foreground">
                {rules.map((rule) => (
                  <li
                    key={rule}
                    className="flex gap-3 border-t border-border/70 pt-4 first:border-t-0 first:pt-0"
                  >
                    <span
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                    {t(`rules.${rule}`)}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <section className="mt-5 overflow-hidden rounded-3xl bg-[#161617] p-7 text-white sm:p-10">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-white/10 text-white">
            <BadgeDollarSign className="size-5" aria-hidden="true" />
          </div>
          <p className="mt-7 text-xs font-semibold tracking-[0.16em] text-white/60 uppercase">
            {t("rules.feeTitle")}
          </p>
          <dl className="mt-6 grid gap-x-12 gap-y-4 text-sm sm:grid-cols-2">
            {(
              [
                ["feeWeek1", "feeWeek1Value"],
                ["feeAfter", "feeAfterValue"],
                ["feeCap", "feeCapValue"],
                ["feeLost", "feeLostValue"],
              ] as const
            ).map(([label, value]) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-5 border-b border-white/15 pb-4"
              >
                <dt className="text-white/65">{t(`rules.${label}`)}</dt>
                <dd className="text-right font-semibold">
                  {t(`rules.${value}`)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </div>
  );
}
