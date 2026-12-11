import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { tokenLaunched } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";
import { database } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

type Params = { wallet: string };

export function generateMetadata({ params }: { params: Params }): Metadata {
  return pageMetadata({
    title: "Holder | Valid8",
    description: "Public holder rank and tier for a wallet. Rank is status only.",
    path: `/valid8/holder/${params.wallet}`,
  });
}

export default async function HolderPage({ params }: { params: Params }) {
  if (!/^0x[0-9a-fA-F]{40}$/.test(params.wallet)) notFound();
  const db = await database();
  const result = await db.execute({
    sql: "SELECT first_rank, first_receive_ts, last_balance FROM holders WHERE wallet = ?",
    args: [params.wallet.toLowerCase()],
  });
  const row = result.rows[0];
  const burned = await db.execute({
    sql: "SELECT SUM(CAST(amount AS INTEGER)) AS n FROM burns WHERE wallet = ?",
    args: [params.wallet.toLowerCase()],
  });
  return (
    <article>
      <h1 className="break-all font-mono text-[16px]">{params.wallet}</h1>
      {!tokenLaunched() && <p className="mt-2 text-[13px] text-[#7d8590]">Token not launched yet. Rank and tier appear after the token exists.</p>}
      <dl className="mt-3 space-y-1 text-[13px]">
        <div>Rank {row?.first_rank == null ? "—" : String(row.first_rank)}</div>
        <div>Since {row?.first_receive_ts == null ? "—" : new Date(Number(row.first_receive_ts) * 1000).toISOString()}</div>
        <div>Last balance {row?.last_balance == null ? "—" : String(row.last_balance)}</div>
        <div>Burned {burned.rows[0]?.n == null ? "—" : String(burned.rows[0].n)}</div>
      </dl>
    </article>
  );
}
