"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FOOTER_MORE, FOOTER_NAV, LEGAL_FOOTER, LEGAL_NAV } from "@/lib/site-ia";
import { useSession } from "@/providers/SessionProvider";

export function SiteFooter({
  showAffiliates = false,
  communityUrl = "",
}: {
  showAffiliates?: boolean;
  communityUrl?: string;
}) {
  const year = new Date().getFullYear();
  const { user, setUser } = useSession();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
  }

  return (
    <footer className="mt-auto border-t border-[var(--qs-border)] bg-[var(--qs-bg)]">
      <div className="mx-auto grid max-w-5xl gap-8 px-6 py-12 sm:px-8 md:grid-cols-2">
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--qs-muted)]">
            Quicksilver Algo
          </p>
          {showAffiliates ? (
            <p className="mt-3 text-[13px]">
              <Link href="/affiliates" className="text-[var(--qs-accent-2)] hover:underline">
                Affiliates
              </Link>
            </p>
          ) : null}
          {communityUrl ? (
            <p className="mt-3 text-[13px]">
              <a href={communityUrl} className="text-[var(--qs-accent-2)] hover:underline" rel="noopener noreferrer">
                Community
              </a>
            </p>
          ) : null}
          <div className="mt-3 space-y-1">
            {FOOTER_NAV.map((link) =>
              user && link.href === "/login" ? (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => void handleLogout()}
                  className="flex h-6 items-center text-[13px] text-[var(--qs-muted)] transition-colors hover:text-[var(--qs-accent-2)]"
                >
                  Logout
                </button>
              ) : (
                <FooterLink key={link.href} href={link.href} external={link.external}>
                  {link.label}
                </FooterLink>
              )
            )}
          </div>
          <div className="mt-4 space-y-1">
            {FOOTER_MORE.map((link) => (
              <FooterLink key={link.href} href={link.href}>
                {link.label}
              </FooterLink>
            ))}
          </div>
        </div>
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--qs-muted)]">
            Legal
          </p>
          <div className="mt-3 space-y-1">
            {LEGAL_NAV.map((link) => (
              <FooterLink key={link.href} href={link.href}>
                {link.label}
              </FooterLink>
            ))}
          </div>
          <p className="mt-4 text-[11px] leading-5 text-[var(--qs-muted)]">{LEGAL_FOOTER}</p>
        </div>
      </div>
      <div className="border-t border-white/[0.08] px-6 py-3.5 sm:px-8">
        <p className="text-center font-mono text-[10px] tracking-wide text-[var(--qs-muted)]">
          © {year} Quicksilver Algo Systems · quicksilveralgo.com
        </p>
      </div>
    </footer>
  );
}

function FooterLink({
  href,
  children,
  external = false,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
}) {
  const className =
    "flex h-6 items-center text-[13px] text-[var(--qs-muted)] transition-colors hover:text-[var(--qs-accent-2)]";
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
