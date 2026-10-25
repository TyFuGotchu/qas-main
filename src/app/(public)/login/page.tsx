import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Login",
  description: "Log in to your Quicksilver Quant Protocol account.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <section className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="font-mono text-slate-500">Loading...</div>}>
        <AuthForm mode="login" />
      </Suspense>
    </section>
  );
}