"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { TopBar } from "@/components/top-bar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lateFee, loansOf, money, renew } from "@/lib/api";
import { currentMember } from "@/lib/session";
import { Loan, Member } from "@/lib/types";

const STATUS_LABEL: Record<string, string> = {
  BORROWED: "Dang muon",
  OVERDUE: "Qua han",
  RETURNED: "Da tra",
  LOST: "Bao mat",
};

export default function LoansPage() {
  const router = useRouter();
  const [member, setMember] = useState<Member | null>(null);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState("");

  const [days, setDays] = useState("10");
  const [fee, setFee] = useState<number | null>(null);

  useEffect(() => {
    const m = currentMember();
    if (m === null) {
      router.replace("/");
      return;
    }
    setMember(m);
    loansOf(m.memberId).then(setLoans).catch(() => setLoans([]));
  }, [router]);

  async function onRenew(loanId: string) {
    if (member === null) {
      return;
    }

    setBusyId(loanId);
    try {
      const res = await renew(loanId);
      setFailed(!res.ok);
      setMessage(res.ok ? "Gia han them 7 ngay" : res.reason);
      setLoans(await loansOf(member.memberId));
    } finally {
      setBusyId("");
    }
  }

  async function onCalcFee() {
    if (member === null) {
      return;
    }
    const n = Number.parseInt(days, 10);
    if (Number.isNaN(n)) {
      return;
    }
    const res = await lateFee(n, member.memberId);
    setFee(res.fee);
  }

  if (member === null) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <TopBar member={member} />

      <main className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <h1 className="display-tight text-3xl font-semibold sm:text-4xl">
          Phieu dang muon
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Moi phieu gia han them bay ngay, toi da hai lan.
        </p>

        {message !== "" && (
          <Alert
            id={failed ? "renew-error" : "renew-success"}
            variant={failed ? "destructive" : "default"}
            className="mt-6 rounded-xl"
          >
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        {loans.length === 0 ? (
          <p
            id="no-loans"
            className="mt-8 rounded-2xl bg-secondary p-10 text-center text-sm text-muted-foreground"
          >
            Chua muon quyen nao.
          </p>
        ) : (
          <div id="loan-table" className="mt-8 grid gap-4">
            {loans.map((l) => {
              const overdue = l.status === "OVERDUE";

              return (
                <article
                  key={l.loanId}
                  id={`loan-row-${l.loanId}`}
                  className="rounded-2xl bg-secondary p-6 sm:flex sm:items-center sm:justify-between sm:gap-6"
                >
                  <div className="min-w-0">
                    <h2 className="display-tight text-lg font-semibold leading-snug">
                      {l.bookTitle}
                    </h2>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                      <span>
                        Han tra{" "}
                        <span
                          id={`due-date-${l.loanId}`}
                          className="font-medium text-foreground"
                        >
                          {l.dueDate}
                        </span>
                      </span>

                      <span>
                        Da gia han{" "}
                        <span
                          id={`renew-count-${l.loanId}`}
                          className="font-medium text-foreground"
                        >
                          {l.renewCount}
                        </span>
                        /2
                      </span>

                      <span
                        className={
                          "rounded-full px-2.5 py-0.5 text-xs font-medium " +
                          (overdue
                            ? "bg-destructive/10 text-destructive"
                            : "bg-background text-muted-foreground")
                        }
                      >
                        {STATUS_LABEL[l.status] ?? l.status}
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    id={`btn-renew-${l.loanId}`}
                    disabled={busyId === l.loanId}
                    onClick={() => onRenew(l.loanId)}
                    className="mt-5 h-11 w-full shrink-0 rounded-full bg-background font-medium sm:mt-0 sm:w-auto sm:px-7"
                  >
                    Gia han
                  </Button>
                </article>
              );
            })}
          </div>
        )}

        {/* Uoc tinh phi tra tre */}
        <section className="mt-12 rounded-2xl bg-secondary p-6 sm:p-8">
          <h2 className="display-tight text-xl font-semibold sm:text-2xl">
            Uoc tinh phi tra tre
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Tuan dau 5.000d mot ngay, tu ngay thu tam la 10.000d. Toi da
            150.000d. Qua 30 ngay tinh mat sach, 200.000d.
          </p>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="grid gap-2">
              <Label htmlFor="days-late" className="text-sm">
                So ngay tre
              </Label>
              <Input
                id="days-late"
                inputMode="numeric"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="h-12 rounded-xl bg-background text-base sm:w-32"
              />
            </div>

            <Button
              id="btn-calc-fee"
              onClick={onCalcFee}
              className="h-12 rounded-full font-medium sm:px-7"
            >
              Tinh phi
            </Button>

            {fee !== null && (
              <p
                id="fee-result"
                className="display-tight text-3xl font-semibold sm:ml-4 sm:text-4xl"
              >
                {money(fee)}
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
