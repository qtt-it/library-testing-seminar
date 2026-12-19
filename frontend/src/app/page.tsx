"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login } from "@/lib/api";
import { saveSession } from "@/lib/session";

const BEATS = [
  { stat: "6", unit: "dau sach", line: "Tra cuu danh muc va tinh trang con lai theo thoi gian thuc." },
  { stat: "3", unit: "quyen moi luot", line: "Han muc tu dong theo loai thanh vien, sinh vien ba va giang vien muoi." },
  { stat: "7", unit: "ngay moi lan gia han", line: "Gia han truc tuyen toi hai lan, khong can len quay." },
];

export default function LoginPage() {
  const router = useRouter();
  const [memberId, setMemberId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.SyntheticEvent) {
    e.preventDefault();

    if (memberId.trim() === "" || password === "") {
      setError("Vui long nhap ma thanh vien va mat khau");
      return;
    }

    setBusy(true);
    try {
      const member = await login(memberId.trim().toUpperCase(), password);
      if (member === null) {
        setError("Ma thanh vien hoac mat khau khong dung");
        return;
      }
      saveSession(member);
      setError("");
      router.push("/catalog");
    } catch {
      setError("Khong ket noi duoc may chu");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen">

      {/* Thanh dau trang trong mo, dinh tren cung */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <nav className="mx-auto flex h-12 max-w-5xl items-center justify-between px-5 text-[0.8125rem]">
          <span className="font-semibold tracking-tight">Thu vien Hoa Sen</span>

          <div className="hidden items-center gap-7 text-muted-foreground sm:flex">
            <a href="#gioi-thieu" className="hover:text-foreground">Gioi thieu</a>
            <a href="#quy-dinh" className="hover:text-foreground">Quy dinh muon</a>
            <a href="#dang-nhap" className="hover:text-foreground">Dang nhap</a>
          </div>

          <a
            href="#dang-nhap"
            className="rounded-full bg-primary px-3.5 py-1 text-[0.8125rem] font-medium text-primary-foreground"
          >
            Vao thu vien
          </a>
        </nav>
      </header>

      {/* Hero */}
      <section className="px-5 pb-16 pt-14 text-center sm:pb-24 sm:pt-24">
        <h1 className="display-tight mx-auto max-w-4xl text-[2.5rem] font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">
          Thu vien Hoa Sen
        </h1>
        <p className="display-tight mx-auto mt-3 max-w-2xl text-xl font-medium text-muted-foreground sm:mt-5 sm:text-2xl">
          Muon sach, gia han va tra cuu. Tat ca trong trinh duyet.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
          <a
            href="#dang-nhap"
            className="w-full max-w-xs rounded-full bg-primary px-6 py-3 text-[0.9375rem] font-medium text-primary-foreground transition-opacity hover:opacity-85 sm:w-auto"
          >
            Dang nhap
          </a>
          <a
            href="#quy-dinh"
            className="text-[0.9375rem] text-primary hover:underline"
          >
            Xem quy dinh muon &rsaquo;
          </a>
        </div>

        {/* Khung anh san pham. Day la cho dat anh chup man hinh that khi co. */}
        <div className="mx-auto mt-12 max-w-4xl px-0 sm:mt-16">
          <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-secondary sm:rounded-[1.75rem]">
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <span className="display-tight text-4xl font-semibold text-muted-foreground/40 sm:text-6xl">
                6
              </span>
              <span className="text-sm text-muted-foreground sm:text-base">
                dau sach dang co trong danh muc
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Cac diem chinh */}
      <section id="gioi-thieu" className="bg-secondary px-5 py-16 sm:py-24">
        <div className="mx-auto grid max-w-5xl gap-10 sm:grid-cols-3 sm:gap-8">
          {BEATS.map((b) => (
            <div key={b.unit}>
              <p className="display-tight text-4xl font-semibold sm:text-5xl">
                {b.stat}
              </p>
              <p className="mt-1 text-sm font-medium">{b.unit}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {b.line}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Dang nhap */}
      <section id="dang-nhap" className="px-5 py-16 sm:py-24">
        <div className="mx-auto max-w-sm">
          <h2 className="display-tight text-center text-3xl font-semibold sm:text-4xl">
            Dang nhap
          </h2>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Dung ma thanh vien do thu vien cap.
          </p>

          <form id="login-form" onSubmit={onSubmit} className="mt-8 grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="member-id" className="text-sm">
                Ma thanh vien
              </Label>
              <Input
                id="member-id"
                name="memberId"
                placeholder="SV001"
                autoComplete="off"
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="h-12 rounded-xl bg-secondary text-base"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="password" className="text-sm">
                Mat khau
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 rounded-xl bg-secondary text-base"
              />
            </div>

            {error !== "" && (
              <Alert variant="destructive" id="login-error" className="rounded-xl">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              id="btn-login"
              disabled={busy}
              className="mt-2 h-12 w-full rounded-full text-[0.9375rem] font-medium"
            >
              {busy ? "Dang kiem tra..." : "Dang nhap"}
            </Button>
          </form>
        </div>
      </section>

      {/* Quy dinh muon, dang bang so sanh */}
      <section id="quy-dinh" className="bg-secondary px-5 py-16 sm:py-24">
        <div className="mx-auto max-w-4xl">
          <h2 className="display-tight text-center text-3xl font-semibold sm:text-4xl">
            Quy dinh muon
          </h2>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-background p-7">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Sinh vien
              </p>
              <p className="display-tight mt-2 text-4xl font-semibold">3 quyen</p>
              <ul className="mt-5 grid gap-2.5 text-sm text-muted-foreground">
                <li>Muon toi da 3 quyen cung luc</li>
                <li>Gia han 2 lan, moi lan 7 ngay</li>
                <li>No phi tren 50.000d thi tam dung muon</li>
              </ul>
            </div>

            <div className="rounded-2xl bg-background p-7">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Giang vien
              </p>
              <p className="display-tight mt-2 text-4xl font-semibold">10 quyen</p>
              <ul className="mt-5 grid gap-2.5 text-sm text-muted-foreground">
                <li>Muon toi da 10 quyen cung luc</li>
                <li>Gia han 2 lan, moi lan 7 ngay</li>
                <li>Phi tra tre duoc giam mot nua</li>
              </ul>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-background p-7">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Phi tra tre
            </p>
            <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
              <div className="flex justify-between border-b pb-2">
                <dt className="text-muted-foreground">Tuan dau</dt>
                <dd className="font-medium">5.000d mot ngay</dd>
              </div>
              <div className="flex justify-between border-b pb-2">
                <dt className="text-muted-foreground">Tu ngay thu tam</dt>
                <dd className="font-medium">10.000d mot ngay</dd>
              </div>
              <div className="flex justify-between border-b pb-2">
                <dt className="text-muted-foreground">Toi da</dt>
                <dd className="font-medium">150.000d</dd>
              </div>
              <div className="flex justify-between border-b pb-2">
                <dt className="text-muted-foreground">Qua 30 ngay</dt>
                <dd className="font-medium">200.000d, tinh mat sach</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <footer className="px-5 py-10 text-[0.75rem] leading-relaxed text-muted-foreground">
        <div className="mx-auto max-w-5xl">
          <p>
            He thong muon tra sach, Thu vien Dai hoc Hoa Sen. Day la phan mem
            duoc dung lam doi tuong kiem thu cho mon Kiem thu phan mem.
          </p>
          <p className="mt-3 border-t pt-3">
            Copyright 2026 Dai hoc Hoa Sen. Moi quyen duoc bao luu.
          </p>
        </div>
      </footer>
    </div>
  );
}
