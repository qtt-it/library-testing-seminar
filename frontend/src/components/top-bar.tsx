"use client";

import {
  BookOpen,
  ChevronDown,
  ClipboardList,
  Compass,
  Languages,
  LogOut,
  WalletCards,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { BrandLogo } from "@/components/brand-logo";
import { LocaleSwitch } from "@/components/locale-switch";
import { money } from "@/lib/api";
import { logout } from "@/lib/session";
import { Member } from "@/lib/types";

const LINKS = [
  {
    href: "/catalog",
    id: "nav-catalog",
    key: "catalog",
    short: "catalogShort",
    icon: BookOpen,
  },
  {
    href: "/loans",
    id: "nav-loans",
    key: "loans",
    short: "loansShort",
    icon: ClipboardList,
  },
] as const;

const EXPLORE_LINKS = [
  ["/", "home"],
  ["/about", "about"],
  ["/services", "services"],
  ["/spaces", "spaces"],
  ["/rules", "rules"],
  ["/support", "support"],
  ["/faq", "faq"],
  ["/contact", "contact"],
  ["/privacy", "privacy"],
] as const;

/**
 * The signed-in shell deliberately keeps only navigation and one account
 * control in its 64px bar. Financial status, language and sign-out are
 * available in the account menu instead of squeezing six unrelated controls
 * into a narrow classroom laptop viewport.
 */
export function TopBar({ member }: { member: Member }) {
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const [accountOpen, setAccountOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!exploreOpen) return;

    function closeWhenClickingOutside(event: PointerEvent) {
      if (!exploreRef.current?.contains(event.target as Node)) {
        setExploreOpen(false);
      }
    }
    function closeWithEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setExploreOpen(false);
    }
    document.addEventListener("pointerdown", closeWhenClickingOutside);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("pointerdown", closeWhenClickingOutside);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, [exploreOpen]);

  function onLogout() {
    logout();
    setAccountOpen(false);
    toast.success(t("nav.signOutSuccess"));
    router.replace("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-5">
        <BrandLogo href="/catalog" className="h-8 sm:h-9" />

        <nav
          className="absolute left-1/2 flex min-w-0 -translate-x-1/2 items-center gap-1"
          aria-label={t("nav.authenticatedNavigation")}
        >
          <div ref={exploreRef} className="relative">
            <button
              id="app-explore-menu"
              type="button"
              aria-expanded={exploreOpen}
              aria-controls="app-explore-panel"
              onClick={() => setExploreOpen((open) => !open)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${exploreOpen ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
            >
              <Compass className="size-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">{t("nav.explore")}</span>
              <ChevronDown
                className={`hidden size-3.5 transition-transform md:block ${exploreOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {exploreOpen && (
              <div
                id="app-explore-panel"
                role="menu"
                className="absolute left-1/2 top-[calc(100%+0.6rem)] grid w-64 -translate-x-1/2 grid-cols-2 gap-1 rounded-2xl border border-border bg-popover p-2 shadow-xl shadow-black/10"
              >
                {EXPLORE_LINKS.map(([href, key]) => (
                  <Link
                    key={href}
                    href={href}
                    role="menuitem"
                    onClick={() => setExploreOpen(false)}
                    className={`min-h-10 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${pathname === href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
                  >
                    {t(`nav.${key}`)}
                  </Link>
                ))}
              </div>
            )}
          </div>
          {LINKS.map(({ href, id, key, short, icon: Icon }) => {
            const active = pathname === href;

            return (
              <Link
                key={href}
                href={href}
                id={id}
                aria-current={active ? "page" : undefined}
                onClick={() => setExploreOpen(false)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-2.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="max-[380px]:sr-only sm:hidden">
                  {t(`nav.${short}`)}
                </span>
                <span className="hidden sm:inline">{t(`nav.${key}`)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="relative shrink-0">
          <button
            type="button"
            id="account-menu"
            aria-expanded={accountOpen}
            aria-controls="account-panel"
            onClick={() => setAccountOpen((open) => !open)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card p-1.5 text-left shadow-sm transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:pl-2.5"
          >
            <span
              className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
              aria-hidden="true"
            >
              {member.fullName.slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden max-w-32 truncate text-xs font-medium text-foreground lg:block">
              {member.fullName}
            </span>
            <ChevronDown
              className={`mr-1 hidden size-3.5 text-muted-foreground transition-transform sm:block ${accountOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
            <span className="sr-only">{t("nav.openAccount")}</span>
          </button>

          {accountOpen && (
            <div
              id="account-panel"
              role="menu"
              className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-border bg-popover p-2 shadow-xl shadow-black/10"
            >
              <div className="rounded-xl bg-secondary px-3 py-3">
                <p
                  id="current-member"
                  data-member-id={member.memberId}
                  className="truncate text-sm font-semibold text-foreground"
                >
                  {member.fullName}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {member.memberId}
                </p>
                <p
                  id="member-type"
                  data-member-type={member.type}
                  className="mt-2 text-xs font-medium text-primary"
                >
                  {t(`memberType.${member.type}`)}
                </p>
              </div>

              <div className="mt-1.5 flex items-center justify-between rounded-xl px-3 py-2.5 text-sm">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <WalletCards className="size-4" aria-hidden="true" />
                  {t("nav.unpaidFee")}
                </span>
                <span id="unpaid-fee" className="font-semibold text-foreground">
                  {money(member.unpaidFee)}
                </span>
              </div>

              <div className="mt-1.5 flex items-center justify-between border-t border-border px-3 py-2.5">
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Languages className="size-4" aria-hidden="true" />
                  {t("nav.language")}
                </span>
                <LocaleSwitch />
              </div>

              <button
                type="button"
                id="btn-logout"
                role="menuitem"
                onClick={onLogout}
                className="mt-1 flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <LogOut className="size-4" aria-hidden="true" />
                {t("nav.signOut")}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
