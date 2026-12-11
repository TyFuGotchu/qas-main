# Deploy

This file is the manual runbook. The build session does not push, deploy, mint, or send a mainnet transaction.

## Site

The live site is Railway. `railway.toml` builds with `npm run build`, migrates Prisma with `node scripts/railway-db-migrate.mjs`, and starts with `npm start`.

1. Review branch `valid8-build` and merge it yourself.
2. Set the production env vars from `.env.example`. Required for the existing site: `DATABASE_URL`, `NEXTAUTH_SECRET` (32+ characters), `WHOP_API_KEY`, `WHOP_WEBHOOK_SECRET`.
3. Create a free Turso database and set `DB_URL` (`libsql://...`) and `DB_AUTH_TOKEN`. Local dev uses `DB_URL=file:./data/validation.db`.
4. Leave `TOKEN_ADDRESS` empty for the first deploy. Pre-token mode is the intended launch.
5. Leave `WRITER_PRIVATE_KEY` unset until the writer wallet is funded. The worker still probes. It does not publish on-chain.
6. Deploy the site with the host you already use. Do not point Railway at a second app.

## Worker

Default is tick mode.

- Public repo: `.github/workflows/validator-tick.yml` is cron `*/30 * * * *` plus `workflow_dispatch`. GitHub will not run it until the file is on the default branch and Actions are allowed. Enable it after merge.
- The workflow must reference `DB_URL`, `DB_AUTH_TOKEN`, and `RPC_URLS` as encrypted secrets. It must not contain a private key. Add `WRITER_PRIVATE_KEY` only when you want chain writes, and only as a secret.
- VPS alternative: `docker compose up` runs the web app and `WORKER_MODE=daemon`. Docker was not installed on the build machine, so the image was not built here. `deploy/Caddyfile` is an example reverse proxy.

## Contract

Deploy with your own key. Commands are in `contracts/DEPLOY.md` (keystore or hardware wallet, and a Remix fallback). Sepolia first, then Base mainnet. Put the deployed address in `COMPANION_ADDRESS`. Fund the writer wallet with about 0.005 ETH on Base. Writes pause below `MIN_ETH` (0.0005).

## Token

Do this after the product is up.

1. Run `npm run curve` and use the printed step table in the Mint Club UI. Reserve is Base USDC. Start price default is 0.0005 USDC. Royalty 1% mint and 1% burn. Max supply 1,000,000,000. 24 steps.
2. Create the token yourself. This repo has no token contract.
3. Run `npm run check:burn` against that token. If transfer-to-self fails, set `BURN_SINK_ADDRESS` to `0x000000000000000000000000000000000000dEaD`.
4. Set `TOKEN_ADDRESS`, `LAUNCH_AT` (`2026-12-13T17:00:00Z` unless you change it), and restart.

## Seed and backup

`npm run seed:valid8` is resumable and read-only against Base. It writes `SEED_REPORT.md` and `data/validation.db`. Import that file into Turso or run the seed again against the production `DB_URL`.

Back up libSQL by copying the file, or `turso db dump`. Prisma Postgres stays on its own backup path. The two databases are not the same.
