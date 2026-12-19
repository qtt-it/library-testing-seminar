"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { login } from "@/lib/api";
import { saveSession } from "@/lib/session";

const TEST_ACCOUNTS = [
  { id: "SV001", note: "sinh vien, chua muon quyen nao" },
  { id: "SV002", note: "sinh vien, dang muon du 3 quyen" },
  { id: "SV003", note: "sinh vien, no phi 60.000d" },
  { id: "SV004", note: "sinh vien, no dung 50.000d" },
  { id: "GV001", note: "giang vien" },
  { id: "TT001", note: "thu thu" },
  { id: "SV009", note: "tai khoan bi khoa" },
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
    <main className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="grid w-full max-w-4xl gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Thu vien Hoa Sen</CardTitle>
            <CardDescription>He thong muon tra sach</CardDescription>
          </CardHeader>

          <CardContent>
            <form id="login-form" onSubmit={onSubmit} className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="member-id">Ma thanh vien</Label>
                <Input
                  id="member-id"
                  name="memberId"
                  placeholder="vd: SV001"
                  autoComplete="off"
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="password">Mat khau</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="off"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error !== "" && (
                <Alert variant="destructive" id="login-error">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                id="btn-login"
                className="w-full"
                disabled={busy}
              >
                {busy ? "Dang kiem tra..." : "Dang nhap"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card id="test-accounts">
          <CardHeader>
            <CardTitle className="text-base">Tai khoan thu nghiem</CardTitle>
            <CardDescription>
              Moi tai khoan phuc vu mot truong hop kiem thu khac nhau
            </CardDescription>
          </CardHeader>

          <CardContent>
            <ul className="grid gap-2 text-sm">
              {TEST_ACCOUNTS.map((a) => (
                <li
                  key={a.id}
                  className="flex items-baseline gap-3 border-b pb-2 last:border-0"
                >
                  <code className="font-mono font-semibold">{a.id}</code>
                  <span className="text-muted-foreground">{a.note}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">
              Mat khau chung: <code className="font-mono">123456</code>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
