import type { ReactNode } from "react";
import Link from "next/link";
import type { ProjectConfig } from "@/config/projects";
import { CopyButton } from "@/components/valid8/CopyButton";

/** One layout for every token page. Pass the config entry and the page body. */
export function TokenProject({ token, children }: { token: ProjectConfig; children: ReactNode }) {
  const live = token.status === "live";
  return (
    <article className="space-y-3">
      <header className="qs-panel p-3 sm:p-4" style={{ boxShadow: `inset 3px 0 0 ${token.accent}` }}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="qs-label">{token.chain}</p>
            <h1 className="mt-1 text-[28px] font-bold tracking-tight text-white">{token.name} (${token.ticker})</h1>
            <p className="text-[13px] font-semibold text-[var(--qs-muted)]">${token.ticker}</p>
          </div>
          <span className={live ? "qs-pill qs-pos" : "qs-pill"}>{live ? "Live" : "Coming soon"}</span>
        </div>
        <p className="mt-2 max-w-2xl text-[13px] text-[var(--qs-muted)]">{token.description}</p>
        {token.tokenAddress ? (
          <p className="mt-2 flex flex-wrap items-center gap-2 break-all font-mono text-[12px] text-white">
            {token.tokenAddress}
            <CopyButton value={token.tokenAddress} />
          </p>
        ) : (
          <p className="mt-2 text-[13px] text-[var(--qs-muted)]">Contract not published yet.</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {token.tools.map((tool) => (
            <Link
              key={tool}
              href={toolHref(token, tool)}
              className="qs-pill"
              style={{ borderColor: token.accent, color: token.accent }}
            >
              {tool}
            </Link>
          ))}
          {token.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="qs-link text-[13px] font-semibold"
              {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {link.label}
            </a>
          ))}
        </div>
      </header>
      {children}
    </article>
  );
}

function toolHref(token: ProjectConfig, tool: string): string {
  if (tool.toLowerCase().includes("scanner")) return `${token.href}#scanner`;
  return token.href;
}
