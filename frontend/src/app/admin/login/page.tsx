import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/layout/logo";
import { getAdminName } from "@/lib/admin-api";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  if (await getAdminName()) redirect("/admin/jobs");
  return (
    <main className="flex min-h-dvh flex-col items-center bg-board px-4 pt-[12vh] pb-10 text-on-board dark:bg-page dark:text-ink">
      <Logo />
      <div className="mt-6 w-full max-w-sm rounded-xl border-2 border-on-board bg-surface p-6 text-ink dark:border-line">
        <h1 className="mb-5 text-2xl">Admin login</h1>
        <LoginForm />
      </div>
    </main>
  );
}
