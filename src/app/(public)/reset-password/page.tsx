import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { privatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = privatePageMetadata({
  title: "Reset password | Quicksilver Algo",
  description: "Choose a new Quicksilver password.",
  path: "/reset-password",
});

export default function ResetPasswordPage() {
  return (
    <section className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="font-mono text-slate-500">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </section>
  );
}
