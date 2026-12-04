import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(
    {
      error:
        "Promotional credit is no longer applied to a card processor. Your balance stays on your account. PayPal cash-out is unchanged.",
    },
    { status: 410 }
  );
}
