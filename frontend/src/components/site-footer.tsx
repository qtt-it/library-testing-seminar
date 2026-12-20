"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { BrandLogo } from "@/components/brand-logo";
import { LocaleSwitch } from "@/components/locale-switch";

/** Public footer is mounted once in the root layout and omitted in the app shell. */
export function SiteFooter() {
  const t = useTranslations();

  const links = [
    ["/about", t("nav.about")],
    ["/rules", t("nav.rules")],
    ["/support", t("nav.support")],
    ["/services", t("nav.services")],
    ["/spaces", t("nav.spaces")],
    ["/faq", t("nav.faq")],
    ["/contact", t("nav.contact")],
    ["/privacy", t("nav.privacy")],
  ];

  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-9 px-5 py-10 sm:grid-cols-[minmax(0,1.5fr)_minmax(11rem,0.7fr)_minmax(13rem,0.9fr)] sm:py-12">
        <div>
          <BrandLogo className="h-11" />
          <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
            {t("footer.note")}
          </p>
          <p className="mt-5 text-xs text-muted-foreground">
            {t("footer.copyright")}
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">
            {t("footer.explore")}
          </p>
          <nav
            className="mt-4 grid gap-3 text-sm"
            aria-label={t("footer.explore")}
          >
            {links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="w-fit text-muted-foreground transition-colors hover:text-primary hover:underline"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">
            {t("footer.contactTitle")}
          </p>
          <address className="mt-4 not-italic text-sm leading-relaxed text-muted-foreground">
            <a
              className="block w-fit hover:text-primary hover:underline"
              href="mailto:thuvien@hoasen.edu.vn"
            >
              thuvien@hoasen.edu.vn
            </a>
            <a
              className="mt-2 block w-fit hover:text-primary hover:underline"
              href="tel:+842873091991"
            >
              {t("footer.phone")}
            </a>
            <p className="mt-2 max-w-xs">{t("footer.address")}</p>
          </address>
          <div className="mt-5">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              {t("footer.language")}
            </p>
            <LocaleSwitch />
          </div>
        </div>
      </div>
    </footer>
  );
}
