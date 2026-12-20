import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ClipboardList, RotateCw } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PublicHeader } from "@/components/public-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("supportTitle"), description: t("supportDescription") };
}

export default async function SupportPage() {
  const t = await getTranslations("support");
  const steps = [
    { title: t("step1Title"), text: t("step1Text"), icon: BookOpen },
    { title: t("step2Title"), text: t("step2Text"), icon: ClipboardList },
    { title: t("step3Title"), text: t("step3Text"), icon: RotateCw },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-5 py-12 sm:py-20">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">
          {t("eyebrow")}
        </p>
        <h1 className="display-tight mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
          {t("title")}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t("subtitle")}
        </p>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map(({ title, text, icon: Icon }, index) => (
            <li
              key={title}
              className="rounded-3xl border border-border/70 bg-card p-7 shadow-sm sm:p-8"
            >
              <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-7 text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                0{index + 1}
              </p>
              <h2 className="display-tight mt-2 text-xl font-semibold">
                {title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {text}
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/85"
          >
            {t("openCatalog")}
          </Link>
          <Link
            href="/rules"
            className="inline-flex min-h-11 items-center rounded-full border border-border px-5 text-sm font-medium text-primary hover:bg-secondary"
          >
            {t("openRules")}
          </Link>
        </div>
      </main>
    </div>
  );
}
