"use client";

import {
  BookCheck,
  CircleAlert,
  CircleDollarSign,
  Eye,
  History,
  LoaderCircle,
  ReceiptText,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { TopBar } from "@/components/top-bar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lateFee, loansOf, money, renew, returnLoan } from "@/lib/api";
import { currentMember, saveSession } from "@/lib/session";
import { Loan, LoanStatus, Member } from "@/lib/types";

type LoanView = "active" | "history" | "all";
type BusyAction = "renew" | "return" | "";

const ACTIVE_STATUSES: LoanStatus[] = ["BORROWED", "OVERDUE"];

function addDays(date: string, days: number) {
  const [year, month, day] = date.split("-").map(Number);
  const result = new Date(Date.UTC(year, month - 1, day));
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

function calendarDaysBetween(start: string, end: string) {
  const [startYear, startMonth, startDay] = start.split("-").map(Number);
  const [endYear, endMonth, endDay] = end.split("-").map(Number);
  const startUtc = Date.UTC(startYear, startMonth - 1, startDay);
  const endUtc = Date.UTC(endYear, endMonth - 1, endDay);
  return Math.round((endUtc - startUtc) / 86_400_000);
}

function LoanSkeleton() {
  return (
    <article
      className="h-44 animate-pulse rounded-3xl border border-border/70 bg-card p-6"
      aria-hidden="true"
    >
      <div className="h-4 w-20 rounded-full bg-muted" />
      <div className="mt-5 h-6 w-7/12 rounded bg-muted" />
      <div className="mt-3 h-4 w-5/12 rounded bg-muted" />
      <div className="mt-8 h-10 w-44 rounded-xl bg-muted" />
    </article>
  );
}

function StatusPill({ status, label }: { status: LoanStatus; label: string }) {
  const tone =
    status === "OVERDUE" || status === "LOST"
      ? "bg-destructive/10 text-destructive"
      : status === "RETURNED"
        ? "bg-secondary text-muted-foreground"
        : "bg-primary/10 text-primary";

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
      {label}
    </span>
  );
}

export default function LoansPage() {
  const t = useTranslations();
  const router = useRouter();
  const [member, setMember] = useState<Member | null>(null);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [busyAction, setBusyAction] = useState<BusyAction>("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [view, setView] = useState<LoanView>("active");
  const [returnTarget, setReturnTarget] = useState<Loan | null>(null);
  const [detailTarget, setDetailTarget] = useState<Loan | null>(null);
  const [renewTarget, setRenewTarget] = useState<Loan | null>(null);
  const [renewalDate, setRenewalDate] = useState("");

  const [days, setDays] = useState("10");
  const [fee, setFee] = useState<number | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const loadLoans = useCallback(
    async (memberId: string, showSkeleton = false) => {
      if (showSkeleton) {
        setIsLoading(true);
      }
      setLoadFailed(false);
      try {
        setLoans(await loansOf(memberId));
      } catch {
        setLoadFailed(true);
      } finally {
        if (showSkeleton) {
          setIsLoading(false);
        }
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
      await loadLoans(savedMember.memberId, true);
    });
  }, [loadLoans, router]);

  const { activeLoans, historyLoans, visibleLoans } = useMemo(() => {
    const active = loans.filter((loan) =>
      ACTIVE_STATUSES.includes(loan.status),
    );
    const history = loans.filter(
      (loan) => !ACTIVE_STATUSES.includes(loan.status),
    );
    return {
      activeLoans: active,
      historyLoans: history,
      visibleLoans:
        view === "active" ? active : view === "history" ? history : loans,
    };
  }, [loans, view]);

  function showActionMessage(
    ok: boolean,
    success: string,
    failure: string,
    reason = "",
  ) {
    setFailed(!ok);
    setMessage(ok ? success : reason);
    if (ok) {
      toast.success(success);
    } else {
      toast.error(failure, { description: reason });
    }
  }

  function openRenewal(loan: Loan) {
    setDetailTarget(null);
    setRenewTarget(loan);
    setRenewalDate(addDays(loan.dueDate, 7));
  }

  async function onRenew(loanId: string, daysToAdd = 7) {
    if (member === null) return;

    setBusyId(loanId);
    setBusyAction("renew");
    try {
      const res = await renew(loanId, daysToAdd);
      const success =
        res.dueDate === null || res.addedDays === null
          ? t("loans.renewSuccess")
          : t("loans.renewDetail", {
              days: res.addedDays,
              dueDate: res.dueDate,
            });
      showActionMessage(res.ok, success, t("loans.renewFailed"), res.reason);
      if (res.ok) {
        setRenewTarget(null);
        setDetailTarget(null);
      }
      await loadLoans(member.memberId);
    } catch {
      const error = t("loans.renewNetworkError");
      showActionMessage(false, "", t("loans.renewFailed"), error);
    } finally {
      setBusyId("");
      setBusyAction("");
    }
  }

  async function onReturn() {
    if (member === null || returnTarget === null) return;

    const loan = returnTarget;
    setBusyId(loan.loanId);
    setBusyAction("return");
    try {
      const res = await returnLoan(loan.loanId);
      showActionMessage(
        res.ok,
        t("loans.returnSuccess"),
        t("loans.returnFailed"),
        res.reason,
      );
      if (res.ok) {
        const nextMember = {
          ...member,
          borrowedCount: Math.max(0, member.borrowedCount - 1),
        };
        setMember(nextMember);
        saveSession(nextMember);
        setReturnTarget(null);
        setDetailTarget(null);
      }
      await loadLoans(member.memberId);
    } catch {
      const error = t("loans.renewNetworkError");
      showActionMessage(false, "", t("loans.returnFailed"), error);
    } finally {
      setBusyId("");
      setBusyAction("");
    }
  }

  async function onCalcFee() {
    if (member === null) return;

    const value = Number.parseInt(days, 10);
    if (Number.isNaN(value) || value < 0) {
      toast.error(t("loans.feeInvalid"));
      return;
    }
    setIsCalculating(true);
    try {
      const result = await lateFee(value, member.memberId);
      setFee(result.fee);
      toast.success(t("loans.feeCalculated"));
    } catch {
      toast.error(t("loans.feeError"));
    } finally {
      setIsCalculating(false);
    }
  }

  if (member === null) return null;

  const viewOptions: { value: LoanView; label: string; count: number }[] = [
    { value: "active", label: t("loans.active"), count: activeLoans.length },
    { value: "history", label: t("loans.history"), count: historyLoans.length },
    { value: "all", label: t("loans.all"), count: loans.length },
  ];

  return (
    <div className="min-h-screen bg-secondary/45">
      <TopBar member={member} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-12">
        <section className="rounded-3xl border border-border/70 bg-card px-5 py-7 shadow-sm sm:px-8 sm:py-9">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                {t("nav.brand")}
              </p>
              <h1 className="display-tight mt-2 text-3xl font-semibold sm:text-4xl">
                {t("loans.title")}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {t("loans.subtitle")}
              </p>
            </div>
            <Link
              href="/catalog"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t("loans.borrowMore")}
            </Link>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-primary/8 p-4">
              <p className="text-xs font-medium text-muted-foreground">
                {t("loans.active")}
              </p>
              <p className="display-tight mt-1 text-3xl font-semibold text-primary">
                {activeLoans.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("loans.activeCount", { count: activeLoans.length })}
              </p>
            </div>
            <div className="rounded-2xl bg-secondary p-4">
              <p className="text-xs font-medium text-muted-foreground">
                {t("loans.history")}
              </p>
              <p className="display-tight mt-1 text-3xl font-semibold">
                {historyLoans.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("loans.historyCount", { count: historyLoans.length })}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-3xl border border-border/70 bg-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <ReceiptText className="size-5" aria-hidden="true" />
              </div>
              <h2 className="display-tight mt-4 text-xl font-semibold sm:text-2xl">
                {t("loans.feeTitle")}
              </h2>
              <p
                id="fee-note"
                className="mt-2 max-w-2xl text-sm text-muted-foreground"
              >
                {t("loans.feeNote")}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:min-w-80 sm:flex-row sm:items-end">
              <div className="grid gap-2">
                <Label htmlFor="days-late" className="text-sm">
                  {t("loans.daysLate")}
                </Label>
                <Input
                  id="days-late"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  aria-describedby="fee-note"
                  value={days}
                  onChange={(event) => setDays(event.target.value)}
                  className="h-12 rounded-xl text-base sm:w-32"
                />
              </div>
              <Button
                id="btn-calc-fee"
                onClick={() => void onCalcFee()}
                disabled={isCalculating}
                aria-busy={isCalculating}
                className="h-12 rounded-full px-6"
              >
                {isCalculating && (
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                {isCalculating ? t("loans.calculating") : t("loans.calcFee")}
              </Button>
            </div>
          </div>
          {fee !== null && (
            <p
              id="fee-result"
              className="display-tight mt-5 text-3xl font-semibold text-primary sm:text-4xl"
            >
              {money(fee)}
            </p>
          )}
        </section>

        {message !== "" && (
          <Alert
            id={failed ? "loan-error" : "loan-success"}
            variant={failed ? "destructive" : "default"}
            className="mt-6 rounded-2xl"
            role={failed ? "alert" : "status"}
          >
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        <section className="mt-8" aria-labelledby="loan-list-title">
          <div className="flex flex-col gap-4 border-b border-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="loan-list-title" className="text-lg font-semibold">
                {view === "history" ? t("loans.history") : t("loans.active")}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("loans.statusLabel")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="inline-flex rounded-xl bg-card p-1 ring-1 ring-border"
                role="group"
                aria-label={t("loans.statusLabel")}
              >
                {viewOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={view === option.value}
                    onClick={() => setView(option.value)}
                    className={`min-h-9 rounded-lg px-3 text-xs font-medium transition-colors ${
                      view === option.value
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {option.label}{" "}
                    <span aria-hidden="true">{option.count}</span>
                  </button>
                ))}
              </div>
              <Button
                variant="outline"
                size="icon-lg"
                aria-label={t("loans.refresh")}
                onClick={() => void loadLoans(member.memberId, true)}
                disabled={isLoading}
              >
                <RefreshCw
                  className={`size-4 ${isLoading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div
              className="mt-5 grid gap-4 lg:grid-cols-2"
              aria-busy="true"
              aria-label={t("loans.loading")}
            >
              {Array.from({ length: 4 }, (_, index) => (
                <LoanSkeleton key={index} />
              ))}
            </div>
          ) : loadFailed ? (
            <div className="mt-5 rounded-3xl border border-dashed border-border bg-card p-8 text-center sm:p-12">
              <CircleAlert
                className="mx-auto size-7 text-muted-foreground"
                aria-hidden="true"
              />
              <h3 className="mt-4 text-lg font-semibold">
                {t("loans.loadError")}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                {t("loans.loadErrorHint")}
              </p>
              <Button
                className="mt-6 h-11 rounded-full px-6"
                onClick={() => void loadLoans(member.memberId, true)}
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                {t("loans.tryAgain")}
              </Button>
            </div>
          ) : visibleLoans.length === 0 ? (
            <div
              id="no-loans"
              className="mt-5 rounded-3xl border border-dashed border-border bg-card p-9 text-center sm:p-12"
            >
              <History
                className="mx-auto size-7 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="mt-4 text-sm text-muted-foreground">
                {t("loans.empty")}
              </p>
              {view !== "history" && (
                <Link
                  href="/catalog"
                  className="mt-5 inline-flex text-sm font-medium text-primary hover:underline"
                >
                  {t("loans.borrowMore")}
                </Link>
              )}
            </div>
          ) : (
            <div id="loan-table" className="mt-5 grid gap-4 lg:grid-cols-2">
              {visibleLoans.map((loan) => {
                const isActive = ACTIVE_STATUSES.includes(loan.status);
                const canRenew =
                  loan.status === "BORROWED" && loan.renewCount < 2;
                const isBusy = busyId === loan.loanId;
                const hasLateFee = loan.estimatedLateFee > 0;

                return (
                  <article
                    key={loan.loanId}
                    id={`loan-row-${loan.loanId}`}
                    data-status={loan.status}
                    data-renew-count={loan.renewCount}
                    data-due-date={loan.dueDate}
                    className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm transition-shadow hover:shadow-lg hover:shadow-black/5 sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-muted-foreground">
                          {loan.loanId}
                        </p>
                        <h3 className="display-tight mt-1 text-xl font-semibold leading-snug">
                          {loan.bookTitle}
                        </h3>
                      </div>
                      <StatusPill
                        status={loan.status}
                        label={t(`status.${loan.status}`)}
                      />
                    </div>

                    <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 border-y border-border/70 py-4 text-sm sm:grid-cols-3">
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          {t("loans.borrowDate")}
                        </dt>
                        <dd className="mt-1 font-semibold text-foreground">
                          {loan.borrowDate}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          {t("loans.dueDate")}
                        </dt>
                        <dd
                          id={`due-date-${loan.loanId}`}
                          className="mt-1 font-semibold text-foreground"
                        >
                          {loan.dueDate}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          {t("loans.renewed")}
                        </dt>
                        <dd
                          id={`renew-count-${loan.loanId}`}
                          className="mt-1 font-semibold text-foreground"
                        >
                          {t("loans.renewalAllowance", {
                            count: loan.renewCount,
                          })}
                        </dd>
                      </div>
                      <div className="col-span-2 sm:col-span-3">
                        <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CircleDollarSign
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          {t("loans.estimatedFee")}
                        </dt>
                        <dd
                          data-testid={`late-fee-${loan.loanId}`}
                          className={`mt-1 font-semibold ${hasLateFee ? "text-destructive" : "text-foreground"}`}
                        >
                          {hasLateFee
                            ? money(loan.estimatedLateFee)
                            : t("loans.noFee")}
                          {loan.daysLate > 0 && (
                            <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                              {t("loans.daysOverdue", {
                                count: loan.daysLate,
                              })}
                            </span>
                          )}
                        </dd>
                      </div>
                    </dl>

                    {isActive ? (
                      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                        <Button
                          variant="ghost"
                          id={`btn-details-${loan.loanId}`}
                          onClick={() => setDetailTarget(loan)}
                          className="h-11 rounded-xl sm:flex-1"
                        >
                          <Eye className="size-4" aria-hidden="true" />
                          {t("loans.viewDetails")}
                        </Button>
                        {canRenew && (
                          <Button
                            variant="outline"
                            id={`btn-renew-${loan.loanId}`}
                            disabled={isBusy}
                            aria-busy={isBusy && busyAction === "renew"}
                            onClick={() => openRenewal(loan)}
                            className="h-11 flex-1 rounded-xl bg-background"
                          >
                            {isBusy && busyAction === "renew" && (
                              <LoaderCircle
                                className="size-4 animate-spin"
                                aria-hidden="true"
                              />
                            )}
                            {isBusy && busyAction === "renew"
                              ? t("loans.renewing")
                              : t("loans.renew")}
                          </Button>
                        )}
                        <Button
                          variant="secondary"
                          id={`btn-return-${loan.loanId}`}
                          disabled={isBusy}
                          aria-busy={isBusy && busyAction === "return"}
                          onClick={() => setReturnTarget(loan)}
                          className="h-11 flex-1 rounded-xl"
                        >
                          {isBusy && busyAction === "return" && (
                            <LoaderCircle
                              className="size-4 animate-spin"
                              aria-hidden="true"
                            />
                          )}
                          {t("loans.return")}
                        </Button>
                      </div>
                    ) : (
                      <div className="mt-5 flex items-center justify-between gap-3">
                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                          <BookCheck
                            className="size-4 text-primary"
                            aria-hidden="true"
                          />
                          {t(`status.${loan.status}`)}
                        </p>
                        <Button
                          variant="ghost"
                          id={`btn-details-${loan.loanId}`}
                          onClick={() => setDetailTarget(loan)}
                          className="h-10 rounded-xl"
                        >
                          <Eye className="size-4" aria-hidden="true" />
                          {t("loans.viewDetails")}
                        </Button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Dialog
        open={returnTarget !== null}
        onOpenChange={(open) => !open && setReturnTarget(null)}
      >
        <DialogContent className="rounded-2xl p-0" showCloseButton={false}>
          <DialogHeader className="px-6 pt-6">
            <DialogTitle>{t("loans.returnTitle")}</DialogTitle>
            <DialogDescription>
              {returnTarget === null
                ? ""
                : t("loans.returnDescription", {
                    title: returnTarget.bookTitle,
                  })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReturnTarget(null)}
              disabled={busyAction === "return"}
            >
              {t("loans.returnCancel")}
            </Button>
            <Button
              onClick={() => void onReturn()}
              disabled={busyAction === "return"}
              aria-busy={busyAction === "return"}
            >
              {busyAction === "return" && (
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              )}
              {busyAction === "return"
                ? t("loans.returning")
                : t("loans.returnConfirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={detailTarget !== null}
        onOpenChange={(open) => !open && setDetailTarget(null)}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-lg overflow-y-auto rounded-3xl p-0">
          {detailTarget !== null && (
            <>
              <DialogHeader className="border-b border-border/70 px-6 pt-7 pb-5 sm:px-7">
                <div className="flex items-start justify-between gap-4 pr-8">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                      {t("loans.receiptLabel")} · {detailTarget.loanId}
                    </p>
                    <DialogTitle className="display-tight mt-2 text-xl font-semibold leading-snug sm:text-2xl">
                      {detailTarget.bookTitle}
                    </DialogTitle>
                  </div>
                  <StatusPill
                    status={detailTarget.status}
                    label={t(`status.${detailTarget.status}`)}
                  />
                </div>
                <DialogDescription className="mt-2">
                  {t("loans.detailsDescription")}
                </DialogDescription>
              </DialogHeader>

              <dl className="grid grid-cols-2 gap-3 px-6 sm:px-7">
                <div className="rounded-2xl bg-secondary/75 p-4">
                  <dt className="text-xs text-muted-foreground">
                    {t("loans.borrowDate")}
                  </dt>
                  <dd className="mt-1 font-semibold">
                    {detailTarget.borrowDate}
                  </dd>
                </div>
                <div className="rounded-2xl bg-secondary/75 p-4">
                  <dt className="text-xs text-muted-foreground">
                    {t("loans.dueDate")}
                  </dt>
                  <dd className="mt-1 font-semibold">{detailTarget.dueDate}</dd>
                </div>
                <div className="rounded-2xl bg-secondary/75 p-4">
                  <dt className="text-xs text-muted-foreground">
                    {t("loans.renewed")}
                  </dt>
                  <dd className="mt-1 font-semibold">
                    {t("loans.renewalAllowance", {
                      count: detailTarget.renewCount,
                    })}
                  </dd>
                </div>
                <div className="rounded-2xl bg-secondary/75 p-4">
                  <dt className="text-xs text-muted-foreground">
                    {t("loans.estimatedFee")}
                  </dt>
                  <dd
                    className={`mt-1 font-semibold ${detailTarget.estimatedLateFee > 0 ? "text-destructive" : ""}`}
                  >
                    {detailTarget.estimatedLateFee > 0
                      ? money(detailTarget.estimatedLateFee)
                      : t("loans.noFee")}
                  </dd>
                </div>
              </dl>
              {detailTarget.daysLate > 0 && (
                <p className="mx-6 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive sm:mx-7">
                  {t("loans.feeEstimateNotice", {
                    count: detailTarget.daysLate,
                  })}
                </p>
              )}
              <DialogFooter className="mt-2 rounded-b-3xl px-6 sm:px-7">
                {ACTIVE_STATUSES.includes(detailTarget.status) &&
                  detailTarget.status === "BORROWED" &&
                  detailTarget.renewCount < 2 && (
                    <Button
                      variant="outline"
                      disabled={busyId === detailTarget.loanId}
                      onClick={() => openRenewal(detailTarget)}
                    >
                      {t("loans.renew")}
                    </Button>
                  )}
                {ACTIVE_STATUSES.includes(detailTarget.status) && (
                  <Button
                    disabled={busyId === detailTarget.loanId}
                    onClick={() => {
                      setReturnTarget(detailTarget);
                      setDetailTarget(null);
                    }}
                  >
                    {t("loans.return")}
                  </Button>
                )}
                <Button variant="ghost" onClick={() => setDetailTarget(null)}>
                  {t("loans.closeDetails")}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={renewTarget !== null}
        onOpenChange={(open) => !open && setRenewTarget(null)}
      >
        <DialogContent className="rounded-3xl p-0">
          {renewTarget !== null && (
            <>
              <DialogHeader className="border-b border-border/70 px-6 pt-7 pb-5">
                <DialogTitle className="display-tight text-xl font-semibold">
                  {t("loans.renewTitle")}
                </DialogTitle>
                <DialogDescription>
                  {t("loans.renewDescription", {
                    title: renewTarget.bookTitle,
                    dueDate: renewTarget.dueDate,
                  })}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-5 px-6">
                <div className="grid gap-2">
                  <Label htmlFor="renewal-date">{t("loans.renewDate")}</Label>
                  <Input
                    id="renewal-date"
                    type="date"
                    min={addDays(renewTarget.dueDate, 1)}
                    max={addDays(renewTarget.dueDate, 7)}
                    value={renewalDate}
                    onChange={(event) => setRenewalDate(event.target.value)}
                    className="h-12 rounded-xl"
                  />
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {t("loans.renewDays", {
                      count: calendarDaysBetween(
                        renewTarget.dueDate,
                        renewalDate,
                      ),
                    })}
                  </p>
                </div>
                <div className="rounded-2xl bg-primary/8 p-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    {t("loans.renewFee")}
                  </p>
                  <p className="display-tight mt-1 text-2xl font-semibold text-primary">
                    {money(0)}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {t("loans.renewFeeNote")}
                  </p>
                </div>
              </div>
              <DialogFooter className="mt-2 rounded-b-3xl px-6">
                <Button
                  variant="outline"
                  onClick={() => setRenewTarget(null)}
                  disabled={busyAction === "renew"}
                >
                  {t("loans.renewCancel")}
                </Button>
                <Button
                  id="btn-renew-confirm"
                  onClick={() =>
                    void onRenew(
                      renewTarget.loanId,
                      calendarDaysBetween(renewTarget.dueDate, renewalDate),
                    )
                  }
                  disabled={
                    busyAction === "renew" ||
                    calendarDaysBetween(renewTarget.dueDate, renewalDate) < 1 ||
                    calendarDaysBetween(renewTarget.dueDate, renewalDate) > 7
                  }
                  aria-busy={busyAction === "renew"}
                >
                  {busyAction === "renew" && (
                    <LoaderCircle
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  {busyAction === "renew"
                    ? t("loans.renewing")
                    : t("loans.renewConfirm")}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
