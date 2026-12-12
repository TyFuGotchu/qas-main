"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FARCASTER_PROFILE_URL, GITHUB_REPO_URL } from "@/config/site";
import { FOOTER_PROJECTS, FOOTER_RESOURCES, LEGAL_FOOTER, LEGAL_NAV } from "@/lib/site-ia";
import { useSession } from "@/providers/SessionProvider";

export function SiteFooter({
  communityUrl = "",
}: {
  communityUrl?: string;
}) {
  const year = new Date().getFullYear();
  const { user, setUser } = useSession();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.refresh();
  }

  return (
    <footer className="mt-auto border-t border-[var(--qs-border)] bg-[var(--qs-bg)]">
      <div className="mx-auto grid max-w-5xl gap-8 px-6 py-12 sm:px-8 md:grid-cols-3">
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--qs-muted)]">
            Projects
          </p>
          <div className="mt-3 space-y-1">
            {FOOTER_PROJECTS.map((link) => (
              <FooterLink key={link.href} href={link.href}>
                {link.label}
              </FooterLink>
            ))}
          </div>
        </div>
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--qs-muted)]">
            Resources
          </p>
          <div className="mt-3 space-y-1">
            {FOOTER_RESOURCES.map((link) => (
              <FooterLink key={link.href} href={link.href}>
                {link.label}
              </FooterLink>
            ))}
            {communityUrl ? (
              <FooterLink href={communityUrl} external>
                Community
              </FooterLink>
            ) : null}
            {user ? (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex h-6 items-center text-[13px] text-[var(--qs-muted)] transition-colors hover:text-[var(--qs-accent-2)]"
              >
                Log out
              </button>
            ) : null}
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
        <div className="flex items-center justify-center gap-4">
          <IconLink href={FARCASTER_PROFILE_URL} label="Farcaster @tyfugotchu">
            <FarcasterIcon />
          </IconLink>
          <IconLink href={GITHUB_REPO_URL} label="GitHub TyFuGotchu/qas-main">
            <GitHubIcon />
          </IconLink>
        </div>
        <p className="mt-2 text-center font-mono text-[10px] tracking-wide text-[var(--qs-muted)]">
          © {year} Quicksilver · quicksilveralgo.com
        </p>
      </div>
    </footer>
  );
}

function IconLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="text-[var(--qs-muted)] transition-colors hover:text-[var(--qs-accent-2)]"
    >
      {children}
    </a>
  );
}

function FarcasterIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        fill="currentColor"
        d="M16.8 4H7.2A2.2 2.2 0 0 0 5 6.2v11.6A2.2 2.2 0 0 0 7.2 20h9.6a2.2 2.2 0 0 0 2.2-2.2V6.2A2.2 2.2 0 0 0 16.8 4Zm-7.1 12.1V8.6h1.7v7.5H9.7Zm4.9 0V8.6h1.7v7.5h-1.7Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.65 7.65 0 0 1 8 3.87c.68 0 1.36.09 2 .26 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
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
