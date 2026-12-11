import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Valid8 API Docs | ERC-8004 Scores",
  description: "Valid8 REST API for ERC-8004 agent health scores on Base. Public reads and tiered fresh checks.",
  path: "/valid8/docs",
});

export default function DocsPage() {
  return (
    <article className="max-w-3xl space-y-3 text-[14px]">
      <h1 className="text-[28px] font-bold text-white">Valid8 API</h1>
      <p>Base path <span className="font-mono text-[13px]">/api/v1</span>. The machine spec is <a className="text-[#4c8dff]" href="/api/v1/openapi.json">/api/v1/openapi.json</a>.</p>
      <p>Every score payload includes <span className="font-mono">rubric</span> and <span className="font-mono">disclaimer</span>. Errors use <span className="font-mono">{`{ error: { code, message } }`}</span>.</p>
      <ul className="list-disc space-y-1 pl-5 text-[13px]">
        <li>GET /api/v1/agents</li>
        <li>GET /api/v1/agents/{"{id}"}</li>
        <li>GET /api/v1/agents/{"{id}"}/history?days=30</li>
        <li>GET /api/v1/leaderboard</li>
        <li>GET /api/v1/stats</li>
        <li>GET /api/v1/health</li>
        <li>GET /evidence/{"{hash}"}.json</li>
        <li>POST /api/v1/validations with {`{ agentId }`} — Bearer key, or the public pre-token limit</li>
        <li>GET /api/v1/me — session cookie or Bearer key</li>
      </ul>
      <p className="text-[13px] text-[#7d8590]">Public reads are limited to 30 requests a minute per IP. Badges are free.</p>
    </article>
  );
}
