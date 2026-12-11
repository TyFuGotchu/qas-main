import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = "image/png";

export type OgImageVariant = "default" | "quant-protocol" | "launch" | "stack";

const COPY: Record<
  OgImageVariant,
  { eyebrow: string; title: string; subtitle: string; pills: string[] }
> = {
  default: {
    eyebrow: "QUICKSILVER ALGO",
    title: "Quicksilver Algo Systems",
    subtitle: "Onchain AI tools and trading algos on Base",
    pills: ["Valid8", "Tripwire", "Base"],
  },
  "quant-protocol": {
    eyebrow: "QUICKSILVER QUANT PROTOCOL",
    title: "Automated trading bot for TradeLocker",
    subtitle: "One bot now. More bots included as they are released.",
    pills: ["TradeLocker algo", "$199/month", "quicksilveralgo.com"],
  },
  launch: {
    eyebrow: "QUICKSILVER QUANT PROTOCOL",
    title: "TradeLocker automated trading",
    subtitle: "The Quicksilver Quant Protocol bot. $199 per month.",
    pills: ["TradeLocker bot", "$199/month", "quicksilveralgo.com"],
  },
  stack: {
    eyebrow: "ONE SUBSCRIPTION",
    title: "Quicksilver Quant Protocol",
    subtitle: "Automated trading bot for TradeLocker. $199 per month.",
    pills: ["TradeLocker bot", "More bots coming", "$199/month"],
  },
};

/**
 * Shared 1200×630 Open Graph / Twitter card image (Satori via next/og).
 */
export type OgTitleCard = {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  score?: string;
  symbol?: string;
  kind?: "default" | "valid8" | "agent" | "token";
};

export function createOgImageResponse(
  variant: OgImageVariant | OgTitleCard = "default"
) {
  const copy =
    typeof variant === "string"
      ? (COPY[variant] ?? COPY.default)
      : {
          eyebrow: variant.eyebrow ?? "QUICKSILVER ALGO",
          title: variant.title,
          subtitle:
            variant.subtitle ??
            (variant.kind === "valid8"
              ? "AI agent health scores on Base"
              : variant.kind === "agent"
                ? "ERC-8004 health score on Base"
                : variant.kind === "token"
                  ? `${variant.symbol ? `$${variant.symbol} · ` : ""}Token on Base`
                  : "Onchain AI tools and trading algos on Base"),
          pills:
            variant.kind === "valid8"
              ? ["ERC-8004", "Base", "Health scores"]
              : variant.kind === "agent"
                ? [variant.score ? `Score ${variant.score}` : "Valid8", "ERC-8004", "Base"]
                : variant.kind === "token"
                  ? [variant.symbol ? `$${variant.symbol}` : "Token", "Base", "Quicksilver"]
                  : ["Valid8", "Tripwire", "quicksilveralgo.com"],
        };
  const titleSize = copy.title.length > 42 ? 40 : 56;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(160deg, #0B0B14 0%, #14141F 55%, #0B0B14 100%)",
          padding: "56px 64px",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* cyan glow */}
        <div
          style={{
            position: "absolute",
            top: -80,
            right: -40,
            width: 420,
            height: 420,
            borderRadius: 999,
            background:
              "radial-gradient(circle, rgba(139,92,246,0.45) 0%, rgba(139,92,246,0) 70%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -120,
            left: -60,
            width: 480,
            height: 480,
            borderRadius: 999,
            background:
              "radial-gradient(circle, rgba(34,197,94,0.18) 0%, rgba(34,197,94,0) 70%)",
            display: "flex",
          }}
        />
        {/* grid line */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 64,
            right: 64,
            height: 1,
            background:
              "linear-gradient(90deg, transparent, rgba(139,92,246,0.7), transparent)",
            display: "flex",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                border: "1px solid rgba(139,92,246,0.8)",
                background:
                  "linear-gradient(145deg, rgba(139,92,246,0.45), rgba(11,11,20,0.95))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#22C55E",
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: 1,
              }}
            >
              QS
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <div
                style={{
                  display: "flex",
                  color: "#e2e8f0",
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: 2,
                }}
              >
                <span>QUICKSILVER</span>
                <span style={{ color: "#A78BFA" }}>.ALGO</span>
              </div>
              <div
                style={{
                  color: "#64748b",
                  fontSize: 16,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                }}
              >
                {copy.eyebrow}
              </div>
            </div>
          </div>

          <div
            style={{
              color: "#f8fafc",
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -1.5,
              maxWidth: 980,
              marginTop: 12,
            }}
          >
            {copy.title}
          </div>
          <div
            style={{
              color: "#94a3b8",
              fontSize: 28,
              lineHeight: 1.35,
              maxWidth: 920,
            }}
          >
            {copy.subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            position: "relative",
          }}
        >
          {copy.pills.map((pill) => (
            <div
              key={pill}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 18px",
                borderRadius: 999,
                border: "1px solid rgba(139,92,246,0.45)",
                background: pill.startsWith("Score") ? "rgba(34,197,94,0.16)" : "rgba(20,20,31,0.9)",
                color: pill.startsWith("Score") ? "#22C55E" : "#f4f4f5",
                fontSize: 20,
                fontWeight: 600,
              }}
            >
              {pill}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
    }
  );
}
