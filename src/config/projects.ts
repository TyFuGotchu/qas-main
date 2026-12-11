import { TRIPWIRE_CONTRACT } from "@/lib/tripwire";
import { TOKEN_ADDRESS } from "@/config/site";

export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectConfig {
  slug: string;
  name: string;
  ticker: string;
  chain: "Base";
  tokenAddress: string | null;
  status: "live" | "coming-soon";
  href: string;
  description: string;
  tools: string[];
  links: ProjectLink[];
}

/**
 * One object per project. The homepage table renders this array and nothing else.
 */
export function getProjects(): ProjectConfig[] {
  const valid8Live = TOKEN_ADDRESS.length > 0;
  return [
    {
      slug: "tripwire",
      name: "Tripwire",
      ticker: "TRIPWIRE",
      chain: "Base",
      tokenAddress: TRIPWIRE_CONTRACT,
      status: "live",
      href: "/tripwire",
      description: "Base token safety scanner.",
      tools: ["Tripwire scanner"],
      links: [
        { label: "X", href: "https://x.com/tripwirescanner" },
        { label: "Basescan", href: `https://basescan.org/token/${TRIPWIRE_CONTRACT}` },
      ],
    },
    {
      slug: "valid8",
      name: "Valid8",
      ticker: "VLD8",
      chain: "Base",
      tokenAddress: valid8Live ? TOKEN_ADDRESS : null,
      status: valid8Live ? "live" : "coming-soon",
      href: "/valid8",
      description: "Public validator for ERC-8004 agents on Base: scores, badges, API and MCP.",
      tools: ["Valid8 validator"],
      links: [{ label: "X", href: "https://x.com/tyfugotchu" }],
    },
  ];
}
