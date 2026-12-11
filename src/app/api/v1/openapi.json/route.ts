import { NextResponse } from "next/server";
import { DISCLAIMER } from "@/config/brand";

export function GET() {
  return NextResponse.json({
    openapi: "3.1.0",
    info: {
      title: "Valid8",
      version: "1.0.0",
      description: DISCLAIMER,
    },
    paths: {
      "/api/v1/agents": { get: { summary: "List scored agents" } },
      "/api/v1/agents/{id}": { get: { summary: "One agent" } },
      "/api/v1/agents/{id}/history": { get: { summary: "Score history" } },
      "/api/v1/leaderboard": { get: { summary: "Leaderboard" } },
      "/api/v1/stats": { get: { summary: "Live counts" } },
      "/api/v1/health": { get: { summary: "Process health" } },
      "/api/v1/validations": { post: { summary: "Fresh validation" } },
      "/api/v1/me": { get: { summary: "Signed-in tier" } },
    },
  });
}
