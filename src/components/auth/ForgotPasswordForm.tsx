"use client";

import { useState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import Input from "@/components/ui/Input";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError((data.error as string) || "Could not send the reset email.");
        return;
      }
      setMessage(
        (data.message as string) ||
          "If an account exists for that email, we sent a reset link."
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card glow className="mx-auto w-full max-w-md">
      <CardHeader className="text-center">
        <h1 className="font-mono text-xl font-bold text-slate-200">
          Forgot password
        </h1>
        <p className="mt-1 font-mono text-xs text-slate-500">
          We email a reset link if the account exists.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="trader@institution.com"
          />
          {error ? (
            <p className="rounded border border-red-500/30 bg-red-500/10 px-3 py-2 font-mono text-xs text-red-400">
              {error}
            </p>
          ) : null}
          {message ? (
            <p className="rounded border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 font-mono text-xs text-cyan-200">
              {message}
            </p>
          ) : null}
          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
            {loading ? "Sending..." : "Send reset link"}
          </Button>
        </form>
        <p className="mt-6 text-center font-mono text-xs text-slate-600">
          <Link href="/login" className="text-cyan-400 hover:underline">
            Back to login
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
