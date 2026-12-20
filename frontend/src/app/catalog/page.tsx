"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { TopBar } from "@/components/top-bar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { borrow, listBooks } from "@/lib/api";
import { currentMember, saveSession } from "@/lib/session";
import { Book, BookPage, Member } from "@/lib/types";

const COVER_TONES = [
  "from-[#0b3c5d] via-[#176b87] to-[#77b8bd]",
  "from-[#5d2a42] via-[#a44a3f] to-[#e6a15b]",
  "from-[#243b53] via-[#486581] to-[#9fb3c8]",
  "from-[#3e4a1f] via-[#718355] to-[#c9d6aa]",
] as const;

const PAGE_SIZES = [5, 10, 15, 20, 50, 100] as const;

const EMPTY_PAGE: BookPage = {
  items: [],
  page: 0,
  size: 10,
  totalElements: 0,
  totalPages: 0,
  first: true,
  last: true,
};

function BookCardSkeleton() {
  return (
    <article
      data-testid="book-card-skeleton"
      className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm"
      aria-hidden="true"
    >
      <div className="h-52 animate-pulse bg-muted" />
      <div className="p-5">
        <div className="h-3 w-16 animate-pulse rounded-full bg-muted" />
        <div className="mt-4 h-5 w-11/12 animate-pulse rounded bg-muted" />
        <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-muted" />
        <div className="mt-7 h-11 w-full animate-pulse rounded-full bg-muted sm:w-32" />
      </div>
    </article>
  );
}

function BookCover({ book, tone }: { book: Book; tone: string }) {
  const t = useTranslations("catalog");
  const [coverFailed, setCoverFailed] = useState(false);
  const hasCover = book.coverUrl !== null && !coverFailed;

  return (
    <div className={`relative h-52 overflow-hidden bg-gradient-to-br ${tone}`}>
      {hasCover ? (
        <Image
          src={book.coverUrl!}
          alt={t("coverAlt", { title: book.title })}
          fill
          sizes="(max-width: 1023px) 100vw, 50vw"
          onError={() => setCoverFailed(true)}
          className="object-contain p-4 transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full items-center justify-center px-8 text-center text-sm font-medium text-white/90">
          <BookOpen className="mr-2 size-5 shrink-0" aria-hidden="true" />
          {t("coverUnavailable")}
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-5 pb-4 pt-10">
        <span className="text-[0.6875rem] font-semibold tracking-[0.14em] text-white/90 uppercase">
          {book.bookId}
        </span>
      </div>
    </div>
  );
}

export default function CatalogPage() {
  const t = useTranslations();
  const router = useRouter();
  const [member, setMember] = useState<Member | null>(null);
  const [catalogue, setCatalogue] = useState<BookPage>(EMPTY_PAGE);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [query, setQuery] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>(10);

  const loadBooks = useCallback(
    async (page = 0, nextQuery = "", nextSize = 10) => {
      setIsLoading(true);
      setLoadFailed(false);
      try {
        setCatalogue(await listBooks(page, nextQuery, nextSize));
      } catch {
        setLoadFailed(true);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const savedMember = currentMember();
    if (savedMember === null) {
      router.replace("/");
      return;
    }

    void Promise.resolve().then(async () => {
      setMember(savedMember);
      await loadBooks(0, "", 10);
    });
  }, [loadBooks, router]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextQuery = searchDraft.trim();
    setQuery(nextQuery);
    void loadBooks(0, nextQuery, pageSize);
  }

  function clearSearch() {
    setSearchDraft("");
    setQuery("");
    void loadBooks(0, "", pageSize);
  }

  function changePageSize(nextSize: (typeof PAGE_SIZES)[number]) {
    setPageSize(nextSize);
    void loadBooks(0, query, nextSize);
  }

  async function onBorrow(book: Book) {
    if (member === null || busyId !== "") return;

    setBusyId(book.bookId);
    try {
      const result = await borrow(book.bookId, member.memberId);
      if (!result.ok) {
        setFailed(true);
        setMessage(result.reason);
        toast.error(t("catalog.borrowFailed"), { description: result.reason });
        return;
      }

      const nextMember = { ...member, borrowedCount: member.borrowedCount + 1 };
      setMember(nextMember);
      saveSession(nextMember);
      setFailed(false);
      setMessage(t("catalog.borrowSuccess"));
      toast.success(t("catalog.borrowSuccess"), { description: book.title });
      try {
        await loadBooks(catalogue.page, query, pageSize);
      } catch {
        toast.warning(t("catalog.refreshWarning"));
      }
    } catch {
      const error = t("catalog.borrowNetworkError");
      setFailed(true);
      setMessage(error);
      toast.error(t("catalog.borrowFailed"), { description: error });
    } finally {
      setBusyId("");
    }
  }

  function renderCataloguePagination(position: "top" | "bottom") {
    const isTop = position === "top";

    return (
      <nav
        id={`catalog-pagination-${position}`}
        className={`flex flex-col items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-3 sm:flex-row ${isTop ? "mt-6" : "mt-8"}`}
        aria-label={t(
          isTop ? "catalog.paginationTop" : "catalog.paginationBottom",
        )}
      >
        <p
          id={isTop ? "catalog-page-status" : undefined}
          className="px-2 text-sm text-muted-foreground"
          aria-hidden={isTop ? undefined : true}
        >
          {t("catalog.pageOf", {
            page: catalogue.page + 1,
            total: catalogue.totalPages,
          })}
        </p>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <div className="flex items-center justify-between gap-2 px-1 text-sm text-muted-foreground sm:justify-start">
            <label htmlFor={`catalog-page-size-${position}`}>
              {t("catalog.itemsPerPage")}
            </label>
            <div className="relative">
              <select
                id={`catalog-page-size-${position}`}
                value={pageSize}
                onChange={(event) =>
                  changePageSize(
                    Number(event.target.value) as (typeof PAGE_SIZES)[number],
                  )
                }
                className="h-10 min-w-18 appearance-none rounded-xl border border-input bg-background py-2 pr-9 pl-3 text-sm font-medium text-foreground shadow-sm outline-none transition-colors hover:border-primary/45 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/35"
              >
                {PAGE_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => void loadBooks(catalogue.page - 1, query, pageSize)}
            disabled={catalogue.first}
            className="h-10 flex-1 rounded-xl sm:flex-none"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            {t("catalog.previousPage")}
          </Button>
          <Button
            variant="outline"
            onClick={() => void loadBooks(catalogue.page + 1, query, pageSize)}
            disabled={catalogue.last}
            className="h-10 flex-1 rounded-xl sm:flex-none"
          >
            {t("catalog.nextPage")}
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </nav>
    );
  }

  if (member === null) return null;

  return (
    <div className="min-h-screen bg-secondary/45">
      <TopBar member={member} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-12">
        <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 border-b border-border/70 pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                {t("nav.brand")}
              </p>
              <h1 className="display-tight mt-2 text-3xl font-semibold sm:text-4xl">
                {t("catalog.title")}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {t("catalog.subtitle", { count: catalogue.totalElements })}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => void loadBooks(catalogue.page, query, pageSize)}
              disabled={isLoading}
              className="h-11 rounded-full bg-background px-5"
            >
              <RefreshCw
                className={`size-4 ${isLoading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              {t("catalog.refresh")}
            </Button>
          </div>

          <form
            className="mt-5 flex flex-col gap-2 sm:flex-row"
            onSubmit={submitSearch}
            role="search"
          >
            <label className="sr-only" htmlFor="catalog-search">
              {t("catalog.searchLabel")}
            </label>
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="catalog-search"
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                placeholder={t("catalog.searchPlaceholder")}
                className="h-11 rounded-xl bg-background pl-10 pr-10"
              />
              {searchDraft !== "" && (
                <button
                  type="button"
                  onClick={() => setSearchDraft("")}
                  className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                  <span className="sr-only">{t("catalog.clearSearch")}</span>
                </button>
              )}
            </div>
            <Button type="submit" className="h-11 rounded-full px-6">
              <Search className="size-4" aria-hidden="true" />
              {t("catalog.search")}
            </Button>
            {query !== "" && (
              <Button
                type="button"
                variant="outline"
                onClick={clearSearch}
                className="h-11 rounded-full px-5"
              >
                {t("catalog.clearSearch")}
              </Button>
            )}
          </form>
        </div>

        <div aria-live="polite" className="sr-only">
          {isLoading ? t("catalog.loading") : message}
        </div>

        {message !== "" && (
          <Alert
            id={failed ? "borrow-error" : "borrow-success"}
            variant={failed ? "destructive" : "default"}
            className="mt-6 rounded-2xl"
            role={failed ? "alert" : "status"}
          >
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        {loadFailed ? (
          <section className="mt-8 rounded-3xl border border-dashed border-border bg-card p-8 text-center sm:p-12">
            <BookOpen
              className="mx-auto size-7 text-muted-foreground"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-lg font-semibold">
              {t("catalog.loadError")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {t("catalog.loadErrorHint")}
            </p>
            <Button
              onClick={() => void loadBooks(catalogue.page, query, pageSize)}
              className="mt-6 h-11 rounded-full px-6"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              {t("catalog.tryAgain")}
            </Button>
          </section>
        ) : (
          <>
            {!isLoading &&
              catalogue.totalPages > 1 &&
              renderCataloguePagination("top")}
            <div id="book-table" className="mt-8 grid gap-5 lg:grid-cols-2">
              {isLoading ? (
                Array.from({ length: 6 }, (_, index) => (
                  <BookCardSkeleton key={index} />
                ))
              ) : catalogue.items.length === 0 ? (
                <div className="col-span-full rounded-3xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
                  {t("catalog.noResults")}
                </div>
              ) : (
                catalogue.items.map((book, index) => {
                  const soldOut = book.availableCopies === 0;
                  const isBusy = busyId === book.bookId;
                  const coverTone = COVER_TONES[index % COVER_TONES.length];
                  return (
                    <article
                      key={book.bookId}
                      id={`book-row-${book.bookId}`}
                      data-available={book.availableCopies}
                      data-reserved={book.reserved}
                      data-sold-out={soldOut}
                      className="group overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/8"
                    >
                      <Link
                        href={`/catalog/${book.bookId}`}
                        aria-label={t("catalog.viewDetailsFor", {
                          title: book.title,
                        })}
                        className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <BookCover book={book} tone={coverTone} />
                      </Link>
                      <div className="p-5 sm:p-6">
                        <div className="flex min-w-0 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h2 className="display-tight text-lg font-semibold leading-snug text-foreground sm:text-xl">
                                <Link
                                  href={`/catalog/${book.bookId}`}
                                  className="rounded-sm hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                >
                                  {book.title}
                                </Link>
                              </h2>
                              <p className="mt-1 truncate text-sm text-muted-foreground">
                                {book.author}
                              </p>
                            </div>
                            {book.reserved && (
                              <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-[0.6875rem] font-semibold text-amber-900">
                                {t("catalog.reserved")}
                              </span>
                            )}
                          </div>
                          <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
                            {book.publishedYear && (
                              <span className="rounded-lg bg-secondary px-2.5 py-1.5">
                                {book.publishedYear}
                              </span>
                            )}
                            {book.pageCount && (
                              <span className="rounded-lg bg-secondary px-2.5 py-1.5">
                                {t("catalog.pages", { count: book.pageCount })}
                              </span>
                            )}
                            {book.isbn && (
                              <span
                                className="max-w-36 truncate rounded-lg bg-secondary px-2.5 py-1.5"
                                title={book.isbn}
                              >
                                ISBN {book.isbn}
                              </span>
                            )}
                          </div>
                          <div
                            className={`mt-5 flex items-center gap-2 text-sm font-medium ${soldOut ? "text-destructive" : "text-emerald-700"}`}
                          >
                            <span
                              className={`size-2 shrink-0 rounded-full ${soldOut ? "bg-destructive" : "bg-emerald-500"}`}
                              aria-hidden="true"
                            />
                            {soldOut
                              ? t("catalog.soldOut")
                              : t("catalog.copiesLeft", {
                                  count: book.availableCopies,
                                })}
                          </div>
                        </div>
                      </div>
                      <div className="mx-5 flex flex-col gap-3 border-t border-border/70 py-4 sm:mx-6 sm:flex-row sm:items-center sm:justify-between">
                        <p className="flex items-center gap-2 text-xs leading-relaxed text-muted-foreground">
                          <CheckCircle2
                            className="size-4 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          {book.reserved
                            ? t("catalog.reservedHint")
                            : t("catalog.availabilityHint")}
                        </p>
                        <div className="flex w-full shrink-0 gap-2 sm:w-auto">
                          <Link
                            href={`/catalog/${book.bookId}`}
                            className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:flex-none"
                          >
                            {t("catalog.viewDetails")}
                          </Link>
                          <Button
                            id={`btn-borrow-${book.bookId}`}
                            disabled={soldOut || isBusy || busyId !== ""}
                            aria-busy={isBusy}
                            onClick={() => void onBorrow(book)}
                            className="h-11 flex-1 rounded-full px-5 font-medium sm:flex-none"
                          >
                            {isBusy ? (
                              <LoaderCircle
                                className="size-4 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <ArrowRight
                                className="size-4"
                                aria-hidden="true"
                              />
                            )}
                            {isBusy
                              ? t("catalog.borrowing")
                              : t("catalog.borrow")}
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            {!isLoading &&
              catalogue.totalPages > 1 &&
              renderCataloguePagination("bottom")}
          </>
        )}
      </main>
    </div>
  );
}
