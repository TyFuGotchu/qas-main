import Link from "next/link";
import { DISCLAIMER } from "@/config/brand";
import { AgentLookup } from "@/components/valid8/AgentLookup";

export function FirstRun() {
  return (
    <section className="rounded border border-[#1b222c] bg-[#0d1117] p-3 text-[13px]">
      <h2 className="text-[14px] font-medium">First validation run scheduled</h2>
      <p className="mt-1 max-w-2xl text-[#7d8590]">
        Valid8 reads the ERC-8004 Identity Registry on Base and publishes each agent&apos;s technical health score with public evidence.
      </p>
      <ol className="mt-3 grid gap-2 md:grid-cols-3">
        <li className="rounded border border-[#1b222c] bg-[#11161d] p-2">
          <span className="font-mono text-[#7d8590]">01</span> Read the agent registration from the ERC-8004 Identity Registry on Base.
        </li>
        <li className="rounded border border-[#1b222c] bg-[#11161d] p-2">
          <span className="font-mono text-[#7d8590]">02</span> Probe the declared endpoints for liveness and protocol conformance.
        </li>
        <li className="rounded border border-[#1b222c] bg-[#11161d] p-2">
          <span className="font-mono text-[#7d8590]">03</span> Publish the score, the evidence hash, and an embeddable badge.
        </li>
      </ol>
      <div className="mt-3">
        <p className="mb-1 text-[#7d8590]">Look up an agent by ID</p>
        <AgentLookup />
      </div>
      <p className="mt-3">
        <Link href="/valid8/agents" className="inline-flex rounded bg-[#4c8dff] px-3 py-1.5 text-[13px] text-[#07090c]">
          Add the trust badge to your agent
        </Link>
      </p>
      <p className="mt-2 text-[12px] text-[#7d8590]">{DISCLAIMER}</p>
    </section>
  );
}
