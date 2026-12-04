import { SignJWT, jwtVerify } from "jose";
import { getAuthSecret } from "@/lib/env";

const PURPOSE = "password-reset";

function secret(): Uint8Array {
  return new TextEncoder().encode(getAuthSecret());
}

/** Signed for one hour. Tied to the current password hash so it dies after a reset. */
export async function createPasswordResetToken(
  userId: string,
  passwordHash: string
): Promise<string> {
  return new SignJWT({
    purpose: PURPOSE,
    fp: passwordHash.slice(-16),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret());
}

export async function readPasswordResetToken(
  token: string
): Promise<{ userId: string; fingerprint: string } | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    if (
      payload.purpose !== PURPOSE ||
      typeof payload.sub !== "string" ||
      typeof payload.fp !== "string"
    ) {
      return null;
    }
    return { userId: payload.sub, fingerprint: payload.fp };
  } catch {
    return null;
  }
}
