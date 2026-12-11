# RECON — Valid8 build audit (2026-12-10)

Read-only audit before any product change. Base for `valid8-build` is `origin/main` at `0b093b1` ("Merge pull request #12 from TyFuGotchu/feat/quicksilver-dropx"). Nothing in this file was pushed.

## (a) What the repo is and how it is deployed

- Repo: https://github.com/TyFuGotchu/qas-main (public). Live site: https://quicksilveralgo.com.
- Checkout: `C:\Users\jaspe\qas-main`. Package name `quicksilver-algo`.
- Framework: Next.js 14.2.35 App Router, React 18, TypeScript, Tailwind 3.4, Prisma 5.22 (PostgreSQL). Package manager today is npm (`package-lock.json`). Node on this machine is v24.16.0. `pnpm`, `forge`, and `docker` are not installed.
- Router: App Router. Specific routes win over the catch-all `src/app/(public)/[...slug]/page.tsx`, which renders SEO articles from `src/lib/seo/articles` with `dynamicParams = false`.
- Hosting: Railway. `railway.toml` sets `buildCommand = "npm run build"`, `preDeployCommand = "node scripts/railway-db-migrate.mjs"`, `startCommand = "npm start"`. No `vercel.json`, `netlify.toml`, `Dockerfile`, or `docker-compose.yml`. No `.github/workflows` today.
- Build: `npm run build` (`prisma generate && next build`). Dev: `npm run dev`. Start: `npm start`. Lint: `npm run lint`.
- Database: Prisma + `DATABASE_URL` (Postgres in production). This is separate from the libSQL database Valid8 will add.
- Auth: custom JWT cookie `qs_session` (`jose`), not NextAuth, despite the env name `NEXTAUTH_SECRET` (alias `JWT_SECRET`). Login, register, forgot/reset password, onboarding, dashboard, and admin stay as they are.
- Checkout: Whop. Store `https://whop.com/quicksilver-algo/`. Webhook `POST /api/webhooks/whop`. Prices in `src/lib/whop.ts` are the source of truth and must not change: Quant Protocol $199 every 30 days, $1,499 for 12 months (one payment, no auto-renewal), 1-on-1 Mentorship (2 sessions) $179 (`https://whop.com/checkout/plan_w50r11rRW2Qj4`), bundle $297 at checkout (`https://whop.com/checkout/plan_ITYrf52HUsj9G`) then $199 every 30 days, custom bots from $349 inquiry only. Prop Firm Protocol is coded as free on the store URL.
- Production middleware refuses to boot without `DATABASE_URL`, `NEXTAUTH_SECRET` (min 32 chars), `WHOP_API_KEY`, and `WHOP_WEBHOOK_SECRET`. Local production smoke tests need placeholders. Never commit them.

### Env var names (values never recorded)

From `.env.example` and `process.env` reads: `DATABASE_URL`, `NEXTAUTH_SECRET`, `JWT_SECRET`, `WHOP_API_KEY`, `WHOP_WEBHOOK_SECRET`, `WHOP_QUANT_PRODUCT_IDS`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `ADMIN_EMAIL`, `RESEND_API_KEY`, `RESEND_KEY`, `RESEND_FROM_EMAIL`, `RESEND_SUPPORT_FROM`, `SUPPORT_EMAIL`, `RESEND_REPLY_TO`, `RESEND_WEBHOOK_SECRET`, `ONBOARDING_INTERNAL_SECRET`, `NEXT_PUBLIC_TRIPWIRE_CA`, `NEXT_PUBLIC_BURN_ADDRESS`, `NEXT_PUBLIC_BASE_CHAIN_ID`, `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`, `BASE_RPC_URL`, `BASESCAN_API_KEY`, `TWELVE_DATA_API_KEY`, `FINNHUB_API_KEY`, `NEXT_PUBLIC_DROPX_CONTRACT`, `NEXT_PUBLIC_DROPX_ESCROW_ADDRESS`, `NEXT_PUBLIC_BASE_RPC_URL`, `HEROFX_PARTNER_LINK`, `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY`, `TRADELOCKER_API_BASE`, `TRADELOCKER_DEVELOPER_API_KEY`, `GOOGLE_SITE_VERIFICATION`, `TRADINGVIEW_WEBHOOK_SECRET`, `SIGNAL_SCAN_INTERVAL_MS`, `SIGNAL_QUOTE_INTERVAL_MS`, `SIGNAL_TTL_MS`, `ENABLE_LIVE_SIGNALS`, `NODE_ENV`, `NEXT_RUNTIME`.

`HEROFX_PARTNER_LINK` is read in `src/lib/env.ts` on main. The public HeroFX callout commit `bd7ec44` lives only on local branch `herofx-affiliate` (not on origin). This build does not merge it.

## (b) Changes made by hand (do not overwrite)

Working tree at audit time was clean. No stash. Local `main` is behind `origin/main` at `87c9ce4` and was not moved.

Recent history on `origin/main` since 2026-10-26 (29 commits, shortstat):

| Commit | Date | What changed |
|---|---|---|
| 0b093b1 | 2026-12-09 | Merge PR #12 DropX |
| 7a6a286 | 2026-12-09 | DropX app, escrow contract, APIs, wallet UI (30 files, +3370) |
| 87c9ce4 | 2026-12-09 | Merge PR #11 Tripwire terminal |
| 30cd9dd | 2026-12-09 | $TRIPWIRE creator wallet address in README |
| 7022e17 | 2026-12-09 | $TRIPWIRE utility-token docs |
| 91c9610 | 2026-12-08 | Localhost share links; honest Uniswap v4 LP status |
| cf1ef62 | 2026-12-08 | Quant Protocol and config vault gated on a 1M $TRIPWIRE hold |
| 6df00be | 2026-12-08 | Tripwire Sector Control grid |
| 1542ae2 | 2026-12-08 | 15-rung holder ladder and rank card |
| 86fb14d | 2026-12-07 | Prisma migration for pledge, badge, and burn tables |
| 4a3eaf4 | 2026-12-07 | Status feed capped at caution |
| 5be82e7 | 2026-12-07 | Status feed, Quant claim card, preset vault |
| b16110f | 2026-12-07 | Tripwire Terminal (scan, pledges, burns, badges) |
| e10caea | 2026-12-05 | Original Tripwire scanner pages |
| 6667feb | 2026-12-04 | Bundle price wording. Canonical cadence stays |
| fed941a | 2026-12-04 | Product JSON-LD image + MerchantReturnUnspecified |
| 265e29d | 2026-12-04 | Whop offers, affiliate join URL, briefs indexing |
| fd39411 | 2026-12-04 | Public SEO clusters |
| 7b72c69 | 2026-12-04 | Site referral program turned off |
| 32cf545 | 2026-12-04 | Lifetime access kept through paid-through date |
| 9d09926 | 2026-12-04 | Stripe Premium gate replaced by Whop membership |
| 50e9acc | 2026-12-04 | Public checkout pointed at Whop; current prices |

Protected surfaces (logic, copy, prices, links stay unless this prompt explicitly changes chrome):

- Tripwire scanner and terminal: `src/app/(public)/tripwire/**`, `src/app/api/tripwire/**`, `src/lib/tripwire/**`, `src/components` that exist only for Tripwire. Contract `0x2fAFaf712abed849dCf74e9394B84b654Cb7CccC`. Do not rewrite the scanner. Shared chrome may wrap the page. Footer note and no-returns copy stay.
- Whop prices, checkout URLs, webhook, and membership check.
- Auth, dashboard (`/dashboard`, `/dashboard/trading-bots/quant-protocol`), admin (`/admin/dashboard`, `/admin/social-kit`, `/admin/sprint`).
- Legal pages. Existing legal text is not deleted. Valid8 additions are marked DRAFT.
- Footer disclaimer in `LEGAL_FOOTER` (`src/lib/site-ia.ts`): "Education and software only. Not financial advice. Trading carries substantial risk. Results are not guaranteed. Quicksilver is not a broker or prop firm."
- JSON-LD: product image `https://quicksilveralgo.com/quant-protocol.png`, `MerchantReturnUnspecified`, no aggregateRating, no shipping, no invented return window. Bundle offer description stays the cadence sentence only.
- `/briefs` stays reachable and noindex, off the sitemap.
- Existing 410s for retired prefixes (`/desk`, `/tournaments`, `/arsenal`, `/firms`, `/e8`, `/guides`, `/lessons`, `/tools`, `/prop-firm`, and the dashboard twins) stay 410. Do not revive them.
- `next.config.mjs` already sends explicit 301s for `/bot` and `/quant-protocol` to `/tradelocker-trading-bot`.

### Unmerged local work, intentionally not brought onto this branch

- `feat/quicksilver-dropx` at `d4fde22` is one commit ahead of `origin/main`. It only adds DropX to `PUBLIC_NAV`, `PUBLIC_CONTENT_PREFIXES`, `sitemap.ts`, and `llms.txt`. Section 13.3 of this build explicitly hides `/dropx` (302, off nav, off sitemap, code kept, `FEATURE_DROPX=false`). That commit was not cherry-picked. The DropX application from PR #12 on main is kept. `/dropx` is already reachable on main without that commit, because middleware falls through to `NextResponse.next()` for non-dashboard paths.
- `herofx-affiliate` at `bd7ec44` is local only, cut from `6667feb`, and does not contain Tripwire. Not merged. HeroFX is a live-broker affiliate, not part of this build.
- Local `main` left at `87c9ce4`. It was not fast-forwarded.

### Conflict notes (prompt wins, recorded here)

- Community nav item today is an external link to `WHOP_LINKS.store` (`https://whop.com/quicksilver-algo/`). Section 13.1 hides Community until `COMMUNITY_URL` is set. The Whop store URL stays on pricing and checkout. Set `COMMUNITY_URL` later if that store should reappear as Community.
- Affiliates are in the public nav today. Section 13.1 hides them behind `FEATURE_AFFILIATES=false` and 302s the routes. Article source stays in the repo.
- DropX includes `contracts/DropXEscrow.sol` and a jackpot API. Valid8 itself will not custody funds, run a jackpot, or ask for token approvals. DropX code stays in the tree and is hidden. Do not extend it.

## (c) Current route map (`origin/main`)

### File routes (pages)

- `/` homepage `(public)`
- `/pricing`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/terms`, `/privacy`, `/refund`
- `/tripwire`, `/tripwire/how-to-spot-a-rug`
- `/dropx`, `/dropx/claim/[id]`, `/dropx/duel/[id]`
- `/support` (own layout, still uses `PublicPageShell` / top nav)
- `/legal`
- `/onboarding/pricing`, `/onboarding/profile`
- `/dashboard`, `/dashboard/support`, `/dashboard/trading-bots`, `/dashboard/trading-bots/quant-protocol`, `/dashboard/upgrade`
- `/dashboard/bot` redirects to `/dashboard/trading-bots/quant-protocol`
- `/admin/dashboard`, `/admin/social-kit`, `/admin/sprint`
- `/og` dynamic image
- `/llms.txt`
- `/sitemap.xml`, `/robots.txt`

### SEO catch-all articles (served by `[...slug]`)

- Bot: `/tradelocker-trading-bot`, `/install`, `/vs-mt4-mt5`, `/custom-development`
- Prop firms (to be removed, explicit 301 to `/`): `/prop-firm-trading`, `/prop-firm-trading/daily-loss-limits`, `/prop-firm-trading/position-sizing`
- Strategies (to be removed, explicit 301 to `/`): `/strategies`, `/strategies/supertrend`, `/strategies/trend-following-vs-scalping`, `/strategies/session-trading`, `/strategies/level-based-trading`, `/strategies/adx-squeeze`
- Markets (to be removed, explicit 301 to `/`): `/markets`, `/markets/nas100`, `/markets/us30`, `/markets/gold`, `/markets/silver`, `/markets/usdcad`, `/markets/us-oil`
- Keep: `/academy` (decision flagged), `/briefs` (noindex), `/glossary`, `/mentorship`, `/custom-bots`, `/faq`, `/about`
- Affiliates (hide, 302, source kept): `/affiliates`, `/affiliates/trading-bot-programs`, `/affiliates/recurring-commissions`, `/affiliates/faq`

`next.config.mjs` also 301s `/prop-firm`, `/launch`, `/challenge-kit`, and three old `/guides/...` paths at `/prop-firm-trading`. Middleware already 410s `/prop-firm`, `/launch`, and `/challenge-kit` before those redirects can run. When the prop-firm articles are removed, those config destinations must point at `/` so nothing 301s into a deleted page. Existing 410s stay 410.

### API routes (keep behavior)

Auth: `/api/auth/login|logout|register|session|forgot-password|reset-password|onboarding|refresh-session`.

Whop and other webhooks: `/api/webhooks/whop`, `/api/webhooks/resend`, `/api/webhooks/tradingview` (rewritten from `/webhooks/tradingview`).

Admin, announcements, arsenal request, custom-bot, engagement, forum, journal, market data, onboarding, playbook, referrals, signals, tradelocker, trader-profile.

Tripwire (do not rewrite): `/api/tripwire/burn|configs|grid|grid/action|market|pledge|pledge/check|scan|signals|status|wallet`.

DropX (keep code, hide pages): `/api/dropx/drops`, `/api/dropx/drops/[id]`, `/api/dropx/drops/[id]/claim`, `/api/dropx/duels`, `/api/dropx/duels/[id]`, `/api/dropx/duels/[id]/accept`, `/api/dropx/jackpot`.

### Already retired (410 HTML, noindex)

Public prefixes: `/desk`, `/tournaments`, `/arsenal`, `/firms`, `/copy`, `/launch`, `/e8`, `/e8-execution-center`, `/guides`, `/lessons`, `/learn`, `/solutions`, `/offers`, `/tools`, `/prop-firm`, `/challenge-kit`, `/guarantee` (guarantee and challenge-kit also have a later redirect to `/` that middleware never reaches).

Dashboard prefixes redirect to `/dashboard`: `/dashboard/e8`, `/dashboard/firms`, `/dashboard/arsenal`, `/dashboard/tournaments`, `/dashboard/copy`, `/dashboard/desk`, `/dashboard/academy`, `/dashboard/playbook`, `/dashboard/prop-command`, `/dashboard/tools`, `/dashboard/trade-together`, `/dashboard/live-growth`, `/dashboard/journal`, `/dashboard/invite`. `/dashboard/discord` redirects to `/dashboard/support`. `/social-kit` redirects to `/admin/social-kit`.

## (d) Sidebar and nav, and how it differs per page

There is no single nav.

1. Public pages under `(public)`, plus `/support` and `/legal` via `PublicPageShell`, use a fixed top bar (`PublicNav`) fed by `PUBLIC_NAV` in `src/lib/site-ia.ts`. `FOOTER_NAV` is the same list, so a nav item is also a footer link. Order on `origin/main`: Trading Bot (`/tradelocker-trading-bot`), Tripwire, Prop Firms, Strategies, Markets, Academy, Affiliates, Community (external Whop store), Login. Pricing is not in that bar. `FOOTER_MORE` adds Pricing, Mentorship, Custom Bots, Briefs, Glossary, FAQ, About, Support. `LEGAL_NAV` is Terms, Privacy, Refunds, Legal. Logged-in visitors lose the Login link and see a Dashboard button. Desktop is a top bar; mobile is a hamburger on that same bar. `InstitutionalBackdrop` draws the decorative background the rebuild removes.
2. Dashboard pages use `DashboardShell` + `Sidebar`. Items are only Home (`/dashboard`), Bot (`/dashboard/trading-bots/quant-protocol`), Pricing (`/pricing`), Support (`/support`). The component still has unused E8/firms child logic, but `navItems` has no children. This is the "homepage/dashboard shows only Home / Bot / Pricing / Support" split the rebuild replaces.
3. Admin uses `src/app/admin/layout.tsx` (separate from both).
4. DropX uses `src/app/(public)/dropx/layout.tsx` and its own shell components.
5. Active public link: exact path or `href/` prefix. Tripwire terminal pages therefore highlight Tripwire.

The rebuild replaces this with one sidebar from `src/config/nav.ts` on every page, no desktop top nav, mobile drawer only. Bot URL stays `/tradelocker-trading-bot`. Pricing content and Whop links stay. Academy stays and is flagged for a decision.

## (e) Risks

- Tripwire is no longer only the two marketing pages from `e10caea`. It is a terminal with holder gating, burns, a grid, and a Reown/WalletConnect connector (`@reown/appkit`). Valid8 wallet UI must be injected + Coinbase Wallet only. Do not remove Reown from Tripwire or DropX.
- DropX escrow and jackpot conflict with Valid8's no-custody rule if the route is turned back on. Default is hidden. Not a code deletion.
- `pnpm`, Foundry, and Docker are missing. Phase 1 will install pnpm via Corepack and Foundry if the installer is available. Docker compose build is skipped if Docker is still absent, and that skip is recorded.
- The repo is public, so the validator workflow cron is every 30 minutes. The workflow file is written locally and is not enabled, because this branch is not pushed.
- Overlapping ticks, SSRF, and mainnet writes are the product risks. This session does not send mainnet transactions and does not deploy.
- Programmatic SEO generators under `src/lib/seo/prop-firm-authority` and lesson landings are easy to leave linked after the hubs are removed. Phase 3 has to 301 the live article paths, drop them from the sitemap, and list leftover prop-firm wording instead of silently editing kept pages.
- Memory file `topics/qas-main.md` is stale (Stripe checkout, old nav, pre-Whop). This file and the git history win.
- `valid8-build` was created tracking `origin/main`. Upstream was unset immediately so a push cannot target `main`. No push will be run.

## Workspace choice (for DECISIONS.md)

The site is already Next.js. Rule 0A.1.4 says build inside it and do not move existing files. `apps/web` will not be a second copy of the site. The existing app stays at the repo root. `packages/core`, `apps/worker`, and `contracts` are added beside it. A pnpm workspace will include the root package plus those folders. URLs do not change except where section 13 explicitly removes or hides a page.

## Fix pass, Dec 11, 2026

Read-only audit before the fix pass. Branch `valid8-fixes` is cut from deployed `main` at `a2ca7b8`. Nothing in this pass is pushed.

### (a) What changed since the Dec 10 build

`git fetch` on Dec 11: `origin/main` is still `a2ca7b8` ("Record the Valid8 seed report and fix the protocol share."). Local `main` matches it. `git status` is clean. `git stash list` is empty. `git log origin/main..HEAD` is empty. No commit exists after the Thursday night deploy.

Commits that are the deployed build (all authored `jaspe`, Thursday Dec 10, 2026, evening CT):

| Commit | What |
|---|---|
| a2ca7b8 | Seed report and protocol-share denominator |
| a827bf4 | Valid8 pages, shared sidebar, redirects |
| 8bb89e3 | Worker, seed, site config |
| e45744d | Validation registry contract |
| 60113cf | Core library, rubric, tests |
| 371a3ad | This file's original audit |

No later hand edit is in git. The local `.env` (gitignored, values not recorded) defines only `DATABASE_URL`, `NEXT_PUBLIC_DROPX_CONTRACT`, and `NEXT_PUBLIC_DROPX_ESCROW_ADDRESS`. It does not define `TOKEN_ADDRESS` or `LAUNCH_AT`. Ignored local artifacts from the build (`data/`, `.next/`, `contracts/lib`) are not source edits.

Unmerged local branches, still not brought in: `herofx-affiliate` at `bd7ec44` (local only), `feat/quicksilver-dropx` at `d4fde22` (DropX nav commit, not the DropX app, which is already on main via `7a6a286`).

### (b) Route map at the start of this pass

Human pages: `/`, `/pricing`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/terms`, `/privacy`, `/refund`, `/support`, `/legal`, `/tripwire`, `/tripwire/how-to-spot-a-rug`, `/valid8` plus `/agents`, `/agents/[id]`, `/leaderboard`, `/founding`, `/methodology`, `/docs`, `/mcp`, `/token`, `/alerts`, `/holder/[wallet]`. SEO catch-all still serves `/tradelocker-trading-bot` and its three children, `/academy`, `/briefs` (noindex), `/glossary`, `/mentorship`, `/custom-bots`, `/faq`, `/about`.

Machine routes: `/api/v1/*`, `/badge/:id.svg`, `/badge/:id.json`, `/evidence/:hash`, `/mcp`, `/.well-known/mcp.json`, `/feed.atom`, `/feed/agents/:id.atom`, `/api/v1/openapi.json`.

Redirects in middleware: `/prop-firm-trading`, `/strategies`, `/markets` and subpaths 301 to `/`. `/affiliates` and `/dropx` (and subpaths) 302 to `/` unless the matching `FEATURE_*` env is the literal string `true`. Existing 410s stay. `/bot` and `/quant-protocol` still 301 to `/tradelocker-trading-bot`.

`/valid8/waitlist` is not a page (the POST lives at `/api/v1/waitlist`). `/community` has no page. `/register` and `/forgot-password` exist.

### (c) Sidebar and footer at the start of this pass

One sidebar from `src/config/nav.ts` via `AppFrame` on public, dashboard, admin, and onboarding layouts. No desktop top nav. Mobile drawer from a slim bar.

Order: logo to `/`. Projects: Home, Tripwire (`$TRIPWIRE`, live), Valid8 (`$VLD8`, `soon` until `TOKEN_ADDRESS` is non-empty, then `live`). Valid8 children always expanded on `/valid8` and also expanded elsewhere unless `localStorage` key `qs-nav-groups` sets `valid8` to false. Children: Overview, Agents, Leaderboard, Founding, Methodology, API docs, MCP, Token. Then one TradeLocker Bot group: Bot, Pricing, Whop member access. Academy. Community only if `COMMUNITY_URL` is set. Affiliates only if `FEATURE_AFFILIATES` is true. Bottom: Support, Legal links, account, X text links.

Footer (`SiteFooter`): column "Quicksilver Algo" renders `FOOTER_NAV` (Home, Tripwire, Valid8, Academy, Support, Login) and then `FOOTER_MORE` (Pricing, Mentorship, Custom Bots, Briefs, Glossary, FAQ, About, Support). Support is listed twice. Legal column: Terms, Privacy, Refunds, Legal, plus `LEGAL_FOOTER` verbatim. Affiliates and Community footer links render only when their flags are set.

### (d) Env var names (no values)

Existing site, from `.env.example` and code: `DATABASE_URL`, `NEXTAUTH_SECRET`, `JWT_SECRET`, `WHOP_API_KEY`, `WHOP_WEBHOOK_SECRET`, `WHOP_QUANT_PRODUCT_IDS`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `ADMIN_EMAIL`, `RESEND_API_KEY`, `RESEND_KEY`, `RESEND_FROM_EMAIL`, `RESEND_SUPPORT_FROM`, `SUPPORT_EMAIL`, `RESEND_REPLY_TO`, `RESEND_WEBHOOK_SECRET`, `ONBOARDING_INTERNAL_SECRET`, `NEXT_PUBLIC_TRIPWIRE_CA`, `NEXT_PUBLIC_BURN_ADDRESS`, `NEXT_PUBLIC_BASE_CHAIN_ID`, `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`, `BASE_RPC_URL`, `BASESCAN_API_KEY`, `TWELVE_DATA_API_KEY`, `FINNHUB_API_KEY`, `NEXT_PUBLIC_DROPX_CONTRACT`, `NEXT_PUBLIC_DROPX_ESCROW_ADDRESS`, `NEXT_PUBLIC_BASE_RPC_URL`, `HEROFX_PARTNER_LINK`, `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY`, `TRADELOCKER_API_BASE`, `TRADELOCKER_DEVELOPER_API_KEY`, `GOOGLE_SITE_VERIFICATION`, `TRADINGVIEW_WEBHOOK_SECRET`, `SIGNAL_SCAN_INTERVAL_MS`, `SIGNAL_QUOTE_INTERVAL_MS`, `SIGNAL_TTL_MS`, `ENABLE_LIVE_SIGNALS`.

Valid8: `DB_URL`, `DB_AUTH_TOKEN`, `WORKER_MODE`, `WORKER_TICK_SECONDS`, `RPC_URLS`, `RPC_RPS`, `TOKEN_ADDRESS`, `NEXT_PUBLIC_TOKEN_ADDRESS`, `LAUNCH_AT`, `VALIDATOR_ADDRESS`, `WRITER_PRIVATE_KEY`, `OWNER_ADDRESS`, `COMPANION_ADDRESS`, `MIN_ETH`, `MAX_GAS_GWEI`, `BURN_PER_VALIDATION`, `BURN_PER_BULK_ITEM`, `BURN_SINK_ADDRESS`, `RANK_REQUIRES_HOLDING`, `OFFICIAL_MODE`, `X402_ENABLED`, `API_KEY_PEPPER`, `CONTACT_EMAIL`, `COMMUNITY_URL`, `FARCASTER_URL`, `FEATURE_AFFILIATES`, `FEATURE_DROPX`, `MINT_RESERVE_TOKEN`.

### (e) LAUNCH_AT and TOKEN_ADDRESS defaults

Code (`src/config/site.ts`): `TOKEN_ADDRESS` is `NEXT_PUBLIC_TOKEN_ADDRESS` or `TOKEN_ADDRESS`, default `""`. `LAUNCH_AT` is `process.env.LAUNCH_AT ?? ""`, so an unset env hides the founding window. `tokenLaunched()` is true whenever the address is non-empty. There is no minted-but-not-public state.

`.env.example`: `TOKEN_ADDRESS=""` and `NEXT_PUBLIC_TOKEN_ADDRESS=""`. `LAUNCH_AT="2026-12-13T17:00:00Z"`. That example value matches the planned public launch. The code default does not. Production, per the live health check on the morning of Dec 11, has both unset (`token: "pre-token"`, founding copy says the window is hidden).

The minted token address supplied for this pass is public: `0xB0056eD040Fe446e9800ef24fF0eaa13aD6261a2`. It is not in the repo yet. The companion contract is not deployed. This pass does not deploy it.

### (f) Risks

- Dead internal links in kept articles (`bot.ts`, `site.ts`) and in `ArticleView`, `pricing/page.tsx`, and `WhopCommunitySection` still point at `/strategies`, `/markets`, `/prop-firm-trading`, and `/affiliates`. Middleware sends those clicks home. Unrouted source (`strategies.ts`, `markets.ts`, `prop.ts`, `affiliates.ts`) still contains the same paths and is not served.
- Tripwire still links `https://t.me/TripwireScannerBot` from `src/lib/tripwire.ts`, the tripwire page, the rug page, and `llms.txt`. The scanner itself must not be rewritten.
- `LegalDraft` shows a visible "DRAFT FOR OWNER REVIEW" banner. Terms and privacy add a second "DRAFT - needs review" heading.
- `tokenLaunched()` treats any set address as full token mode, including burn gating. A minted token before `LAUNCH_AT` would turn on burns and "live" badges. This pass has to split minted from public launch without sending a transaction.
- Sidebar Valid8 children persist open via `localStorage`, so the submenu is expanded on every page after the first `/valid8` visit.
- Footer lists Support in both `FOOTER_NAV` and `FOOTER_MORE`.
- CSP `font-src 'self' data:` blocks `https://fonts.reown.com` used by the Tripwire wallet UI. Do not weaken other directives.
- Login, register, and forgot-password metadata may still use the old share title. Confirm in the fix, do not invent a new product name.
- Local `data/validation.db` may still hold the Dec 11 seed. Production stats are zero. Do not seed production and do not point the production database at the laptop file from this session.
- Railway inlines some `process.env` reads at build time. Production `TOKEN_ADDRESS` and `LAUNCH_AT` have to be present for the deploy the owner runs. This session does not set them on Railway.
- Prop-firm and affiliate sentences on kept pages stay. This pass lists them. It does not rewrite them, except where a sentence is only a hyperlink to a removed URL.

## Fix pass results, Dec 11, 2026

Source commits on `valid8-fixes`, not pushed, no upstream: `b8edc74` audit, `1adac08` fix pass, `da8094e` word floors, `a807c7a` published-legal sentences. The doc update is the commit that adds this section.

`git diff --stat a2ca7b8..a807c7a` before the doc commit: 62 files, +1098 / −539. No hand edit existed after `a2ca7b8`. `git status` was clean at the audit and again before this doc update. Nothing of the owner's was overwritten because there was nothing uncommitted to keep. Prices, Whop URLs, auth, admin, dashboard, and Tripwire scanner logic were not rewritten. Tripwire edits are the retired bot buttons, `llms.txt` scanner line, and the AppKit font variable.

### Token and launch

`LAUNCH_AT` in `.env.example` was already `2026-12-13T17:00:00Z`. The code default was empty. It is now the same timestamp in `DEFAULT_LAUNCH_AT`, and the env var still overrides. `TOKEN_ADDRESS` in `.env.example` is the public mint `0xB0056eD040Fe446e9800ef24fF0eaa13aD6261a2`. It was not written into the local `.env`.

Local production smokes of that build:

- Address unset, empty database: health `token: "pre-token"`, stats indexed 0, "Token not launched yet", "First validation run scheduled" on `/valid8`, `/valid8/agents`, and `/valid8/leaderboard`, sidebar Soon, founding window "Sunday, Dec 13, 12:00 PM ET".
- Address set, `LAUNCH_AT` unset so the code default applies, seeded database: health `token: "minted"`, stats indexed 29961, scored 784, healthy 75, burned null. Homepage row "Coming soon". Token page shows the address, Basescan, and Mint Club.
- Address set, `LAUNCH_AT=2020-01-01T00:00:00Z`: health `token: "live"`, homepage row Live, founding window closed, no buy control, no minted sentence. No mainnet transaction.

The local seed file was moved aside for the empty smoke and restored. It was not re-seeded. Counts match the overnight `SEED_REPORT.md`.

### Links, draft, and public wording

A crawl of the public pages found 135 internal non-API hrefs. Zero returned a 4xx. Zero redirected to `/`. Direct requests still 301 `/strategies`, `/markets`, and `/prop-firm-trading` (and a subpath) to `/`, and 302 `/affiliates`, `/affiliates/faq`, and `/dropx` to `/`. `/bot` and `/quant-protocol` still 301 to `/tradelocker-trading-bot`.

No rendered page contains `t.me/TripwireScannerBot`. The historical mention remains in the audit section above. Unchanged Telegram wording is listed in the review, not edited.

Visible scan of the public HTML for DRAFT, draft, needs review, owner review, TODO, lorem, env-style names, "stretch pass", "indexer is still", and "seed may" returned zero hits. Input `placeholder` attributes remain on search and auth fields. They are not visible copy.

`/login`, `/register`, `/forgot-password`, and the 404 page use their own titles, canonical URLs, and `/og?title=` images. Login robots stay `noindex, nofollow`.

Lighthouse mobile, measured on the `da8094e` server before the two-sentence commit (those sentences are not on the measured URLs): `/` performance 93 accessibility 100, `/pricing` 92 and 100, `/valid8/agents` 98 and 100.

`npm test`: 10 files, 35 tests passed. `npm run build` exit 0. Lint warnings that remain are the pre-existing `<img>` notices and the Tripwire `SectorGrid` dependency notice. They were not "fixed".

### Risks left for the owner

- Production env is still unset. The live site will keep saying pre-token until you set the address and launch time and redeploy.
- The companion contract is not deployed. Do not treat this branch as a deploy of it.
- AppKit font skipping is confirmed in the installed ThemeUtil source when `--w3m-font-family` is set. The local browser did not load Reown because the WalletConnect project id is unset, so the production 16-error case was not replayed here.
- Prop-firm and affiliate sentences on kept pages are listed for a decision. They were not rewritten.
- `www.quicksilveralgo.com` still needs a DNS or hosting fix.
