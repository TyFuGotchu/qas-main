import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Create account | Quicksilver Algo",
    description: "Create a Quicksilver account.",
    path: "/register",
  }),
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <section className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="font-mono text-slate-500">Loading...</div>}>
        <AuthForm mode="register" />
      </Suspense>
    </section>
  );
}