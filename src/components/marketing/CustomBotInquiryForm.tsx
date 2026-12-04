"use client";

import { useState } from "react";
import { PRICES } from "@/lib/whop";
import { SUPPORT_EMAIL } from "@/lib/support";

export function CustomBotInquiryForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/custom-bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, details }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus("error");
        setMessage(
          (data.error as string) ||
            `Could not send the inquiry. Email ${SUPPORT_EMAIL} instead.`
        );
        return;
      }
      setStatus("sent");
      setMessage("Inquiry sent. We will reply by email.");
      setName("");
      setEmail("");
      setDetails("");
    } catch {
      setStatus("error");
      setMessage(`Network error. Email ${SUPPORT_EMAIL} instead.`);
    }
  }

  return (
    <form id="custom-bot" onSubmit={onSubmit} className="mt-4 space-y-3">
      <p className="text-base leading-relaxed text-[#C9C2D6]">
        {PRICES.customBot.display}. This is an inquiry, not a checkout.
      </p>
      <label className="block text-sm text-[#9AA3B2]">
        Name
        <input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 w-full rounded-[6px] border border-white/[0.12] bg-[#07080C] px-3 py-2 text-[#F3F5F7]"
        />
      </label>
      <label className="block text-sm text-[#9AA3B2]">
        Email
        <input
          required
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 w-full rounded-[6px] border border-white/[0.12] bg-[#07080C] px-3 py-2 text-[#F3F5F7]"
        />
      </label>
      <label className="block text-sm text-[#9AA3B2]">
        What should the bot do?
        <textarea
          required
          minLength={20}
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          className="mt-1 min-h-28 w-full rounded-[6px] border border-white/[0.12] bg-[#07080C] px-3 py-2 text-[#F3F5F7]"
        />
      </label>
      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex h-11 items-center justify-center rounded-[6px] border border-white/[0.12] bg-[#141A24] px-5 text-sm font-medium text-[#F3F5F7] hover:border-[#7FE7DC]/40 hover:text-[#7FE7DC] disabled:opacity-60"
      >
        {status === "sending" ? "Sending..." : "Send custom bot inquiry"}
      </button>
      {message ? (
        <p className="text-sm text-[#C9C2D6]" role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}
