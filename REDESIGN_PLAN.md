# Redesign plan

Restyle quicksilveralgo.com to match the look and feel of geckoterminal.com as closely as possible while keeping Quicksilver's own name, logo and content (do not copy their logo, mascot, or wording). No audit, no extra steps, go straight to the build.

FIRST: save this entire prompt as REDESIGN_PLAN.md in the repo root, with every numbered item below as a checkbox. Tick each box and commit the file as you finish that item. If your context compacts at any point, re-read REDESIGN_PLAN.md immediately and continue from the first unticked box. Do not stop, summarize, or ask me anything until every box is ticked and the site is pushed live to main.

- [x] 1. Global theme (one shared token/theme file used by every page):
  - Near-black navy background (~#0B0B14), slightly lighter panels (~#14141F) with 1px subtle borders and 10-12px rounded corners.
  - Vibrant purple primary accent (~#8B5CF6 / #A78BFA) for active tabs, buttons, selected chips and links; bright green (#22C55E) for positive / healthy, red (#EF4444) for negative / risk, amber for warnings.
  - Clean sans font (Inter), compact dense spacing, small muted gray labels, bold white numbers.
- [x] 2. Layout shell on every page:
  - Top bar: horizontal nav tabs (Overview, Agents, Leaderboard, Founding, Tokens, API, MCP) with a purple active underline, and a wide rounded search bar on the right (search agents, tokens, addresses).
  - A row of colored pill chips under it (like GeckoTerminal's chain filters) for projects: All, Valid8, Tripwire, and future tokens, each with its own small colored icon.
  - A thin live-stats ticker line (agents indexed, scored, healthy %, $VLD8 burned, Tripwire scans) in muted text with bold values.
  - Left sidebar kept, restyled: compact, icon + label, purple highlight on active item, project badges like "LIVE" (green) and "MINTED" (purple) as small pills.
- [ ] 3. Valid8 overview: bold H1 with a one-line subtitle, then three side-by-side highlight cards like GeckoTerminal's Trending / Top Gainers / New Pools: "Top Scored", "Recently Validated", "New Agents", each with small avatar icons, colored score change, and carousel dots. Below that, a dense sortable data table (rank, agent with icon, score, status pill, uptime, checks, last checked) with timeframe toggles (1h / 6h / 24h / 7d) and a purple Filter button, green/red colored values, and a security-style score badge per row.
- [ ] 4. Token pages use ONE shared reusable template driven by a config entry per token (name, ticker, contract, chain, status, accent color, links, tools). Move Tripwire onto this template now, replacing all of its old Quicksilver styling, and make its scanner tools use the same cards, tables, pills and buttons as Valid8. Adding a future token should only need a new config entry.
- [ ] 5. Keep every existing route, link, data source, API and the launch countdown exactly as they work today. Responsive on mobile (cards stack, table scrolls horizontally).
- [ ] 6. Make sure the build passes, then commit and push everything to main so it deploys live on Railway. Wait for the deploy to finish, confirm the homepage, /valid8 and /tripwire load with the new look, then tick the last box and tell me it's live.
