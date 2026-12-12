import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { type AccountTier, type SubscriptionTier } from "@/types";
import { getAuthSecret, validateCoreProductionEnv } from "@/lib/env";
import { publicOrigin } from "@/lib/http/public-origin";
import { PUBLIC_CONTENT_PREFIXES } from "@/lib/seo/public-paths";

const PUBLIC_ROUTES = ["/", ...PUBLIC_CONTENT_PREFIXES];

const RETIRED_PUBLIC_PREFIXES = [
  "/desk",
  "/tournaments",
  "/arsenal",
  "/firms",
  "/copy",
  "/launch",
  "/e8",
  "/e8-execution-center",
  "/guides",
  "/lessons",
  "/learn",
  "/solutions",
  "/offers",
  "/tools",
  "/prop-firm",
  "/challenge-kit",
  "/guarantee",
];

const RETIRED_DASHBOARD_PREFIXES = [
  "/dashboard/e8",
  "/dashboard/firms",
  "/dashboard/arsenal",
  "/dashboard/tournaments",
  "/dashboard/copy",
  "/dashboard/desk",
  "/dashboard/academy",
  "/dashboard/playbook",
  "/dashboard/prop-command",
  "/dashboard/tools",
  "/dashboard/trade-together",
  "/dashboard/live-growth",
  "/dashboard/journal",
  "/dashboard/invite",
];

const RETIRED_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="robots" content="noindex, nofollow" />
<title>Page removed | Quicksilver</title>
</head>
<body>
<p>This page was removed.</p>
<p><a href="/">Quicksilver</a> builds onchain tools on Base.</p>
</body>
</html>`;
const AUTH_ROUTES = ["/login", "/register"];
const ONBOARDING_ROUTES_PREFIX = "/onboarding";

interface SessionPayload {
  subscriptionTier: SubscriptionTier;
  accountTier: AccountTier;
  isAdmin: boolean;
  onboardingComplete: boolean;
  profileComplete: boolean;
}

function getJwtSecret(): Uint8Array {
  return new TextEncoder().encode(getAuthSecret());
}

function productionConfigErrorResponse(
  request: NextRequest,
  message: string
): NextResponse {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Server misconfiguration", message },
      { status: 503 }
    );
  }

  return new NextResponse(
    `Service Unavailable: ${message}`,
    { status: 503, headers: { "Content-Type": "text/plain" } }
  );
}

async function getSessionFromRequest(
  request: NextRequest
): Promise<SessionPayload | null> {
  const token = request.cookies.get("qs_session")?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return {
      subscriptionTier:
        (payload.subscriptionTier as SubscriptionTier) ?? "FREE",
      accountTier: payload.accountTier as AccountTier,
      isAdmin: Boolean(payload.isAdmin),
      onboardingComplete: Boolean(payload.onboardingComplete),
      profileComplete: Boolean(payload.profileComplete),
    };
  } catch {
    return null;
  }
}

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => {
    if (route === "/") return pathname === "/";
    return pathname === route || pathname.startsWith(`${route}/`);
  });
}

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isRetiredPublicPath(pathname: string): boolean {
  return RETIRED_PUBLIC_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix));
}

function isRetiredDashboardPath(pathname: string): boolean {
  return RETIRED_DASHBOARD_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix));
}

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some((route) => pathname === route);
}

function isOnboardingRoute(pathname: string): boolean {
  return (
    pathname === ONBOARDING_ROUTES_PREFIX ||
    pathname.startsWith(`${ONBOARDING_ROUTES_PREFIX}/`)
  );
}

function isAdminRoute(pathname: string): boolean {
  return pathname.startsWith("/admin");
}

function isDashboardRoute(pathname: string): boolean {
  return pathname.startsWith("/dashboard");
}

function canonicalHostRedirect(request: NextRequest): NextResponse | null {
  const forwarded = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || "";
  const host = (forwarded || request.headers.get("host") || "").split(",")[0].trim().replace(/:\d+$/, "").toLowerCase();
  const proto = (request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https").toLowerCase();
  const apex = host === "quicksilveralgo.com" || host === "www.quicksilveralgo.com";
  if (!apex) return null;
  if (host === "quicksilveralgo.com" && proto === "https") return null;
  const dest = new URL(request.nextUrl.pathname + request.nextUrl.search, "https://quicksilveralgo.com");
  return NextResponse.redirect(dest, 301);
}

export async function middleware(request: NextRequest) {
  const canonical = canonicalHostRedirect(request);
  if (canonical) return canonical;

  const { pathname } = request.nextUrl;

  if (pathname.length > 1 && pathname.endsWith("/") && !pathname.startsWith("/api")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/\/+$/, "");
    return NextResponse.redirect(url, 308);
  }

  const envCheck = validateCoreProductionEnv();
  if (!envCheck.valid && envCheck.message) {
    console.error("[middleware] Production env validation failed:", envCheck.message);
    return productionConfigErrorResponse(request, envCheck.message);
  }

  const session = await getSessionFromRequest(request);

  const retiredToHome = [
    "/pricing",
    "/mentorship",
    "/custom-bots",
    "/bot",
    "/tradelocker-trading-bot",
    "/quant-protocol",
    "/prop-firm-trading",
    "/prop-firms",
    "/strategies",
    "/markets",
    "/dashboard",
    "/onboarding",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/refund",
    "/affiliates",
  ];
  if (retiredToHome.some((prefix) => matchesPrefix(pathname, prefix))) {
    return NextResponse.redirect(new URL("/", request.url), 301);
  }
  const hubChild: Array<[string, string]> = [
    ["/academy/", "/academy"],
    ["/briefs/", "/briefs"],
    ["/glossary/", "/glossary"],
    ["/faq/", "/faq"],
    ["/about/", "/about"],
  ];
  const hub = hubChild.find(([prefix]) => pathname.startsWith(prefix));
  if (hub) {
    return NextResponse.redirect(new URL(hub[1], publicOrigin(request)), 301);
  }

  if (process.env.FEATURE_DROPX !== "true" && (pathname === "/dropx" || pathname.startsWith("/dropx/"))) {
    return NextResponse.redirect(new URL("/", request.url), 302);
  }

  if (process.env.FEATURE_AFFILIATES !== "true" && (pathname === "/affiliates" || pathname.startsWith("/affiliates/"))) {
    return NextResponse.redirect(new URL("/", request.url), 302);
  }

  if (
    pathname.startsWith("/api/v1") ||
    pathname === "/api/health" ||
    pathname === "/mcp" ||
    pathname.startsWith("/evidence") ||
    pathname.startsWith("/.well-known") ||
    pathname === "/feed.atom" ||
    pathname.startsWith("/feed/") ||
    pathname.startsWith("/badge")
  ) {
    return NextResponse.next();
  }

  const agentPage = pathname.match(/^\/valid8\/agents\/(\d+)$/);
  if (agentPage) {
    try {
      const port = process.env.PORT || "3000";
      const lookup = new URL(`http://127.0.0.1:${port}/api/v1/agent-target`);
      lookup.searchParams.set("id", agentPage[1]);
      const response = await fetch(lookup, { cache: "no-store", signal: AbortSignal.timeout(4000) });
      if (response.ok) {
        const body = (await response.json()) as { to?: number | null };
        if (body.to != null && String(body.to) !== agentPage[1]) {
          return NextResponse.redirect(new URL(`/valid8/agents/${body.to}`, publicOrigin(request)), 301);
        }
      }
    } catch {
      // The agent page falls back to a permanent redirect.
    }
  }

  if (isRetiredPublicPath(pathname)) {
    return new NextResponse(RETIRED_HTML, {
      status: 410,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    });
  }

  if (isRetiredDashboardPath(pathname)) {
    return NextResponse.redirect(new URL("/", request.url), 301);
  }

  if (
    pathname === "/dashboard/discord" ||
    pathname.startsWith("/dashboard/discord/")
  ) {
    return NextResponse.redirect(new URL("/dashboard/support", request.url));
  }

  if (
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/custom-bot") ||
    pathname.startsWith("/api/webhooks/whop") ||
    pathname.startsWith("/api/webhooks/resend") ||
    pathname.startsWith("/api/webhooks/tradingview") ||
    pathname.startsWith("/api/arsenal/request") ||
    pathname.startsWith("/api/engagement/capture") ||
    pathname.startsWith("/api/tripwire") ||
    pathname.startsWith("/api/dropx")
  ) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/engagement/drip")) {
    return NextResponse.next();
  }

  if (pathname === "/api/onboarding/playbook-drip/run") {
    return NextResponse.next();
  }

  // Old public social-kit URL → admin-only location
  if (pathname === "/social-kit" || pathname.startsWith("/social-kit/")) {
    return NextResponse.redirect(new URL("/admin/social-kit", request.url));
  }

  // Money-back guarantee product removed
  if (pathname === "/guarantee" || pathname.startsWith("/guarantee/")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // $29 challenge kit removed from the public site
  if (pathname === "/challenge-kit" || pathname.startsWith("/challenge-kit/")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (isAdminRoute(pathname)) {
    if (!session || !session.isAdmin) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (isPublicRoute(pathname) && !isDashboardRoute(pathname) && !isOnboardingRoute(pathname)) {
    if (session && isAuthRoute(pathname)) {
      const dest = !session.onboardingComplete
        ? "/onboarding/pricing"
        : !session.profileComplete
          ? "/onboarding/profile"
          : "/dashboard";
      return NextResponse.redirect(new URL(dest, request.url));
    }
    return NextResponse.next();
  }

  if (isOnboardingRoute(pathname)) {
    if (!session) {
      return NextResponse.redirect(new URL("/register", request.url));
    }

    const onProfileStep = pathname === "/onboarding/profile";
    const onPricingStep =
      pathname === "/onboarding/pricing" || pathname === "/onboarding";

    if (session.onboardingComplete && session.profileComplete) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    if (onProfileStep) {
      if (!session.onboardingComplete) {
        return NextResponse.redirect(new URL("/onboarding/pricing", request.url));
      }
      return NextResponse.next();
    }

    if (onPricingStep && session.onboardingComplete && !session.profileComplete) {
      return NextResponse.redirect(new URL("/onboarding/profile", request.url));
    }

    if (onPricingStep && session.onboardingComplete) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.next();
  }

  if (pathname.startsWith("/api/onboarding")) {
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/admin")) {
    if (!session || !session.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.next();
  }

  if (isDashboardRoute(pathname) || pathname.startsWith("/api/")) {
    if (!session) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/", request.url));
    }

    // Onboarding gate is enforced in dashboard layout via DB-backed session.
    // JWT cookie can lag after register/onboarding; blocking here caused redirect loops.
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};