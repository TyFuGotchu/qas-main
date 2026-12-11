# SEO plan

Do SEO for quicksilveralgo.com in the existing repo (TyFuGotchu/qas-main). No audits or reports. Make the changes directly, then commit and push to main and confirm the Railway deploy is live.

First save this list as SEO_PLAN.md with checkboxes. Tick each item as you finish it, and if context compacts, re-read SEO_PLAN.md and continue from the first unticked item. Don't stop until everything is ticked and pushed to main.

What the site is now: Quicksilver Algo Systems. Valid8 ($VLD8) is a live health-score index for ERC-8004 AI agents on Base (15k+ agents indexed). It also has token pages (Tripwire, Valid8, future tokens) on a shared template, plus Quicksilver trading algos and bots.

- [x] 1. Unique title (under 60 chars) and meta description (under 155 chars) for every route. Home: Quicksilver Algo Systems, onchain AI tools and trading algos on Base. /valid8: "Valid8: AI Agent Health Scores on Base | ERC-8004". /valid8/agents: searchable index of ERC-8004 agents on Base. Token pages: built from the token config (name, symbol, chain).
- [x] 2. Dynamic metadata for each agent detail page and token page, generated from the database or config: title, description including the agent's name and score, and canonical URL.
- [x] 3. Canonical tags on every page, using the https://quicksilveralgo.com host with no trailing-slash duplicates.
- [x] 4. Open Graph and Twitter card tags on every page (summary_large_image). Make a dynamic OG image for /valid8, agent pages and token pages, styled with the site theme (dark #0B0B14, purple #8B5CF6, green #22C55E).
- [x] 5. A dynamic sitemap.xml with all static routes, every token page, and every scored agent page. Split into a sitemap index if over 5,000 URLs. Include lastmod.
- [x] 6. robots.txt that allows everything except API and admin routes, and links to the sitemap.
- [x] 7. JSON-LD: Organization and WebSite on home; SoftwareApplication or WebApplication on /valid8; Dataset on /valid8/agents; BreadcrumbList on detail pages.
- [x] 8. One h1 per page with the main keyword. Logical h2 and h3 order. Descriptive alt text on every image.
- [x] 9. Server-render the indexable content (agent table, stats, token info) so crawlers see real text, not an empty loading shell.
- [x] 10. Internal links: home to /valid8 and token pages, agent pages back to the index, footer links to all main sections.
- [x] 11. Fast basics: image width and height set, lazy-load below-the-fold images, preload the Inter font.
- [x] 12. Commit, push to main, wait for the Railway deploy, then confirm /sitemap.xml and /robots.txt return 200 on the live site.
