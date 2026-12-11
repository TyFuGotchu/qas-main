import { getAgent } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const agent = await getAgent(Number(params.id));
  const title = agent?.name || `Agent ${params.id}`;
  const when = agent?.last_probed_at ? new Date(agent.last_probed_at * 1000).toISOString() : new Date().toISOString();
  const xml = `<?xml version="1.0" encoding="utf-8"?><feed xmlns="http://www.w3.org/2005/Atom"><title>${escapeXml(title)}</title><updated>${when}</updated><id>tag:quicksilveralgo.com,2026:agent:${params.id}</id><entry><title>${escapeXml(title)} ${agent?.score ?? "—"} ${escapeXml(agent?.status_label || "")}</title><updated>${when}</updated><link href="https://quicksilveralgo.com/valid8/agents/${params.id}"/></entry></feed>`;
  return new Response(xml, { headers: { "content-type": "application/atom+xml; charset=utf-8" } });
}

function escapeXml(value: string): string {
  return value.replace(/[&<>]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[char] ?? char));
}
