import type { Metadata } from "next";
import Link from "next/link";
import { DISCLAIMER } from "@/config/brand";
import { pageMetadata } from "@/lib/seo/metadata";

type Params = { agentId: string };

export function generateMetadata({ params }: { params: Params }): Metadata {
  return pageMetadata({
    title: `Valid8 badge ${params.agentId}`,
    description: "Embed the Valid8 technical health badge.",
    path: `/badge/${params.agentId}/embed`,
  });
}

export default function BadgeEmbedPage({ params }: { params: Params }) {
  const id = params.agentId;
  const img = `/badge/${id}.svg`;
  const page = `/valid8/agents/${id}`;
  return (
    <article className="space-y-3">
      <h1 className="text-[20px] font-semibold">Valid8 badge {id}</h1>
      <img src={img} alt={`Valid8 health score badge for agent ${id}`} width={140} height={20} />
      <pre className="overflow-x-auto text-[12px] text-[#7d8590]">{`<a href="${page}"><img src="${img}" alt="Valid8" /></a>`}</pre>
      <pre className="overflow-x-auto text-[12px] text-[#7d8590]">{`[![Valid8](${img})](${page})`}</pre>
      <p><a className="text-[#4c8dff]" href={`/badge/${id}.json`}>JSON</a></p>
      <p><Link className="text-[#4c8dff]" href={page}>Agent profile</Link></p>
      <p className="text-[12px] text-[#7d8590]">{DISCLAIMER}</p>
    </article>
  );
}
