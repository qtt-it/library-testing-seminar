"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login } from "@/lib/api";
import { saveSession } from "@/lib/session";

export function LoginForm() {
  const t = useTranslations();
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const demoAccounts = [
    { id: "student", identifier: "SV001" },
    { id: "lecturer", identifier: "GV001" },
    { id: "librarian", identifier: "TT001" },
  ] as const;

  function showError(message: string) {
    setError(message);
    toast.error(t("login.errorTitle"), { description: message });
    requestAnimationFrame(() =>
      document.getElementById("login-error")?.focus(),
    );
  }

  function fillDemoAccount(identifier: string) {
    setIdentifier(identifier);
    setPassword("123456");
    setError("");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (identifier.trim() === "" || password === "") {
      showError(t("login.errorEmpty"));
      return;
    }

    setBusy(true);
    try {
      const member = await login(identifier.trim(), password);
      if (member === null) {
        showError(t("login.errorWrong"));
        return;
      }

      saveSession(member);
      setError("");
      toast.success(t("login.success"), { description: member.fullName });
      router.push("/catalog");
    } catch {
      showError(t("login.errorNetwork"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="display-tight text-center text-3xl font-semibold sm:text-4xl">
        {t("login.title")}
      </h1>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        {t("login.subtitle")}
      </p>

      <details className="mt-6 rounded-2xl border border-border/70 bg-secondary/55 p-3.5">
        <summary className="cursor-pointer text-sm font-medium text-foreground marker:text-primary">
          {t("login.demoTitle")}
        </summary>
        <div className="mt-3 border-t border-border/70 pt-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {t("login.demoHint")}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {demoAccounts.map(({ id, identifier }) => (
              <button
                key={id}
                type="button"
                onClick={() => fillDemoAccount(identifier)}
                className="min-h-11 rounded-xl border border-border bg-background px-2 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="block text-muted-foreground">
                  {t(`login.demo${id[0].toUpperCase()}${id.slice(1)}`)}
                </span>
                <span className="mt-0.5 block">{identifier}</span>
              </button>
            ))}
          </div>
        </div>
      </details>

      <form
        id="login-form"
        method="post"
        noValidate
        onSubmit={onSubmit}
        className="mt-8 grid gap-4"
      >
        <div className="grid gap-2">
          <Label htmlFor="identifier" className="text-sm">
            {t("login.identifier")}
          </Label>
          <Input
            id="identifier"
            name="identifier"
            placeholder="student@hoasen.edu.vn"
            autoComplete="username"
            aria-describedby={error ? "login-error" : undefined}
            aria-invalid={error ? true : undefined}
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            className="h-12 rounded-xl bg-background text-base"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="password" className="text-sm">
            {t("login.password")}
          </Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              aria-describedby={error ? "login-error" : undefined}
              aria-invalid={error ? true : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-12 rounded-xl bg-background pr-12 text-base"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={
                showPassword ? t("form.hidePassword") : t("form.showPassword")
              }
              className="absolute inset-y-0 right-1 inline-flex w-10 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {error !== "" && (
          <Alert
            variant="destructive"
            id="login-error"
            className="rounded-xl"
            role="alert"
            tabIndex={-1}
          >
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button
          type="submit"
          id="btn-login"
          disabled={busy}
          aria-busy={busy}
          className="mt-2 h-12 w-full rounded-full text-[0.9375rem] font-medium"
        >
          {busy ? t("login.submitting") : t("login.submit")}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {t("login.registerPrompt")}{" "}
          <Link
            href="/register"
            className="font-medium text-primary hover:underline"
          >
            {t("login.registerLink")}
          </Link>
        </p>
      </form>
    </div>
  );
}
