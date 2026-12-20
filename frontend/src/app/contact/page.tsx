import type { Metadata } from "next";
import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PublicHeader } from "@/components/public-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("contactTitle"), description: t("contactDescription") };
}

export default async function ContactPage() {
  const t = await getTranslations("contact");
  const details = [
    {
      label: t("emailLabel"),
      value: "thuvien@hoasen.edu.vn",
      href: "mailto:thuvien@hoasen.edu.vn",
      icon: Mail,
    },
    {
      label: t("phoneLabel"),
      value: t("phoneValue"),
      href: "tel:+842873091991",
      icon: Phone,
    },
    { label: t("addressLabel"), value: t("address"), icon: MapPin },
    { label: t("hoursLabel"), value: t("hours"), icon: Clock3 },
  ];

  return (
    <div className="min-h-screen bg-secondary/45">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-5 py-12 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="display-tight mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">
            {t("title")}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("subtitle")}
          </p>
        </div>
        <section
          className="mt-10 grid gap-4 sm:grid-cols-2"
          aria-label={t("title")}
        >
          {details.map(({ label, value, href, icon: Icon }) => (
            <article
              key={label}
              className="rounded-3xl border border-border/70 bg-card p-6 shadow-sm sm:p-7"
            >
              <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-6 text-sm font-semibold text-muted-foreground">
                {label}
              </h2>
              {href ? (
                <a
                  href={href}
                  className="mt-2 block text-lg font-semibold text-primary hover:underline"
                >
                  {value}
                </a>
              ) : (
                <p className="mt-2 text-lg font-semibold leading-snug">
                  {value}
                </p>
              )}
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
