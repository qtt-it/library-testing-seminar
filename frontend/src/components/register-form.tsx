"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { register, RequestError } from "@/lib/api";
import { saveSession } from "@/lib/session";
import { RegisterInput } from "@/lib/types";

type FieldName = keyof RegisterInput;

function localValidation(
  values: RegisterInput,
): Partial<Record<FieldName, string>> {
  const errors: Partial<Record<FieldName, string>> = {};
  if (values.fullName.trim().length < 2 || values.fullName.trim().length > 100)
    errors.fullName = "validation.fullName";
  if (!/^[A-Za-z][A-Za-z0-9._-]{2,29}$/.test(values.username))
    errors.username = "validation.username";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    errors.email = "validation.email";
  if (values.password.length < 8 || values.password.length > 64)
    errors.password = "validation.password";
  return errors;
}

/** A self-contained form keeps register validation usable before a round trip. */
export function RegisterForm() {
  const t = useTranslations();
  const router = useRouter();
  const [values, setValues] = useState<RegisterInput>({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function update(field: FieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setError("");
  }

  function announceError(message: string) {
    setError(message);
    requestAnimationFrame(() =>
      document.getElementById("register-error")?.focus(),
    );
  }

  function messageFor(field: FieldName) {
    const key = errors[field];
    return key ? (key.startsWith("validation.") ? t(`api.${key}`) : key) : "";
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = {
      ...values,
      fullName: values.fullName.trim(),
      username: values.username.trim(),
      email: values.email.trim(),
    };
    const localErrors = localValidation(normalized);
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      announceError(t("api.validation.summary"));
      return;
    }

    setBusy(true);
    try {
      const member = await register(normalized);
      saveSession(member);
      toast.success(t("register.success"), { description: member.fullName });
      router.push("/catalog");
    } catch (caught) {
      if (caught instanceof RequestError) {
        const fieldErrors = Object.fromEntries(
          Object.entries(caught.fields).map(([field, text]) => [field, text]),
        ) as Partial<Record<FieldName, string>>;
        setErrors(fieldErrors);
        announceError(caught.message);
        toast.error(t("register.errorTitle"), { description: caught.message });
      } else {
        announceError(t("register.errorNetwork"));
        toast.error(t("register.errorTitle"), {
          description: t("register.errorNetwork"),
        });
      }
    } finally {
      setBusy(false);
    }
  }

  const fields: Array<{
    name: FieldName;
    label: string;
    hint: string;
    type?: "email" | "password";
    autoComplete: string;
  }> = [
    {
      name: "fullName",
      label: t("register.fullName"),
      hint: "",
      autoComplete: "name",
    },
    {
      name: "username",
      label: t("register.username"),
      hint: t("register.usernameHint"),
      autoComplete: "username",
    },
    {
      name: "email",
      label: t("register.email"),
      hint: t("register.emailHint"),
      type: "email",
      autoComplete: "email",
    },
    {
      name: "password",
      label: t("register.password"),
      hint: t("register.passwordHint"),
      type: "password",
      autoComplete: "new-password",
    },
  ];

  return (
    <div>
      <h1 className="display-tight text-center text-3xl font-semibold sm:text-4xl">
        {t("register.title")}
      </h1>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        {t("register.subtitle")}
      </p>
      <form
        id="register-form"
        noValidate
        onSubmit={onSubmit}
        className="mt-8 grid gap-4"
      >
        {fields.map((field) => {
          const fieldMessage = messageFor(field.name);
          return (
            <div className="grid gap-2" key={field.name}>
              <Label htmlFor={field.name} className="text-sm">
                {field.label}
              </Label>
              <div className="relative">
                <Input
                  id={field.name}
                  name={field.name}
                  type={
                    field.name === "password" && showPassword
                      ? "text"
                      : (field.type ?? "text")
                  }
                  autoComplete={field.autoComplete}
                  value={values[field.name]}
                  onChange={(event) => update(field.name, event.target.value)}
                  aria-describedby={
                    field.hint || fieldMessage
                      ? `${field.name}-hint`
                      : undefined
                  }
                  aria-invalid={fieldMessage ? true : undefined}
                  className={`h-12 rounded-xl bg-background text-base ${field.name === "password" ? "pr-12" : ""}`}
                />
                {field.name === "password" && (
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={
                      showPassword
                        ? t("form.hidePassword")
                        : t("form.showPassword")
                    }
                    className="absolute inset-y-0 right-1 inline-flex w-10 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>
              {(field.hint || fieldMessage) && (
                <p
                  id={`${field.name}-hint`}
                  className={`text-xs leading-relaxed ${fieldMessage ? "text-destructive" : "text-muted-foreground"}`}
                >
                  {fieldMessage || field.hint}
                </p>
              )}
            </div>
          );
        })}
        {error !== "" && (
          <Alert
            variant="destructive"
            id="register-error"
            className="rounded-xl"
            role="alert"
            tabIndex={-1}
          >
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <Button
          type="submit"
          id="btn-register"
          disabled={busy}
          aria-busy={busy}
          className="mt-2 h-12 w-full rounded-full text-[0.9375rem] font-medium"
        >
          {busy ? t("register.submitting") : t("register.submit")}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {t("register.loginPrompt")}{" "}
          <Link
            href="/login"
            className="font-medium text-primary hover:underline"
          >
            {t("register.loginLink")}
          </Link>
        </p>
      </form>
    </div>
  );
}
