import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PublicHeader } from "@/components/public-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("privacyTitle"), description: t("privacyDescription") };
}

export default async function PrivacyPage() {
  const t = await getTranslations("privacy");
  const sections = [
    ["sessionTitle", "sessionText"],
    ["loanTitle", "loanText"],
    ["courseTitle", "courseText"],
  ] as const;

  return (
    <div className="min-h-screen bg-secondary/45">
      <PublicHeader />
      <main className="mx-auto max-w-4xl px-5 py-12 sm:py-20">
        <section className="rounded-3xl border border-border/70 bg-card p-7 shadow-sm sm:p-10">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-7 text-sm font-semibold tracking-[0.16em] text-primary uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="display-tight mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            {t("title")}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {t("subtitle")}
          </p>
          <div className="mt-9 divide-y divide-border">
            {sections.map(([title, text]) => (
              <section key={title} className="py-6 first:pt-0 last:pb-0">
                <h2 className="text-lg font-semibold">{t(title)}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t(text)}
                </p>
              </section>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
