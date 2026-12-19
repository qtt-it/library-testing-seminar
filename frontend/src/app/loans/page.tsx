"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { TopBar } from "@/components/top-bar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { lateFee, loansOf, money, renew } from "@/lib/api";
import { currentMember } from "@/lib/session";
import { Loan, Member } from "@/lib/types";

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
    <div className="min-h-screen bg-muted/40">
      <TopBar member={member} />

      <main className="mx-auto grid max-w-5xl gap-4 p-4">
        <Card>
          <CardHeader>
            <CardTitle>Phieu dang muon</CardTitle>
            <CardDescription>
              Gia han them mot tuan. Luat BR-08, BR-09, BR-10.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {message !== "" && (
              <Alert
                id={failed ? "renew-error" : "renew-success"}
                variant={failed ? "destructive" : "default"}
                className="mb-4"
              >
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}

            {loans.length === 0 ? (
              <p id="no-loans" className="text-sm text-muted-foreground">
                Chua muon quyen nao.
              </p>
            ) : (
              <Table id="loan-table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Phieu</TableHead>
                    <TableHead>Ten sach</TableHead>
                    <TableHead>Han tra</TableHead>
                    <TableHead className="text-right">So lan gia han</TableHead>
                    <TableHead>Trang thai</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {loans.map((l) => (
                    <TableRow key={l.loanId} id={`loan-row-${l.loanId}`}>
                      <TableCell className="font-mono">{l.loanId}</TableCell>
                      <TableCell className="font-medium">
                        {l.bookTitle}
                      </TableCell>
                      <TableCell id={`due-date-${l.loanId}`}>
                        {l.dueDate}
                      </TableCell>
                      <TableCell
                        className="text-right"
                        id={`renew-count-${l.loanId}`}
                      >
                        {l.renewCount}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            l.status === "OVERDUE" ? "destructive" : "secondary"
                          }
                        >
                          {l.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          id={`btn-renew-${l.loanId}`}
                          disabled={busyId === l.loanId}
                          onClick={() => onRenew(l.loanId)}
                        >
                          Gia han
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Uoc tinh phi tra tre</CardTitle>
            <CardDescription>
              Luat BR-01 den BR-05. Tuan dau 5.000d mot ngay, tu ngay thu 8 la
              10.000d, tran 150.000d, qua 30 ngay tinh mat sach.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="flex flex-wrap items-end gap-3">
              <div className="grid gap-2">
                <Label htmlFor="days-late">So ngay tre</Label>
                <Input
                  id="days-late"
                  className="w-32"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                />
              </div>

              <Button id="btn-calc-fee" onClick={onCalcFee}>
                Tinh phi
              </Button>

              {fee !== null && (
                <p className="text-lg font-semibold" id="fee-result">
                  {money(fee)}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
