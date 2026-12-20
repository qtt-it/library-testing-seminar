"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { BookSpines } from "@/components/book-spines";
import { PublicHeader } from "@/components/public-header";

export default function HomePage() {
  const t = useTranslations();

  return (
    <div className="min-h-screen">
      <PublicHeader />

      {/* Hero */}
      <section className="px-5 pb-14 pt-14 text-center sm:pb-20 sm:pt-24">
        <h1 className="display-tight mx-auto max-w-4xl text-[2.75rem] font-semibold leading-[1.04] sm:text-7xl">
          {t("home.heroTitle")}
        </h1>
        <p className="display-tight mx-auto mt-4 max-w-2xl text-xl font-medium text-muted-foreground sm:mt-5 sm:text-[1.75rem]">
          {t("home.heroSubtitle")}
        </p>

        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-7">
          <Link
            href="/login"
            id="home-sign-in"
            className="w-full max-w-xs rounded-full bg-primary px-7 py-3 text-[0.9375rem] font-medium text-primary-foreground transition-opacity hover:opacity-85 sm:w-auto"
          >
            {t("home.heroCta")}
          </Link>
          <Link
            href="/rules"
            className="text-[0.9375rem] text-primary hover:underline"
          >
            {t("home.heroSecondary")} &rsaquo;
          </Link>
        </div>
      </section>

      {/* Dai toi, ke sach. Day la hinh chinh cua trang. */}
      <section className="bg-[#161617] px-5 py-16 text-white sm:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="h-56 sm:h-80">
            <BookSpines />
          </div>
          {/* Mat ke, mot vach sang mong ngay duoi chan hang sach */}
          <div className="h-px w-full bg-white/25" />
          <div className="h-2 w-full rounded-b-sm bg-white/[0.07]" />

          <div className="mt-10 border-t border-white/10 pt-10 text-center">
            <p className="display-tight text-5xl font-semibold sm:text-7xl">
              120
            </p>
            <p className="mt-2 text-sm text-[#a1a1a6] sm:text-base">
              {t("home.showcaseCaption")}
            </p>
          </div>
        </div>
      </section>

      {/* Bento: ba o khong deu nhau */}
      <section id="gioi-thieu" className="px-5 py-16 sm:py-24">
        <div className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-3">
          <article className="rounded-3xl bg-secondary p-8 transition-shadow hover:shadow-xl hover:shadow-black/5 sm:col-span-2 sm:p-10">
            <p className="display-tight text-6xl font-semibold sm:text-7xl">
              3
            </p>
            <p className="mt-2 text-lg font-medium">{t("home.beat2Unit")}</p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
              {t("home.beat2Line")}
            </p>
          </article>

          <article className="rounded-3xl bg-secondary p-8 transition-shadow hover:shadow-xl hover:shadow-black/5">
            <p className="display-tight text-5xl font-semibold">7</p>
            <p className="mt-2 text-lg font-medium">{t("home.beat3Unit")}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {t("home.beat3Line")}
            </p>
          </article>

          <article className="rounded-3xl bg-secondary p-8 transition-shadow hover:shadow-xl hover:shadow-black/5 sm:col-span-3 sm:flex sm:items-baseline sm:gap-8 sm:p-10">
            <p className="display-tight shrink-0 text-5xl font-semibold">
              120{" "}
              <span className="text-lg font-medium">{t("home.beat1Unit")}</span>
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mt-0">
              {t("home.beat1Line")}
            </p>
          </article>
        </div>
        <div className="mx-auto mt-7 max-w-5xl text-center">
          <Link
            href="/rules"
            className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-5 text-sm font-medium text-primary shadow-sm transition-all hover:-translate-y-px hover:border-primary/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t("home.rulesCta")}
          </Link>
        </div>
      </section>
    </div>
  );
}
