"use client";

import { useState } from "react";

export function CopyContractButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="inline-flex h-9 shrink-0 items-center rounded-[6px] border border-white/[0.12] px-3 text-xs font-medium text-[#7FE7DC] transition-colors hover:border-[#7FE7DC]/40"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
