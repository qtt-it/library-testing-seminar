import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PublicHeader } from "@/components/public-header";
import { RegisterForm } from "@/components/register-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("registerTitle"), description: t("registerDescription") };
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-secondary">
      <PublicHeader />
      <main className="mx-auto flex max-w-5xl justify-center px-5 py-16 sm:py-24">
        <section className="w-full max-w-md rounded-3xl border border-border/70 bg-background p-7 shadow-xl shadow-black/5 sm:p-9">
          <RegisterForm />
        </section>
      </main>
    </div>
  );
}
