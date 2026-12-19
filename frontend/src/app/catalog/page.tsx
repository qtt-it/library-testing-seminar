"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { TopBar } from "@/components/top-bar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
    <div className="min-h-screen">
      <TopBar member={member} />

      <main className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <h1 className="display-tight text-3xl font-semibold sm:text-4xl">
          Danh muc sach
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          {books.length} dau sach. He thong kiem tra han muc va no phi truoc
          khi cho muon.
        </p>

        {message !== "" && (
          <Alert
            id={failed ? "borrow-error" : "borrow-success"}
            variant={failed ? "destructive" : "default"}
            className="mt-6 rounded-xl"
          >
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        {/* Luoi the, khong phai bang: tren dien thoai bang bi tran ngang */}
        <div id="book-table" className="mt-8 grid gap-4 sm:grid-cols-2">
          {books.map((b) => {
            const soldOut = b.availableCopies === 0;

            return (
              <article
                key={b.bookId}
                id={`book-row-${b.bookId}`}
                className="flex flex-col rounded-2xl bg-secondary p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="display-tight text-lg font-semibold leading-snug">
                      {b.title}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {b.author}
                    </p>
                  </div>

                  <code className="shrink-0 rounded-full bg-background px-2.5 py-1 text-xs text-muted-foreground">
                    {b.bookId}
                  </code>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                  {soldOut ? (
                    <span className="rounded-full bg-destructive/10 px-2.5 py-1 font-medium text-destructive">
                      Het ban
                    </span>
                  ) : (
                    <span className="rounded-full bg-background px-2.5 py-1 text-muted-foreground">
                      Con {b.availableCopies} ban
                    </span>
                  )}

                  {b.reserved && (
                    <span className="rounded-full bg-background px-2.5 py-1 text-muted-foreground">
                      Da co nguoi dat
                    </span>
                  )}
                </div>

                <Button
                  id={`btn-borrow-${b.bookId}`}
                  disabled={busyId === b.bookId}
                  onClick={() => onBorrow(b.bookId)}
                  className="mt-6 h-11 w-full rounded-full font-medium sm:w-auto sm:self-start sm:px-7"
                >
                  Muon
                </Button>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
