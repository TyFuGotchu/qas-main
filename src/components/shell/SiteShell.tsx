"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

interface SiteShellProps {
  nav: ShellNav;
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

function active(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteShell({
  nav,
  accountHref,
  accountLabel,
  showAffiliates,
  communityUrl,
  farcasterUrl,
  mainClassName,
  children,
}: SiteShellProps) {
  const pathname = usePathname() || "/";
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

  const width = collapsed ? "lg:w-[72px]" : "lg:w-60";
  const pad = collapsed ? "lg:pl-[72px]" : "lg:pl-60";

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-[#1b222c] px-3 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4c8dff]" aria-label="Quicksilver home">
          <Logo />
          {!collapsed && <span className="truncate text-[15px] font-semibold tracking-tight text-[#e6edf3]">Quicksilver</span>}
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Primary">
        <p className={`px-2 pb-1 text-[11px] uppercase tracking-wider text-[#7d8590] ${collapsed ? "lg:sr-only" : ""}`}>Projects</p>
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
        <div className="my-3 border-t border-[#1b222c]" />
        <Group
          item={nav.bot}
          pathname={pathname}
          collapsed={collapsed}
          open={groups[nav.bot.id] !== false}
          onToggle={() => toggleGroup(nav.bot.id)}
        />
        <div className="mt-1">
          <ItemLink item={nav.academy} pathname={pathname} collapsed={collapsed} />
        </div>
        {nav.extras.length > 0 && (
          <ul className="mt-2 space-y-0.5">
            {nav.extras.map((item) => (
              <li key={item.id}>
                <ItemLink item={item} pathname={pathname} collapsed={collapsed} />
              </li>
            ))}
          </ul>
        )}
      </nav>
      <div className="border-t border-[#1b222c] px-2 py-3">
        <Link href="/support" className={linkClass(active(pathname, "/support"))} aria-current={active(pathname, "/support") ? "page" : undefined}>
          {collapsed ? "S" : "Support"}
        </Link>
        <button type="button" className={linkClass(false)} onClick={() => toggleGroup("legal")} aria-expanded={groups.legal === true}>
          {collapsed ? "L" : "Legal"}
        </button>
        {groups.legal && !collapsed && (
          <div className="ml-3 border-l border-[#1b222c] pl-2">
            <Link href="/terms" className={linkClass(active(pathname, "/terms"))}>Terms</Link>
            <Link href="/privacy" className={linkClass(active(pathname, "/privacy"))}>Privacy</Link>
            <Link href="/legal" className={linkClass(active(pathname, "/legal"))}>Legal</Link>
          </div>
        )}
        <Link href={accountHref} className={linkClass(active(pathname, accountHref))}>
          {collapsed ? accountLabel.slice(0, 1) : accountLabel}
        </Link>
        <div className={`mt-2 flex gap-2 px-2 ${collapsed ? "flex-col" : ""}`}>
          <Social href={X_TYFU_URL} label="@tyfugotchu" />
          <Social href={X_TRIPWIRE_URL} label="@tripwirescanner" />
          {farcasterUrl ? <Social href={farcasterUrl} label="Farcaster" /> : null}
        </div>
        <button
          type="button"
          onClick={toggleCollapsed}
          className="mt-2 hidden w-full rounded px-2 py-1 text-left text-[12px] text-[#7d8590] hover:bg-[#11161d] hover:text-[#e6edf3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4c8dff] lg:block"
        >
          {collapsed ? ">" : "< Collapse"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#07090c] text-[#e6edf3]">
      <div className="sticky top-0 z-40 flex h-12 items-center justify-between border-b border-[#1b222c] bg-[#07090c] px-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2" aria-label="Quicksilver home">
          <Logo />
          <span className="text-[15px] font-semibold">Quicksilver</span>
        </Link>
        <button
          type="button"
          className="rounded border border-[#1b222c] px-2 py-1 text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4c8dff]"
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
        className={`fixed bottom-0 left-0 top-0 z-50 w-60 border-r border-[#1b222c] bg-[#0d1117] motion-safe:transition-transform motion-safe:duration-150 ${width} ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        {sidebar}
      </aside>
      <div className={`${pad} flex min-h-screen flex-col motion-safe:transition-[padding] motion-safe:duration-150`}>
        <main className={`flex-1 px-3 py-4 sm:px-4 ${mainClassName ?? ""}`}>{children}</main>
        <SiteFooter showAffiliates={showAffiliates} communityUrl={communityUrl} />
      </div>
    </div>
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
          <button type="button" aria-expanded={open} aria-label={`${item.label} links`} onClick={onToggle} className="rounded px-1 text-[11px] text-[#7d8590] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4c8dff]">
            {open ? "−" : "+"}
          </button>
        )}
      </div>
      {open && children.length > 0 && !collapsed && (
        <ul className="ml-3 border-l border-[#1b222c] pl-2">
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
        className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[13px] text-[#e6edf3] hover:bg-[#11161d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4c8dff]"
      >
        <span>{collapsed ? "B" : item.label}</span>
        {!collapsed && <span className="text-[11px] text-[#7d8590]">{open ? "−" : "+"}</span>}
      </button>
      {open && !collapsed && item.children && (
        <ul className="ml-3 border-l border-[#1b222c] pl-2">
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
      <span className="truncate">{collapsed ? item.label.slice(0, 1) : item.label}</span>
      {!collapsed && item.ticker && <span className="font-mono text-[11px] tabular-nums text-[#7d8590]">{item.ticker}</span>}
      {!collapsed && item.status === "live" && <span className="inline-flex items-center gap-1 text-[10px] uppercase text-[#22c55e]"><span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" aria-hidden />live</span>}
      {!collapsed && item.status === "soon" && <span className="rounded border border-[#1b222c] px-1 text-[10px] uppercase text-[#7d8590]">Soon</span>}
      {!collapsed && item.status === "minted" && <span className="rounded border border-[#1b222c] px-1 text-[10px] uppercase text-[#7d8590]">Minted</span>}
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
  return `flex w-full items-center rounded px-2 py-1.5 text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#4c8dff] ${on ? "bg-[#11161d] text-[#4c8dff]" : "text-[#e6edf3] hover:bg-[#11161d]"}`;
}

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
      <rect width="22" height="22" rx="4" fill="#11161d" stroke="#1b222c" />
      <path d="M6 15.5 L11 5.5 L16 15.5" fill="none" stroke="#4c8dff" strokeWidth="1.6" />
      <path d="M8 12.2 H14" stroke="#e6edf3" strokeWidth="1.4" />
    </svg>
  );
}

function Social({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-[11px] text-[#7d8590] hover:text-[#4c8dff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4c8dff]" title={label}>
      {label.startsWith("@") ? <XMark className="h-3.5 w-3.5" /> : "FC"}
      <span className="sr-only">{label}</span>
    </a>
  );
}
