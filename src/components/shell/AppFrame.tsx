import { getNav } from "@/config/nav";
import { COMMUNITY_URL, FARCASTER_URL, FEATURE_AFFILIATES } from "@/config/site";
import { getSession } from "@/lib/auth";
import { SiteShell } from "@/components/shell/SiteShell";

/** One sidebar on every page. The list comes from src/config/nav.ts. */
export async function AppFrame({
  children,
  mainClassName,
}: {
  children: React.ReactNode;
  mainClassName?: string;
}) {
  const session = await getSession();
  return (
    <SiteShell
      nav={getNav()}
      accountHref={session ? "/dashboard" : "/login"}
      accountLabel={session ? "Dashboard" : "Login"}
      showAffiliates={FEATURE_AFFILIATES}
      communityUrl={COMMUNITY_URL}
      farcasterUrl={FARCASTER_URL}
      mainClassName={mainClassName}
    >
      {children}
    </SiteShell>
  );
}
