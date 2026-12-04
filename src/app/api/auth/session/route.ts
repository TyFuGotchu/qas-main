import { NextResponse } from "next/server";
import { createSessionToken, jsonWithSession } from "@/lib/auth";
import { getFreshSession } from "@/lib/access-control";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getFreshSession();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  const token = await createSessionToken(user);
  return jsonWithSession({ user }, token);
}