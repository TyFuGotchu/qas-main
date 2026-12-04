import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Choose a new Quicksilver password.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <section className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="font-mono text-slate-500">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </section>
  );
}
