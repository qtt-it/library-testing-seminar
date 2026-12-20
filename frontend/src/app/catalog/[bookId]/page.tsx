"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, BookOpen, ExternalLink, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { TopBar } from "@/components/top-bar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getBook } from "@/lib/api";
import { currentMember } from "@/lib/session";
import { BookDetail, Member } from "@/lib/types";

export default function BookDetailPage() {
  const t = useTranslations();
  const router = useRouter();
  const params = useParams<{ bookId: string }>();
  const [member] = useState<Member | null>(() =>
    typeof window === "undefined" ? null : currentMember(),
  );
  const [detail, setDetail] = useState<BookDetail | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const savedMember = currentMember();
    if (savedMember === null) {
      router.replace("/login");
      return;
    }
    void getBook(params.bookId)
      .then(setDetail)
      .catch(() => setFailed(true));
  }, [params.bookId, router]);

  if (member === null) return null;

  if (failed) {
    return (
      <div className="min-h-screen bg-secondary/45">
        <TopBar member={member} />
        <main className="mx-auto max-w-4xl px-5 py-12">
          <Alert variant="destructive" className="rounded-2xl">
            <AlertDescription>{t("catalog.detailLoadError")}</AlertDescription>
          </Alert>
          <Link
            href="/catalog"
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t("catalog.backToCatalog")}
          </Link>
        </main>
      </div>
    );
  }

  if (detail === null) {
    return (
      <div className="min-h-screen bg-secondary/45">
        <TopBar member={member} />
        <main className="mx-auto flex max-w-4xl justify-center px-5 py-24">
          <LoaderCircle
            className="size-7 animate-spin text-primary"
            aria-label={t("catalog.loadingDetail")}
          />
        </main>
      </div>
    );
  }

  const { book } = detail;
  return (
    <div className="min-h-screen bg-secondary/45">
      <TopBar member={member} />
      <main className="mx-auto max-w-5xl px-5 py-8 sm:py-12">
        <Link
          href="/catalog"
          className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("catalog.backToCatalog")}
        </Link>
        <article className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm">
          <div className="grid lg:grid-cols-[minmax(16rem,0.75fr)_minmax(0,1.25fr)]">
            <div className="relative flex min-h-80 items-center justify-center bg-gradient-to-br from-[#0b3c5d] via-[#176b87] to-[#77b8bd] p-8">
              {book.coverUrl ? (
                <Image
                  src={book.coverUrl}
                  alt={t("catalog.coverAlt", { title: book.title })}
                  fill
                  sizes="(max-width: 1023px) 100vw, 36vw"
                  className="object-contain p-8"
                />
              ) : (
                <BookOpen
                  className="size-16 text-white/90"
                  aria-hidden="true"
                />
              )}
            </div>
            <div className="p-6 sm:p-9">
              <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                {book.bookId}
              </p>
              <h1 className="display-tight mt-3 text-3xl font-semibold leading-tight sm:text-4xl">
                {book.title}
              </h1>
              <p className="mt-3 text-lg text-muted-foreground">
                {book.author}
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-sm">
                {book.publishedYear && (
                  <span className="rounded-full bg-secondary px-3 py-1.5">
                    {book.publishedYear}
                  </span>
                )}
                {book.pageCount && (
                  <span className="rounded-full bg-secondary px-3 py-1.5">
                    {t("catalog.pages", { count: book.pageCount })}
                  </span>
                )}
                <span className="rounded-full bg-primary/10 px-3 py-1.5 font-medium text-primary">
                  {book.availableCopies > 0
                    ? t("catalog.copiesLeft", { count: book.availableCopies })
                    : t("catalog.soldOut")}
                </span>
              </div>
              <section className="mt-8 border-t border-border/70 pt-6">
                <h2 className="text-lg font-semibold">
                  {t("catalog.description")}
                </h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">
                  {detail.description ?? t("catalog.descriptionUnavailable")}
                </p>
              </section>
              {detail.subjects.length > 0 && (
                <section className="mt-7">
                  <h2 className="text-lg font-semibold">
                    {t("catalog.subjects")}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {detail.subjects.map((subject) => (
                      <span
                        key={subject}
                        className="rounded-full border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground"
                      >
                        {subject}
                      </span>
                    ))}
                  </div>
                </section>
              )}
              {detail.sourceUrl && (
                <a
                  href={detail.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {t("catalog.sourceAttribution")}
                  <ExternalLink className="size-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
