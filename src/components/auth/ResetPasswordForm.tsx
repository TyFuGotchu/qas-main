"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Button from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import {
  PASSWORD_REQUIREMENTS_HINT,
  validatePassword,
} from "@/lib/security/password";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const passwordCheck = validatePassword(password);
    if (!passwordCheck.valid) {
      setError(passwordCheck.error ?? "Password does not meet requirements.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError((data.error as string) || "Could not reset the password.");
        return;
      }
      setDone(true);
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
          Choose a new password
        </h1>
        <p className="mt-1 font-mono text-xs text-slate-500">
          {PASSWORD_REQUIREMENTS_HINT}
        </p>
      </CardHeader>
      <CardContent>
        {done ? (
          <p className="text-center font-mono text-sm text-slate-300">
            Password updated.{" "}
            <Link href="/login" className="text-cyan-400 hover:underline">
              Log in
            </Link>
          </p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            {!token ? (
              <p className="font-mono text-xs text-red-400">
                This reset link is missing a token. Request a new one from the
                forgot-password page.
              </p>
            ) : null}
            <Input
              label="New password"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {error ? (
              <p className="rounded border border-red-500/30 bg-red-500/10 px-3 py-2 font-mono text-xs text-red-400">
                {error}
              </p>
            ) : null}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={loading || !token}
            >
              {loading ? "Saving..." : "Update password"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
