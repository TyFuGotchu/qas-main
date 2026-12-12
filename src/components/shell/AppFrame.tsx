import { getNav } from "@/config/nav";
import { getProjects } from "@/config/projects";
import { COMMUNITY_URL, FARCASTER_PROFILE_URL, FARCASTER_URL, tokenLaunched } from "@/config/site";
import { agentIndexLine } from "@/lib/valid8/format";
import { stats } from "@/lib/valid8/queries";
import { SiteShell, type ShellChip, type ShellTicker } from "@/components/shell/SiteShell";

/** One sidebar on every page. The list comes from src/config/nav.ts. */
export async function AppFrame({
  children,
  mainClassName,
}: {
  children: React.ReactNode;
  mainClassName?: string;
}) {
  const [chips, ticker] = await Promise.all([Promise.resolve(projectChips()), loadTicker()]);
  return (
    <SiteShell
      nav={getNav()}
      chips={chips}
      ticker={ticker}
      communityUrl={COMMUNITY_URL}
      farcasterUrl={FARCASTER_URL || FARCASTER_PROFILE_URL}
      mainClassName={mainClassName}
    >
      {children}
    </SiteShell>
  );
}

function projectChips(): ShellChip[] {
  const ordered = [...getProjects()].sort((a, b) => {
    if (a.slug === "valid8") return -1;
    if (b.slug === "valid8") return 1;
    return 0;
  });
  return [
    { slug: "all", name: "All", href: "/", accent: "#A78BFA" },
    ...ordered.map((project) => ({
      slug: project.slug,
      name: project.name,
      href: project.href,
      accent: project.accent,
    })),
  ];
}

async function loadTicker(): Promise<ShellTicker> {
  try {
    const live = await stats();
    const healthyPct = live.scored > 0 ? Math.round((live.healthy / live.scored) * 100) : null;
    return {
      indexed: agentIndexLine(live.indexed),
      scored: live.scored.toLocaleString("en-US"),
      healthy: healthyPct == null ? "—" : `${healthyPct}%`,
      burned: tokenLaunched() && live.burned ? live.burned : "—",
      scans: "—",
    };
  } catch {
    return { indexed: "—", scored: "—", healthy: "—", burned: "—", scans: "—" };
  }
}
