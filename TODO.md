# TODO

Stretch and follow-ups. The core directory, badges, pre-token probes, and site shell are in this branch.

## Owner, after reviewing `valid8-fixes`

- [ ] Merge and deploy yourself. This session does not push.
- [ ] Set production `TOKEN_ADDRESS`, `NEXT_PUBLIC_TOKEN_ADDRESS`, and `LAUNCH_AT`. Commands are in `DEPLOY.md` and `SEEDING_PLAN.md`.
- [ ] Run `SEEDING_PLAN.md` against production after the local report looks right.
- [ ] Later, deploy the companion contract with your own key, set `COMPANION_ADDRESS`, and fund the writer wallet.
- [ ] `www.quicksilveralgo.com` needs a DNS or hosting fix. It is not a code change.
- [ ] Decide the prop-firm and affiliate sentences listed in the Dec 11 review. They were not rewritten.

- [x] MCP tools over `POST /mcp` (hand-rolled JSON-RPC, protocol 2025-06-18). Demo: `npx tsx scripts/mcp-demo.ts` against a running server.
- [ ] Replace the hand-rolled MCP handler with `@modelcontextprotocol/sdk` if a client rejects it.
- [x] Public Atom feeds: `/feed.atom` and `/feed/agents/{id}.atom`.
- [ ] Webhook alerts (HMAC `X-Valid8-Signature`, SSRF-checked URL, retries) and the in-app notification list. Tier 2. Page at `/valid8/alerts` documents the feeds and says webhooks are not on yet.
- [ ] `OFFICIAL_MODE` reader for the official Validation Registry. Default off. ABI was not treated as final.
- [ ] x402 paid access. Default off. A registration file that declares x402 is only shown as a signal.
- [ ] Docker image build. Docker is not installed on this machine. `docker-compose.yml` is in the repo.
- [ ] Live transfer-to-self of 1 VLD8. Run `npm run check:burn` after the token exists. This session does not send it.
- [ ] EIP-1271 signature check for smart-contract wallets. Sign-in uses `viem` `verifyMessage` (EOA).
- [ ] Chain writer `recordBatch` / `markFounding`. The worker logs `chain_writer_skipped` until `COMPANION_ADDRESS` and `WRITER_PRIVATE_KEY` are set. No mainnet write in this session.
- [ ] Registered and URIUpdated log polling, and the holder Transfer indexer (Genesis / Early ranks).
- [ ] Leaderboard rank-change arrows versus 24 hours ago.
- [ ] Founding request: `ownerOf` check, `founding=1`, and `markFounding` during the 48-hour window.
- [ ] Anvil end-to-end publish script. Forge tests cover the contract. Forge 8/8 passed offline.
- [ ] `SOCIAL_PLAYBOOK_PATH` in `src/lib/social-kit.ts` is still `/prop-firm-trading`, which now 301s to `/`.
- [ ] Content-Security-Policy is set. Confirm Google Analytics and wallet connect still load after deploy.
