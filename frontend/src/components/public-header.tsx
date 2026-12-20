"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { BrandLogo } from "@/components/brand-logo";
import { LocaleSwitch } from "@/components/locale-switch";

export function PublicHeader() {
  const t = useTranslations();
  const pathname = usePathname();
  const [desktopMenuOpen, setDesktopMenuOpen] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const desktopMenuRef = useRef<HTMLDivElement>(null);
  const desktopMenuButtonRefs = useRef<
    Record<string, HTMLButtonElement | null>
  >({});

  const sections = [
    {
      title: "explore",
      links: [
        ["/", "home"],
        ["/about", "about"],
        ["/services", "services"],
        ["/spaces", "spaces"],
      ],
    },
    {
      title: "borrowing",
      links: [
        ["/rules", "rules"],
        ["/services", "services"],
        ["/faq", "faq"],
      ],
    },
    {
      title: "supportMenu",
      links: [
        ["/support", "support"],
        ["/contact", "contact"],
        ["/faq", "faq"],
      ],
    },
    {
      title: "aboutLibrary",
      links: [
        ["/about", "about"],
        ["/privacy", "privacy"],
        ["/contact", "contact"],
      ],
    },
  ] as const;

  useEffect(() => {
    if (desktopMenuOpen === null) return;

    function closeWhenClickingOutside(event: PointerEvent) {
      if (!desktopMenuRef.current?.contains(event.target as Node)) {
        setDesktopMenuOpen(null);
      }
    }

    function closeWithEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && desktopMenuOpen !== null) {
        const openMenu = desktopMenuOpen;
        setDesktopMenuOpen(null);
        desktopMenuButtonRefs.current[openMenu]?.focus();
      }
    }

    document.addEventListener("pointerdown", closeWhenClickingOutside);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("pointerdown", closeWhenClickingOutside);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, [desktopMenuOpen]);

  const linkClass = (href: string) =>
    pathname === href
      ? "bg-primary/10 font-semibold text-primary"
      : "text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";

  function renderNavigationSections(mobile = false) {
    return (
      <nav
        aria-label={t("nav.publicNavigation")}
        className={
          mobile
            ? "mx-auto grid max-w-5xl gap-5 px-5 py-5 sm:grid-cols-2"
            : "grid grid-cols-3 gap-x-7"
        }
      >
        {sections.map(({ title, links }) => (
          <section key={title} aria-labelledby={`nav-section-${title}`}>
            <p
              id={`nav-section-${title}`}
              className="px-3 text-[0.6875rem] font-semibold tracking-[0.13em] text-muted-foreground uppercase"
            >
              {t(`nav.${title}`)}
            </p>
            <div className="mt-2 grid gap-0.5">
              {links.map(([href, key]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => {
                    setDesktopMenuOpen(null);
                    setMobileMenuOpen(false);
                  }}
                  aria-current={pathname === href ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-xl px-3 py-2 text-sm ${linkClass(href)}`}
                >
                  {t(`nav.${key}`)}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </nav>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <nav
        className="mx-auto grid h-16 max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-3 px-5 text-[0.8125rem]"
        aria-label={t("nav.publicNavigation")}
      >
        <BrandLogo />

        <div
          ref={desktopMenuRef}
          className="hidden justify-self-center lg:block"
        >
          <div className="grid grid-cols-4 items-center gap-1">
            {sections.map(({ title, links }) => {
              const isOpen = desktopMenuOpen === title;
              return (
                <div key={title} className="relative">
                  <button
                    ref={(node) => {
                      desktopMenuButtonRefs.current[title] = node;
                    }}
                    id={
                      title === "explore"
                        ? "public-navigation-trigger"
                        : undefined
                    }
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={
                      title === "explore"
                        ? "public-navigation-popover"
                        : `public-navigation-popover-${title}`
                    }
                    aria-haspopup="true"
                    onClick={() => setDesktopMenuOpen(isOpen ? null : title)}
                    className={`inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${isOpen ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
                  >
                    {t(`nav.${title}`)}
                    <ChevronDown
                      className={`size-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={
                        title === "explore"
                          ? "public-navigation-popover"
                          : `public-navigation-popover-${title}`
                      }
                      className="absolute left-1/2 top-[calc(100%+0.75rem)] z-10 w-60 -translate-x-1/2 rounded-2xl border border-border/80 bg-popover p-2 shadow-xl shadow-black/10"
                    >
                      <p className="px-3 pt-2 pb-1 text-[0.6875rem] font-semibold tracking-[0.13em] text-muted-foreground uppercase">
                        {t(`nav.${title}`)}
                      </p>
                      <div className="grid gap-0.5">
                        {links.map(([href, key]) => (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setDesktopMenuOpen(null)}
                            aria-current={
                              pathname === href ? "page" : undefined
                            }
                            className={`flex min-h-11 items-center rounded-xl px-3 py-2 text-sm ${linkClass(href)}`}
                          >
                            {t(`nav.${key}`)}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-self-end gap-2 sm:gap-3">
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground lg:hidden"
            aria-controls="public-navigation-menu"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
          <LocaleSwitch />
          <Link
            href={pathname === "/login" ? "/register" : "/login"}
            className="rounded-full bg-primary px-4 py-2 font-medium text-primary-foreground shadow-sm transition-all hover:-translate-y-px hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {pathname === "/login" ? t("nav.register") : t("nav.signIn")}
          </Link>
        </div>
      </nav>
      {mobileMenuOpen && (
        <div
          id="public-navigation-menu"
          className="border-t border-border/70 bg-background lg:hidden"
        >
          {renderNavigationSections(true)}
        </div>
      )}
    </header>
  );
}
