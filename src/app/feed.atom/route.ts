import { SCORED_PREDICATE, visibilityCte } from "@valid8/core";
import { database } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await database();
  const rows = await db.execute(
    `${visibilityCte()}
     SELECT agent_id, name, score, status_label, last_probed_at FROM canon
     WHERE ${SCORED_PREDICATE} AND profane = 0
     ORDER BY last_probed_at DESC NULLS LAST LIMIT 40`
  );
  const entries = rows.rows.map((row) => {
    const id = String(row.agent_id);
    const when = new Date(Number(row.last_probed_at) * 1000).toISOString();
    return `<entry><title>${escapeXml(String(row.name || `Agent ${id}`))} ${row.score ?? "—"} ${escapeXml(String(row.status_label || ""))}</title><link href="https://quicksilveralgo.com/valid8/agents/${id}"/><updated>${when}</updated><id>tag:quicksilveralgo.com,2026:agent:${id}:${when}</id></entry>`;
  });
  const xml = `<?xml version="1.0" encoding="utf-8"?><feed xmlns="http://www.w3.org/2005/Atom"><title>Valid8 status</title><link href="https://quicksilveralgo.com/feed.atom" rel="self"/><updated>${new Date().toISOString()}</updated><id>tag:quicksilveralgo.com,2026:feed</id>${entries.join("")}</feed>`;
  return new Response(xml, { headers: { "content-type": "application/atom+xml; charset=utf-8" } });
}

function escapeXml(value: string): string {
  return value.replace(/[&<>]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[char] ?? char));
}
