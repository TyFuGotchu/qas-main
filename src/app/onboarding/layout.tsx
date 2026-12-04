import { InstitutionalBackdrop } from "@/components/layout/InstitutionalBackdrop";
import { LEGAL_FOOTER } from "@/lib/site-ia";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="qs-environment relative min-h-screen">
      <InstitutionalBackdrop variant="auth" />
      <main className="relative z-[1] mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="relative z-[1] px-4 pb-8">
        <p className="mx-auto max-w-7xl font-mono text-[11px] leading-relaxed text-[#9AA3B2]">
          {LEGAL_FOOTER}
        </p>
      </footer>
    </div>
  );
}