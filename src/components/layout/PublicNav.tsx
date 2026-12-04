"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import Button from "@/components/ui/Button";
import { useSession } from "@/providers/SessionProvider";
import { Menu, X, Zap } from "lucide-react";
import { PUBLIC_NAV } from "@/lib/site-ia";

function isNavLinkActive(pathname: string, href: string, external: boolean): boolean {
  if (external) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PublicNav() {
  const pathname = usePathname();
  const { user } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navLinks = PUBLIC_NAV.filter((link) => !(user && link.href === "/login"));

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="qs-nav-glass fixed top-0 z-50 w-full">
        <div className="mx-auto flex h-14 min-h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
          <Link href="/" className="group flex min-w-0 shrink items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-white/[0.08] bg-[#141A24]">
              <Zap className="h-4 w-4 text-[#7FE7DC]" />
            </div>
            <span className="truncate text-xs font-semibold tracking-tight text-[#F3F5F7] sm:text-sm">
              QUICKSILVER<span className="text-[#7FE7DC]">.ALGO</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-3 lg:flex xl:gap-4">
            {navLinks.map((link) =>
              link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[12px] tracking-tight text-[#9AA3B2] transition-colors hover:text-[#F3F5F7] xl:text-[13px]"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-[12px] tracking-tight transition-colors xl:text-[13px]",
                    isNavLinkActive(pathname, link.href, link.external)
                      ? "text-[#7FE7DC]"
                      : "text-[#9AA3B2] hover:text-[#F3F5F7]"
                  )}
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {user ? (
              <Link href="/dashboard">
                <Button variant="primary" size="sm">
                  Dashboard
                </Button>
              </Link>
            ) : null}
            <button
              type="button"
              className="rounded-lg border border-slate-700/50 p-2 text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 lg:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((open) => !open)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <div className="qs-nav-energy-line h-[2px] w-full" aria-hidden />
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <nav className="absolute right-0 top-14 flex w-full max-w-xs flex-col gap-1 border-b border-l border-slate-800/60 bg-obsidian-950 p-4 shadow-xl sm:top-16">
            {navLinks.map((link) =>
              link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[6px] px-4 py-3 text-sm tracking-tight text-[#9AA3B2] hover:bg-white/[0.03] hover:text-[#F3F5F7]"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-[6px] px-4 py-3 text-sm tracking-tight transition-colors",
                    isNavLinkActive(pathname, link.href, link.external)
                      ? "bg-white/[0.04] text-[#7FE7DC]"
                      : "text-[#9AA3B2] hover:bg-white/[0.03] hover:text-[#F3F5F7]"
                  )}
                >
                  {link.label}
                </Link>
              )
            )}
            {user ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-4 py-3 font-mono text-sm uppercase tracking-widest text-cyan-400 hover:bg-slate-800/50"
              >
                Dashboard
              </Link>
            ) : null}
          </nav>
        </div>
      )}
    </>
  );
}
