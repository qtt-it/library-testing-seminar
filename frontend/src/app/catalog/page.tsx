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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { borrow, listBooks } from "@/lib/api";
import { currentMember, saveSession } from "@/lib/session";
import { Book, Member } from "@/lib/types";

export default function CatalogPage() {
  const router = useRouter();
  const [member, setMember] = useState<Member | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    const m = currentMember();
    if (m === null) {
      router.replace("/");
      return;
    }
    setMember(m);
    listBooks().then(setBooks).catch(() => setBooks([]));
  }, [router]);

  async function onBorrow(bookId: string) {
    if (member === null) {
      return;
    }

    setBusyId(bookId);
    try {
      const res = await borrow(bookId, member.memberId);

      if (res.ok) {
        setFailed(false);
        setMessage("Muon sach thanh cong");

        // so sach dang muon doi roi, lay lai danh sach va cap nhat phien
        const next = { ...member, borrowedCount: member.borrowedCount + 1 };
        setMember(next);
        saveSession(next);
        setBooks(await listBooks());
      } else {
        setFailed(true);
        setMessage(res.reason);
      }
    } finally {
      setBusyId("");
    }
  }

  if (member === null) {
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <TopBar member={member} />

      <main className="mx-auto max-w-5xl p-4">
        <Card>
          <CardHeader>
            <CardTitle>Danh muc sach</CardTitle>
            <CardDescription>
              Chon mot quyen de muon. He thong kiem tra BR-06 va BR-07 truoc khi
              cho muon.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {message !== "" && (
              <Alert
                id={failed ? "borrow-error" : "borrow-success"}
                variant={failed ? "destructive" : "default"}
                className="mb-4"
              >
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}

            <Table id="book-table">
              <TableHeader>
                <TableRow>
                  <TableHead>Ma</TableHead>
                  <TableHead>Ten sach</TableHead>
                  <TableHead>Tac gia</TableHead>
                  <TableHead className="text-right">Con lai</TableHead>
                  <TableHead>Trang thai</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>

              <TableBody>
                {books.map((b) => (
                  <TableRow key={b.bookId} id={`book-row-${b.bookId}`}>
                    <TableCell className="font-mono">{b.bookId}</TableCell>
                    <TableCell className="font-medium">{b.title}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {b.author}
                    </TableCell>
                    <TableCell className="text-right">
                      {b.availableCopies}
                    </TableCell>
                    <TableCell>
                      {b.reserved && <Badge variant="outline">Da dat truoc</Badge>}
                      {b.availableCopies === 0 && (
                        <Badge variant="destructive">Het ban</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        id={`btn-borrow-${b.bookId}`}
                        disabled={busyId === b.bookId}
                        onClick={() => onBorrow(b.bookId)}
                      >
                        Muon
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
