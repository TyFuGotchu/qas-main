const SECRET_KEYS = new Set([
  "privatekey",
  "writer_private_key",
  "authorization",
  "db_auth_token",
  "api_key",
  "apikey",
  "secret",
  "password",
]);

export function logEvent(event: string, fields: Record<string, unknown> = {}): void {
  const safe: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (SECRET_KEYS.has(key.toLowerCase())) continue;
    if (typeof value === "string" && /^(0x)?[0-9a-f]{64}$/i.test(value) && key.toLowerCase().includes("key")) {
      continue;
    }
    safe[key] = value;
  }
  console.log(JSON.stringify({ ts: new Date().toISOString(), event, ...safe }));
}
