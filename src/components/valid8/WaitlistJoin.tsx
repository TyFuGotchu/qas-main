"use client";

import { useEffect, useState } from "react";
import { WalletPanel } from "@/components/valid8/WalletPanel";

export function WaitlistJoin() {
  const [note, setNote] = useState("Connect a wallet and sign. The entry stores the address and the time only.");
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    void fetch("/api/v1/waitlist")
      .then((response) => response.json())
      .then((body: { count?: number | null }) => {
        setCount(body.count ?? null);
      })
      .catch(() => {
        setCount(null);
      });
  }, []);

  async function join() {
    const response = await fetch("/api/v1/waitlist", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    const body = (await response.json()) as { ok?: boolean; count?: number | null; error?: { message: string } };
    if (!response.ok) {
      setNote(body.error?.message || "Could not save the entry");
      return;
    }
    setCount(body.count ?? null);
    setNote("Saved. One entry per wallet.");
  }

  return (
    <div className="space-y-3">
      <WalletPanel onSignedIn={join} />
      <p className="text-[13px] text-[#7d8590]">{note}</p>
      {count != null && <p className="font-mono text-[13px] tabular-nums">{count.toLocaleString("en-US")} wallets</p>}
    </div>
  );
}
