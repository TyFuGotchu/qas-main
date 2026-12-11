# DECISIONS

Defaults chosen for this build. Each one is an env var or a config file so it can change without a code edit.

| # | Decision | Value | Where |
|---|---|---|---|
| 1 | Worker hosting | `WORKER_MODE=tick`. GitHub Actions cron every 30 minutes because the repo is public. Tick length 270 seconds. On-demand probes run inline in the web route (20s) once that route exists. `daemon` remains available for a VPS. | `WORKER_MODE`, `WORKER_TICK_SECONDS`, `.github/workflows/validator-tick.yml` |
| 2 | Mint reserve | Base USDC `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`. `scripts/check-burn.ts` reads `symbol` and `decimals` at runtime. | `MINT_RESERVE_TOKEN`, `src/config/mintclub.ts` |
| 3 | Curve | Max supply 1,000,000,000. 24 steps. Final price 100x the start. Start price 0.0005 USDC. Royalty 1% mint and 1% burn. The royalty is not described as holder income. | `scripts/curve-calc.ts`, `src/config/mintclub.ts` |
| 4 | Ranks after selling | Hidden unless the wallet still holds at least 10,000 VLD8. | `RANK_REQUIRES_HOLDING=true` |
| 5 | Usage burn | 100 VLD8 per on-demand validation, 50 per bulk item. Sink defaults to the token address. Fallback `0x000000000000000000000000000000000000dEaD` if transfer-to-self fails. The app asks for a plain transfer, never an approval and never `Bond.burn`. | `BURN_PER_VALIDATION`, `BURN_PER_BULK_ITEM`, `BURN_SINK_ADDRESS` |
| 6 | Launch | `LAUNCH_AT=2026-12-13T17:00:00Z`. Founding window is 48 hours from that instant. The token is not minted in this session. | `LAUNCH_AT` |
| 7 | Writer wallet | A new wallet, separate from the owner. The session does not generate or store the key. `MIN_ETH=0.0005`. `MAX_GAS_GWEI=0.5`. | `VALIDATOR_ADDRESS`, `WRITER_PRIVATE_KEY`, `OWNER_ADDRESS` |
| 8 | Official validation registry | Off. Bytecode exists at `0x8004Cc8439f36fd5F9F049D9fF86523Df6dAAB58` but the ABI was not treated as final. | `OFFICIAL_MODE=false` |
| 9 | x402 paid access | Off. x402 on a registration file is only a displayed signal. | `X402_ENABLED=false` |
| 10 | Site flags | Community hidden until `COMMUNITY_URL` is set. Affiliates off. DropX off. Academy kept and flagged for a decision. | `src/config/site.ts` |
| 11 | URL layout | Human Valid8 pages live under `/valid8`. Machine routes stay at the root: `/badge`, `/api/v1`, `/mcp`, `/evidence`, `/.well-known`, `/feed.atom`. Holder pages are `/valid8/holder/{wallet}`. Human API docs are `/valid8/docs`. The OpenAPI file is `/api/v1/openapi.json`. | `src/config/nav.ts` |
| 12 | Contact and social | `CONTACT_EMAIL` blank hides the address. X links are @tyfugotchu and @tripwirescanner. Farcaster is hidden until `FARCASTER_URL` is set. | `src/config/site.ts` |

## Workspace

The existing site is Next.js 14 at the repo root and Railway runs `npm run build`. The Next app was not moved. `packages/core` and `apps/worker` sit beside it. `pnpm-workspace.yaml` lists those folders. Root install stays npm so the lockfile Railway already uses keeps working. `pnpm` is also a dev dependency, so `npx pnpm run worker:tick` works. `npm run worker:tick` is the command this session runs. Corepack could not install a global pnpm because writing to `C:\Program Files\nodejs` was denied.

## Tier 3 rate limit

The spec sets requests per minute for Public, Tier 1, and Tier 2. It does not set a number for Tier 3 or Tier 4. Both use 1200 requests per minute, which is the next step above Tier 2's 600. Change it in `src/config/tiers.ts`.

## DropX nav commit

`d4fde22` on `feat/quicksilver-dropx` adds DropX to the nav, sitemap, and llms.txt. It is not on this branch. Section 13.3 hides `/dropx` while `FEATURE_DROPX` is false. The DropX code from main (`7a6a286`) stays.

## Checked at runtime

- Repo visibility: public (`https://api.github.com/repos/TyFuGotchu/qas-main`). That is why the cron is every 30 minutes.
- Forge 1.5.1 is installed for this machine at `%USERPROFILE%\.foundry\bin`. It is not committed.
- Docker is not installed. `docker compose build` was not run.
- USDC and transfer-to-self results are printed by `npm run check:burn`. The transfer itself is not sent.

## Pre-token on-demand checks

While `TOKEN_ADDRESS` is empty, `POST /api/v1/validations` runs without a burn. It is still rate-limited and a probe of the same agent is reused for 10 minutes. The button says the token is not launched yet. Setting `TOKEN_ADDRESS` switches the same route to free-daily-then-burn-credit gating and shows the plain ERC-20 transfer button. No code edit.

## Curve numbers from this session

`npm run curve` at a start price of 0.0005 USDC prices the first step wide enough that 10,000 / 50,000 / 250,000 / 1,000,000 tokens cost 5 / 25 / 125 / 500 USDC of reserve before the 1% mint royalty (5.05 / 25.25 / 126.25 / 505 with royalty). The same ratios hold at 0.0001, 0.0002, and 0.001. The last step price is 100x the start. The royalty is a mint fee, not holder income.

## Burn check

`npm run check:burn` read Base USDC (`name` USD Coin, `symbol` USDC, `decimals` 6) and printed PASS for the reserve token. The VLD8 transfer-to-self check printed NOT-RUN because `TOKEN_ADDRESS` is unset. No mainnet transaction was sent. After the PASS line, Windows aborted the process with a libuv assertion while closing the socket, so the npm exit code was 1. Treat the printed USDC PASS as the result.

## Atom feed path

Per-agent feeds are `/feed/agents/{id}.atom`, rewritten to `/feed/agents/{id}`. They are not under `/valid8`, so the human agent page and the feed cannot collide.

## MCP handler

`POST /mcp` is a small JSON-RPC handler for protocol `2025-06-18` (initialize, tools/list, tools/call). `@modelcontextprotocol/sdk` was not added. The tools and the disclaimer match the spec. Swap the handler if a client rejects it.

## Not verified in this session

- Whether the official Validation Registry ABI matches the EIP text. Mode stays off.
- Whether a real VLD8 token accepts `transfer` to itself. The token does not exist yet. `scripts/check-burn.ts` does the static `eth_call` once `TOKEN_ADDRESS` is set and refuses to send a mainnet transaction.
- Mint Club creation fee. Docs said about 0.0007 ETH. Re-check in the Mint Club UI on the day you create the token.
- Public RPC uptime for `https://base-rpc.publicnode.com` and `https://1rpc.io/base`. The worker drops an endpoint that fails `eth_chainId` at startup.

## Fix pass, Dec 11, 2026

- Sidebar badge: `Soon` when the token address is unset, `Minted` when it is set and now is before `LAUNCH_AT`, `live` at or after launch. The homepage project row stays "Coming soon" until the phase is live.
- `LAUNCH_AT` defaults to `2026-12-13T17:00:00Z` in `DEFAULT_LAUNCH_AT`. `.env.example` already had that timestamp. The env var still overrides.
- No market quote, price, market cap, holders, or volume for VLD8 before the phase is live. A missing number is an em dash.
- The Valid8 submenu is collapsed outside `/valid8`, expanded on `/valid8` and its children, and toggled with the chevron for the session only. The override is `useState`, not `localStorage`. Crossing into or out of `/valid8` resets it. The TradeLocker group still uses `localStorage` and defaults open.
- `/community` returns 200 with `noindex, nofollow`. It is not in the sitemap, sidebar, or footer unless `COMMUNITY_URL` is set.
- Tripwire AppKit sets `--w3m-font-family` so Reown does not preload `fonts.reown.com`. `font-src` was not widened. A local browser check cannot boot AppKit because `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` is unset in the local env.
- Only the standalone "Earn 30% recurring as an affiliate" buttons point at the existing Whop affiliate URL. Inline sentences were unlinked and left as the owner's words.
- Article `minWords` floors were lowered to the counts left after dead related-link labels were removed. Copy was not padded.
- The founding line uses the required Eastern sentence and then the UTC instant.
- The about page, and the unrouted affiliates article, describe the terms, privacy, and refund pages as published site text.
- The waitlist count is returned only when the table has at least 50 rows.
