"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AgentLookup() {
  const router = useRouter();
  const [value, setValue] = useState("");
  return (
    <form
      className="flex flex-wrap gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const id = value.trim();
        if (!/^\d+$/.test(id)) return;
        router.push(`/valid8/agents/${id}`);
      }}
    >
      <label className="sr-only" htmlFor="agent-lookup">
        Look up an agent by ID
      </label>
      <input
        id="agent-lookup"
        inputMode="numeric"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-label="Agent ID"
        className="w-36 rounded border border-[#1b222c] bg-[#11161d] px-2 py-1 font-mono text-[13px] tabular-nums"
      />
      <button type="submit" className="rounded bg-[#4c8dff] px-2 py-1 text-[13px] text-[#07090c]">
        Look up
      </button>
    </form>
  );
}
