"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { setLocale } from "@/i18n/actions";
import { LOCALES, LOCALE_LABEL, type Locale } from "@/i18n/config";

/**
 * Doi ngon ngu. Cookie duoc ghi o phia may chu roi lam moi trang, nen ban
 * dich moi den cung voi HTML chu khong phai tai them ve sau.
 */
export function LocaleSwitch({ className = "" }: { className?: string }) {
  const current = useLocale() as Locale;
  const t = useTranslations();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function pick(next: Locale) {
    if (next === current) {
      return;
    }
    startTransition(async () => {
      await setLocale(next);
      router.refresh();
    });
  }

  return (
    <div
      id="locale-switch"
      className={`inline-flex items-center gap-0.5 rounded-full bg-secondary p-0.5 ${className}`}
      role="group"
      aria-label={t("nav.language")}
    >
      {LOCALES.map((l) => {
        const active = l === current;
        return (
          <button
            key={l}
            type="button"
            id={`locale-${l}`}
            lang={l}
            disabled={pending}
            aria-pressed={active}
            onClick={() => pick(l)}
            className={
              "rounded-full px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 " +
              (active
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground")
            }
          >
            {/* Nhan ngan tren thanh dau trang, ten day du o chan trang */}
            <span className="sm:hidden">{l.toUpperCase()}</span>
            <span className="hidden sm:inline">{LOCALE_LABEL[l]}</span>
          </button>
        );
      })}
    </div>
  );
}
