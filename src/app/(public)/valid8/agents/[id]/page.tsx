import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { DISCLAIMER } from "@/config/brand";
import { tokenAddress, tokenLaunched } from "@/config/site";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { sparkline, ago, num } from "@/lib/valid8/format";
import { resolveAgent, scoreHistory } from "@/lib/valid8/queries";
import { RequestValidation } from "@/components/valid8/RequestValidation";

export const dynamic = "force-dynamic";

type Params = { id: string };

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const id = Number(params.id);
  const gate = Number.isInteger(id) ? await resolveAgent(id) : null;
  const agent = gate?.kind === "ok" ? gate.agent : null;
  const name = agent?.name || "Agent";
  const score = agent?.score == null ? "unscored" : String(Math.round(agent.score));
  return pageMetadata({
    title: `${name} score ${score} | Valid8`,
    description: `${name} has a Valid8 health score of ${score}. ERC-8004 agent on Base.`,
    path: `/valid8/agents/${id}`,
    kind: "agent",
    score: agent?.score,
  });
}

export default async function AgentProfile({ params }: { params: Params }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 0) notFound();
  const gate = await resolveAgent(id);
  if (gate.kind === "redirect") permanentRedirect(`/valid8/agents/${gate.id}`);
  if (gate.kind === "hidden") notFound();
  const agent = gate.kind === "ok" ? gate.agent : null;
  if (!agent) {
    return (
      <div>
        <h1 className="text-[20px] font-semibold">Agent {id}</h1>
        <p className="mt-2 text-[13px] text-[#7d8590]">This id is not in the local index yet.</p>
        <p className="mt-2 text-[13px]"><Link href="/valid8/agents">Back to the agent index</Link></p>
      </div>
    );
  }
  const history = await scoreHistory(id, 30);
  const points = sparkline(history.map((point) => point.score), 280, 48);
  const badge = `/badge/${id}.svg`;
  const pageUrl = `/valid8/agents/${id}`;
  const name = agent.name || `Agent ${agent.agent_id}`;
  return (
    <article className="space-y-4">
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Valid8", path: "/valid8" },
          { name: "Agents", path: "/valid8/agents" },
          { name, path: pageUrl },
        ])}
      />
      <p className="text-[13px] text-[var(--qs-muted)]">
        <Link href="/valid8">Valid8</Link>
        {" / "}
        <Link href="/valid8/agents">Agents</Link>
        {" / "}
        <span>{name}</span>
      </p>
      <header>
        <p className="font-mono text-[12px] tabular-nums text-[#7d8590]">#{agent.agent_id} {agent.uri_host ? `· ${agent.uri_host}` : ""}</p>
        <h1 className="text-[28px] font-bold text-white">{name} health score</h1>
        {agent.description && <p className="mt-1 max-w-3xl text-[13px] text-[#7d8590]">{agent.description}</p>}
      </header>
      <section className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <Cell label="Score" value={num(agent.score)} />
        <Cell label="Status" value={agent.status_label || "—"} />
        <Cell label="Latency" value={agent.latency_ms == null ? "—" : `${agent.latency_ms} ms`} />
        <Cell label="Uptime 7d" value={agent.uptime_7d == null ? "—" : `${num(agent.uptime_7d)}%`} />
      </section>
      <p className="text-[12px] text-[#7d8590]">Last checked {ago(agent.last_probed_at)}. This is not a live monitor. {agent.founding ? "Founding Validator." : ""}</p>
      {points && (
        <svg viewBox="0 0 280 48" className="h-12 w-full max-w-md" role="img" aria-label="Score history">
          <polyline fill="none" stroke="#4c8dff" strokeWidth="1.5" points={points} />
        </svg>
      )}
      <section className="rounded border border-[#1b222c] bg-[#0d1117] p-3 text-[13px]">
        <h2 className="font-medium">Registration</h2>
        <p className="mt-1 break-all text-[#7d8590]">{agent.agent_uri || "—"}</p>
        <p className="mt-1 break-all">Owner {ownerNode(agent.owner)}</p>
        <p className="mt-1">Protocols {agent.protocols || "—"} {agent.x402 ? "· x402 support declared" : ""}</p>
        <p className="mt-1">Status file {agent.reg_status}</p>
      </section>
      <section className="rounded border border-[#1b222c] bg-[#0d1117] p-3 text-[13px]">
        <h2 className="font-medium">Embed</h2>
        <img src={badge} alt={`${name} Valid8 health score badge`} width={140} height={20} loading="lazy" className="mt-2" />
        <pre className="mt-2 overflow-x-auto text-[12px] text-[#7d8590]">{`<a href="${pageUrl}"><img src="${badge}" alt="Valid8 score" /></a>`}</pre>
        <pre className="mt-2 overflow-x-auto text-[12px] text-[#7d8590]">{`[![Valid8](${badge})](${pageUrl})`}</pre>
        <p className="mt-2"><Link className="text-[#4c8dff]" href={`/badge/${id}/embed`}>Badge page</Link></p>
        {agent.onchain_tx && (
          <p className="mt-1"><a className="text-[#4c8dff]" href={`https://basescan.org/tx/${agent.onchain_tx}`}>On-chain record</a></p>
        )}
      </section>
      <RequestValidation
        agentId={id}
        tokenLive={tokenLaunched()}
        tokenAddress={tokenAddress()}
        sink={(process.env.BURN_SINK_ADDRESS || tokenAddress()).trim()}
        burnTokens={Number(process.env.BURN_PER_VALIDATION || 100)}
      />
      <p className="text-[12px] text-[#7d8590]">{DISCLAIMER}</p>
    </article>
  );
}

function ownerNode(owner: string) {
  if (!/^0x[0-9a-fA-F]{40}$/.test(owner) || /^0x0{40}$/i.test(owner)) return "—";
  const short = `${owner.slice(0, 6)}…${owner.slice(-4)}`;
  return (
    <a className="font-mono text-[#4c8dff]" href={`https://basescan.org/address/${owner}`}>
      {short}
    </a>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-[#1b222c] bg-[#0d1117] px-3 py-2">
      <p className="text-[11px] uppercase text-[#7d8590]">{label}</p>
      <p className="font-mono text-[16px] tabular-nums">{value}</p>
    </div>
  );
}
