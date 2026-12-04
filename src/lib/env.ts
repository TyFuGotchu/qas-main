export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

const MIN_AUTH_SECRET_LENGTH = 32;

export function getAuthSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.JWT_SECRET;

  if (!secret) {
    if (isProduction()) {
      throw new Error(
        "NEXTAUTH_SECRET (or JWT_SECRET) environment variable is required in production"
      );
    }
    return "quicksilver-dev-secret-change-in-production";
  }

  if (isProduction() && secret.length < MIN_AUTH_SECRET_LENGTH) {
    throw new Error(
      `NEXTAUTH_SECRET must be at least ${MIN_AUTH_SECRET_LENGTH} characters in production`
    );
  }

  return secret;
}

/** Retired broker affiliate. Empty unless an env override is set. Not shown on the public site. */
export function getHeroFxPartnerLink(): string {
  return process.env.HEROFX_PARTNER_LINK?.trim() ?? "";
}

export interface EnvValidationResult {
  valid: boolean;
  missing: string[];
  message: string | null;
}

export function validateCoreProductionEnv(): EnvValidationResult {
  if (!isProduction()) {
    return { valid: true, missing: [], message: null };
  }

  const required: Record<string, string | undefined> = {
    DATABASE_URL: process.env.DATABASE_URL,
    NEXTAUTH_SECRET:
      process.env.NEXTAUTH_SECRET ?? process.env.JWT_SECRET,
    WHOP_API_KEY: process.env.WHOP_API_KEY,
    WHOP_WEBHOOK_SECRET: process.env.WHOP_WEBHOOK_SECRET,
  };

  const missing = Object.entries(required)
    .filter(([, value]) => !value || value.trim() === "")
    .map(([key]) => key);

  if (missing.length > 0) {
    return {
      valid: false,
      missing,
      message: `Missing required production environment variables: ${missing.join(", ")}`,
    };
  }

  const authSecret =
    process.env.NEXTAUTH_SECRET ?? process.env.JWT_SECRET ?? "";
  if (authSecret.length < MIN_AUTH_SECRET_LENGTH) {
    return {
      valid: false,
      missing: ["NEXTAUTH_SECRET"],
      message: `NEXTAUTH_SECRET must be at least ${MIN_AUTH_SECRET_LENGTH} characters in production`,
    };
  }

  return { valid: true, missing: [], message: null };
}
