"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { NavItem, NavLink } from "@/config/nav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { XMark } from "@/components/brand/XMark";
import { X_TRIPWIRE_URL, X_TYFU_URL } from "@/config/site";

export interface ShellNav {
  projects: NavItem[];
  bot: NavItem;
  academy: NavItem;
  extras: NavItem[];
}

export interface ShellChip {
  slug: string;
  name: string;
  href: string;
  accent: string;
}

export interface ShellTicker {
  indexed: string;
  scored: string;
  healthy: string;
  burned: string;
  scans: string;
}

interface SiteShellProps {
  nav: ShellNav;
  chips: ShellChip[];
  ticker: ShellTicker;
  accountHref: string;
  accountLabel: string;
  showAffiliates: boolean;
  communityUrl: string;
  farcasterUrl: string;
  mainClassName?: string;
  children: React.ReactNode;
}

const GROUP_KEY = "qs-nav-groups";
const COLLAPSE_KEY = "qs-sidebar-collapsed";

const TABS: Array<{ href: string; label: string; exact?: boolean }> = [
  { href: "/valid8", label: "Overview", exact: true },
  { href: "/valid8/agents", label: "Agents" },
  { href: "/valid8/leaderboard", label: "Leaderboard" },
  { href: "/valid8/founding", label: "Founding" },
  { href: "/valid8/token", label: "Tokens" },
  { href: "/valid8/docs", label: "API" },
  { href: "/valid8/mcp", label: "MCP" },
];

function active(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function tabOn(pathname: string, href: string, exact?: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteShell({
  nav,
  chips,
  ticker,
  accountHref,
  accountLabel,
  showAffiliates,
  communityUrl,
  farcasterUrl,
  mainClassName,
  children,
}: SiteShellProps) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [groups, setGroups] = useState<Record<string, boolean>>({});
  const onValid8 = pathname === "/valid8" || pathname.startsWith("/valid8/");
  const familyKey = onValid8 ? "in" : "out";
  const [seenFamily, setSeenFamily] = useState(familyKey);
  const [valid8Manual, setValid8Manual] = useState<boolean | null>(null);
  if (seenFamily !== familyKey) {
    setSeenFamily(familyKey);
    setValid8Manual(null);
  }
  const valid8Open = valid8Manual ?? onValid8;

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
      const raw = localStorage.getItem(GROUP_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, boolean>;
        delete parsed.valid8;
        setGroups(parsed);
      }
    } catch {
      // Ignore a broken localStorage value.
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function toggleGroup(id: string) {
    if (id === "valid8") {
      setValid8Manual(!(valid8Manual ?? onValid8));
      return;
    }
    setGroups((current) => {
      const next = { ...current, [id]: !current[id] };
      localStorage.setItem(GROUP_KEY, JSON.stringify(next));
      return next;
    });
  }

  function toggleCollapsed() {
    setCollapsed((value) => {
      localStorage.setItem(COLLAPSE_KEY, value ? "0" : "1");
      return !value;
    });
  }

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    if (!q) return;
    if (/^0x[a-fA-F0-9]{40}$/.test(q)) {
      router.push("/tripwire#scanner");
      return;
    }
    router.push(`/valid8/agents?q=${encodeURIComponent(q)}`);
  }

  const width = collapsed ? "lg:w-[68px]" : "lg:w-56";
  const pad = collapsed ? "lg:pl-[68px]" : "lg:pl-56";

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-[var(--qs-border)] px-3 py-2.5">
        <Link href="/" className="flex min-w-0 items-center gap-2 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--qs-accent)]" aria-label="Quicksilver home">
          <Logo />
          {!collapsed && <span className="truncate text-[14px] font-semibold tracking-tight text-white">Quicksilver</span>}
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-2" aria-label="Primary">
        <p className={`px-2 pb-1 text-[10px] font-medium uppercase tracking-wider text-[var(--qs-muted)] ${collapsed ? "lg:sr-only" : ""}`}>Projects</p>
        <ul className="space-y-0.5">
          {nav.projects.map((item) => (
            <NavRow
              key={item.id}
              item={item}
              pathname={pathname}
              collapsed={collapsed}
              open={item.id === "valid8" ? valid8Open : groups[item.id] === true}
              onToggle={() => toggleGroup(item.id)}
            />
          ))}
        </ul>
        <div className="my-2 border-t border-[var(--qs-border)]" />
        <Group
          item={nav.bot}
          pathname={pathname}
          collapsed={collapsed}
          open={groups[nav.bot.id] !== false}
          onToggle={() => toggleGroup(nav.bot.id)}
        />
        <div className="mt-0.5">
          <ItemLink item={nav.academy} pathname={pathname} collapsed={collapsed} />
        </div>
        {nav.extras.length > 0 && (
          <ul className="mt-1 space-y-0.5">
            {nav.extras.map((item) => (
              <li key={item.id}>
                <ItemLink item={item} pathname={pathname} collapsed={collapsed} />
              </li>
            ))}
          </ul>
        )}
      </nav>
      <div className="border-t border-[var(--qs-border)] px-2 py-2">
        <Link href="/support" className={linkClass(active(pathname, "/support"))} aria-current={active(pathname, "/support") ? "page" : undefined}>
          <NavIcon id="support" />
          {collapsed ? <span className="sr-only">Support</span> : "Support"}
        </Link>
        <button type="button" className={linkClass(false)} onClick={() => toggleGroup("legal")} aria-expanded={groups.legal === true}>
          <NavIcon id="legal" />
          {collapsed ? <span className="sr-only">Legal</span> : "Legal"}
        </button>
        {groups.legal && !collapsed && (
          <div className="ml-3 border-l border-[var(--qs-border)] pl-2">
            <Link href="/terms" className={linkClass(active(pathname, "/terms"))}>Terms</Link>
            <Link href="/privacy" className={linkClass(active(pathname, "/privacy"))}>Privacy</Link>
            <Link href="/legal" className={linkClass(active(pathname, "/legal"))}>Legal</Link>
          </div>
        )}
        <Link href={accountHref} className={linkClass(active(pathname, accountHref))}>
          <NavIcon id="account" />
          {collapsed ? <span className="sr-only">{accountLabel}</span> : accountLabel}
        </Link>
        <div className={`mt-2 flex gap-2 px-2 ${collapsed ? "flex-col" : ""}`}>
          <Social href={X_TYFU_URL} label="@tyfugotchu" />
          <Social href={X_TRIPWIRE_URL} label="@tripwirescanner" />
          {farcasterUrl ? <Social href={farcasterUrl} label="Farcaster" /> : null}
        </div>
        <button
          type="button"
          onClick={toggleCollapsed}
          className="mt-2 hidden w-full rounded px-2 py-1 text-left text-[12px] text-[var(--qs-muted)] hover:bg-[var(--qs-panel-2)] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--qs-accent)] lg:block"
        >
          {collapsed ? ">" : "< Collapse"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--qs-bg)] text-[var(--qs-text)]">
      <div className="sticky top-0 z-40 flex h-12 items-center justify-between border-b border-[var(--qs-border)] bg-[var(--qs-bg)] px-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2" aria-label="Quicksilver home">
          <Logo />
          <span className="text-[15px] font-semibold text-white">Quicksilver</span>
        </Link>
        <button
          type="button"
          className="rounded-lg border border-[var(--qs-border)] px-2 py-1 text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--qs-accent)]"
          aria-expanded={mobileOpen}
          aria-controls="site-sidebar"
          onClick={() => setMobileOpen((open) => !open)}
        >
          Menu
        </button>
      </div>
      {mobileOpen && (
        <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}
      <aside
        id="site-sidebar"
        className={`fixed bottom-0 left-0 top-0 z-50 w-56 border-r border-[var(--qs-border)] bg-[var(--qs-panel)] motion-safe:transition-transform motion-safe:duration-150 ${width} ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        {sidebar}
      </aside>
      <div className={`${pad} flex min-h-screen flex-col motion-safe:transition-[padding] motion-safe:duration-150`}>
        <header className="sticky top-12 z-30 border-b border-[var(--qs-border)] bg-[var(--qs-bg)] lg:top-0">
          <div className="flex flex-col gap-2 px-3 py-2 sm:flex-row sm:items-center">
            <nav className="flex min-w-0 flex-1 gap-1 overflow-x-auto" aria-label="Sections">
              {TABS.map((tab) => {
                const on = tabOn(pathname, tab.href, tab.exact);
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    aria-current={on ? "page" : undefined}
                    className={`shrink-0 border-b-2 px-2.5 py-1.5 text-[13px] font-medium ${on ? "border-[var(--qs-accent)] text-white" : "border-transparent text-[var(--qs-muted)] hover:text-white"}`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </nav>
            <form onSubmit={onSearch} className="w-full sm:max-w-md sm:flex-1" role="search">
              <label className="sr-only" htmlFor="site-search">Search agents, tokens, addresses</label>
              <input
                id="site-search"
                name="q"
                placeholder="Search agents, tokens, addresses"
                className="w-full rounded-full border border-[var(--qs-border)] bg-[var(--qs-panel)] px-4 py-1.5 text-[13px] text-white outline-none placeholder:text-[var(--qs-muted)] focus:border-[var(--qs-accent)]"
              />
            </form>
          </div>
          <div className="flex gap-1.5 overflow-x-auto px-3 pb-2" aria-label="Projects">
            {chips.map((chip) => {
              const on = active(pathname, chip.href);
              return (
                <Link
                  key={chip.slug}
                  href={chip.href}
                  aria-current={on ? "page" : undefined}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold"
                  style={{
                    borderColor: on ? chip.accent : "var(--qs-border)",
                    background: on ? `${chip.accent}22` : "transparent",
                    color: on ? "#fff" : "var(--qs-muted)",
                  }}
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-[#0B0B14]" style={{ background: chip.accent }} aria-hidden>
                    {chip.name.slice(0, 1)}
                  </span>
                  {chip.name}
                </Link>
              );
            })}
          </div>
          <div className="flex gap-4 overflow-x-auto border-t border-[var(--qs-border)] px-3 py-1 text-[11px] text-[var(--qs-muted)]">
            <TickerItem label="Agents indexed" value={ticker.indexed} />
            <TickerItem label="Scored" value={ticker.scored} />
            <TickerItem label="Healthy" value={ticker.healthy} />
            <TickerItem label="$VLD8 burned" value={ticker.burned} />
            <TickerItem label="Tripwire scans" value={ticker.scans} />
          </div>
        </header>
        <main className={`flex-1 px-3 py-3 sm:px-4 ${mainClassName ?? ""}`}>{children}</main>
        <SiteFooter showAffiliates={showAffiliates} communityUrl={communityUrl} />
      </div>
    </div>
  );
}

function TickerItem({ label, value }: { label: string; value: string }) {
  return (
    <span className="shrink-0">
      {label} <strong className="font-semibold text-white">{value}</strong>
    </span>
  );
}

function NavRow({
  item,
  pathname,
  collapsed,
  open,
  onToggle,
}: {
  item: NavItem;
  pathname: string;
  collapsed: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const children = item.children ?? [];
  return (
    <li>
      <div className="flex items-center">
        {item.href ? (
          <ItemLink item={item} pathname={pathname} collapsed={collapsed} />
        ) : (
          <span className={linkClass(false)}>{item.label}</span>
        )}
        {children.length > 0 && !collapsed && (
          <button type="button" aria-expanded={open} aria-label={`${item.label} links`} onClick={onToggle} className="rounded px-1 text-[11px] text-[var(--qs-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--qs-accent)]">
            {open ? "−" : "+"}
          </button>
        )}
      </div>
      {open && children.length > 0 && !collapsed && (
        <ul className="ml-3 border-l border-[var(--qs-border)] pl-2">
          {children.map((child) => (
            <li key={child.href}>
              <ChildLink link={child} pathname={pathname} />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function Group({
  item,
  pathname,
  collapsed,
  open,
  onToggle,
}: {
  item: NavItem;
  pathname: string;
  collapsed: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[13px] text-[var(--qs-text)] hover:bg-[var(--qs-panel-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--qs-accent)]"
      >
        <span className="flex min-w-0 items-center gap-2">
          <NavIcon id={item.id} />
          {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
        </span>
        {!collapsed && <span className="text-[11px] text-[var(--qs-muted)]">{open ? "−" : "+"}</span>}
      </button>
      {open && !collapsed && item.children && (
        <ul className="ml-3 border-l border-[var(--qs-border)] pl-2">
          {item.children.map((child) => (
            <li key={child.href}>
              <ChildLink link={child} pathname={pathname} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ItemLink({ item, pathname, collapsed }: { item: NavItem; pathname: string; collapsed: boolean }) {
  if (!item.href) return null;
  const on = active(pathname, item.href);
  const className = linkClass(on);
  const inner = (
    <span className="flex min-w-0 items-center gap-2">
      <NavIcon id={item.id} />
      <span className="truncate">{collapsed ? <span className="sr-only">{item.label}</span> : item.label}</span>
      {!collapsed && item.status === "live" && <StatusPill kind="live" />}
      {!collapsed && item.status === "soon" && <StatusPill kind="soon" />}
      {!collapsed && item.status === "minted" && <StatusPill kind="minted" />}
    </span>
  );
  if (item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={item.href} className={className} aria-current={on ? "page" : undefined}>
      {inner}
    </Link>
  );
}

function StatusPill({ kind }: { kind: "live" | "soon" | "minted" }) {
  if (kind === "live") {
    return <span className="rounded-full bg-[#22C55E]/15 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-[#22C55E]">LIVE</span>;
  }
  if (kind === "minted") {
    return <span className="rounded-full bg-[#8B5CF6]/20 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-[#A78BFA]">MINTED</span>;
  }
  return <span className="rounded-full border border-[var(--qs-border)] px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-[var(--qs-muted)]">SOON</span>;
}

function ChildLink({ link, pathname }: { link: NavLink; pathname: string }) {
  const on = !link.external && active(pathname, link.href);
  const className = linkClass(on);
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
        {link.label}
      </a>
    );
  }
  return (
    <Link href={link.href} className={className} aria-current={on ? "page" : undefined}>
      {link.label}
    </Link>
  );
}

function linkClass(on: boolean): string {
  return `flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--qs-accent)] ${on ? "bg-[#8B5CF6]/15 font-medium text-[#A78BFA]" : "text-[var(--qs-text)] hover:bg-[var(--qs-panel-2)]"}`;
}

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
      <rect width="22" height="22" rx="5" fill="#14141F" stroke="#8B5CF6" />
      <path d="M6 15.5 L11 5.5 L16 15.5" fill="none" stroke="#A78BFA" strokeWidth="1.6" />
      <path d="M8 12.2 H14" stroke="#F4F4F5" strokeWidth="1.4" />
    </svg>
  );
}

function NavIcon({ id }: { id: string }) {
  const common = { width: 15, height: 15, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.4, "aria-hidden": true as const };
  if (id === "home") {
    return (
      <svg {...common}>
        <path d="M2.5 7.2 8 2.8l5.5 4.4V13a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V7.2Z" />
      </svg>
    );
  }
  if (id === "tripwire") {
    return (
      <svg {...common}>
        <path d="M8 1.8 13 4v3.6c0 3-2.1 5-5 6.4-2.9-1.4-5-3.4-5-6.4V4l5-2.2Z" />
      </svg>
    );
  }
  if (id === "valid8") {
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="5.2" />
        <path d="M5.4 8.1 7.1 9.8 10.7 6.2" />
      </svg>
    );
  }
  if (id === "tradelocker") {
    return (
      <svg {...common}>
        <rect x="3" y="4" width="10" height="8" rx="1.4" />
        <path d="M6 12.5v1.2M10 12.5v1.2M5.2 13.7h5.6" />
      </svg>
    );
  }
  if (id === "academy") {
    return (
      <svg {...common}>
        <path d="M2.5 6.5 8 3.8l5.5 2.7L8 9.2 2.5 6.5Z" />
        <path d="M5 8v2.4c1.6 1 4.4 1 6 0V8" />
      </svg>
    );
  }
  if (id === "support") {
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="5.2" />
        <path d="M6.2 6.4a1.8 1.8 0 0 1 3.4.8c0 1.2-1.6 1.4-1.6 2.4" />
        <path d="M8 11.6h.01" />
      </svg>
    );
  }
  if (id === "legal") {
    return (
      <svg {...common}>
        <path d="M8 2.2v11.2M4.2 4.2h7.6M3 8.2l1.6 3.2h-3.2L3 8.2ZM13 8.2l1.6 3.2h-3.2L13 8.2Z" />
      </svg>
    );
  }
  if (id === "account") {
    return (
      <svg {...common}>
        <circle cx="8" cy="5.6" r="2.1" />
        <path d="M3.6 12.4c.7-2 2.3-3 4.4-3s3.7 1 4.4 3" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="8" cy="8" r="3.2" />
    </svg>
  );
}

function Social({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-[var(--qs-muted)] hover:text-[var(--qs-accent-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--qs-accent)]" title={label}>
      {label.startsWith("@") ? <XMark className="h-3.5 w-3.5" /> : "FC"}
      <span className="sr-only">{label}</span>
    </a>
  );
}
