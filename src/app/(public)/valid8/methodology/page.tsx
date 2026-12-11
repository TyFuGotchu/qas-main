import type { Metadata } from "next";
import { CONTACT_EMAIL } from "@/config/site";
import { DISCLAIMER } from "@/config/brand";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Methodology | Valid8",
  description: "How Valid8 scores ERC-8004 agents. Rubric v1 is an automated technical health check, not an audit.",
  path: "/valid8/methodology",
});

export default function MethodologyPage() {
  return (
    <article className="max-w-3xl space-y-3 text-[14px] leading-6">
      <h1 className="text-[20px] font-semibold">Methodology</h1>
      <p>Rubric id <span className="font-mono">rubric-v1</span>. The score is 0 to 100. It measures reachability and protocol conformance at the time of the probe.</p>
      <p>{DISCLAIMER}</p>
      <h2 className="text-[16px] font-medium">Points</h2>
      <ul className="list-disc space-y-1 pl-5 text-[13px]">
        <li>15 registration file: resolves (5), valid JSON (3), required EIP fields (4), name and description that are not placeholders (3).</li>
        <li>5 for at least one usable http(s) service endpoint.</li>
        <li>25 liveness: 2xx within 8 seconds with TLS (25), reachable but gated (12), or down (0).</li>
        <li>25 protocol: the best service only. MCP initialize plus tools/list (25), A2A card (25), OpenAPI or .well-known doc (18), generic web 2xx (8), none (0).</li>
        <li>10 domain verification.</li>
        <li>10 latency: median at or under 800 ms (10), 2500 ms (6), 8000 ms (2), else 0.</li>
        <li>10 consistency from 7-day liveness. Fewer than 3 probes awards a neutral 5 and is marked insufficient history.</li>
      </ul>
      <p>If the registration file does not resolve, the total is capped at 15. If no endpoint is live, the total is capped at 40. Junk registrations score 0 and stay off the public leaderboard.</p>
      <h2 className="text-[16px] font-medium">Probe</h2>
      <p>User-Agent: <span className="font-mono text-[12px]">Valid8-Validator/1.0 (+https://quicksilveralgo.com/valid8/methodology)</span></p>
      <p>The checker fetches https, public IPFS gateways, and data URIs. Bodies are capped at 256 KB. Private, loopback, and link-local addresses are rejected, including after redirects. No cookies and no credentials are sent.</p>
      <p>MCP uses JSON-RPC initialize with protocol version 2025-06-18, then 2025-03-26, then tools/list. A2A looks for an agent card with a name, a url, and skills or capabilities.</p>
      <h2 className="text-[16px] font-medium">Opt out</h2>
      <p>
        Publish <span className="font-mono text-[12px]">https://your-host/.well-known/valid8-optout.txt</span> containing the word disallow. Valid8 will stop probing that host.
        {CONTACT_EMAIL ? <> Questions: <a className="text-[#4c8dff]" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</> : " A contact email is not published yet."}
      </p>
      <h2 className="text-[16px] font-medium">On-chain</h2>
      <p>Scores are written to the Quicksilver validation registry when that contract address is configured and the writer wallet is funded. Until then the site shows on-chain publishing as pending contract deployment. The response URI is the evidence JSON for the response hash.</p>
      <p>In the default tick schedule, non-bulk agents are rechecked about every 6 hours and the top of the leaderboard about every 2 hours. The timestamp on each row is the real last check.</p>
    </article>
  );
}
