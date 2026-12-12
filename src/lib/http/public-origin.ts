function firstHeader(request: { headers: { get(name: string): string | null } }, name: string): string {
  return request.headers.get(name)?.split(",")[0]?.trim() || "";
}

function isLocalHost(host: string): boolean {
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);
}

/** Public origin for redirects. Railway's internal host is localhost and must not leak. */
export function publicOrigin(request: { headers: { get(name: string): string | null }; url: string }): string {
  const forwarded = firstHeader(request, "x-forwarded-host");
  const host = firstHeader(request, "host");
  const candidate = forwarded || host;
  if (candidate && !isLocalHost(candidate)) {
    const proto = firstHeader(request, "x-forwarded-proto") || "https";
    return `${proto}://${candidate}`;
  }
  if (process.env.NODE_ENV !== "production") {
    try {
      return new URL(request.url).origin;
    } catch {
      return "http://localhost:3000";
    }
  }
  return "https://quicksilveralgo.com";
}
