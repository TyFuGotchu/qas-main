This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## $TRIPWIRE Utility Token (Base)

| Field | Value |
| --- | --- |
| Token Name / Ticker | Tripwire ($TRIPWIRE) |
| Network | Base (Chain ID 8453) |
| Contract Address | `0x2fAFaf712abed849dCf74e9394B84b654Cb7CccC` |
| Creator / Reward Wallet | `0xb303c98412fde07780d574bfcbb8be650745d8c7` (`tyfugotchu.base.eth`) |
| Official Terminal & Grid | https://quicksilveralgo.com/tripwire |

**Utility & Gating**

- Holding 1,000,000+ $TRIPWIRE (Tier 13+) gates access to Quicksilver Quant Protocol and the private trading configs.
- `/tripwire` includes a free Base token risk scanner and the 5x5 Sector Control grid.

**Verification Proof**

- Published BaseScan Verified Signature #96325 confirming creator/reward wallet control.

## Valid8

Valid8 is the public validator for ERC-8004 agents on Base. Human pages are under `/valid8`. Badges, the API, MCP, and evidence stay at the root (`/badge`, `/api/v1`, `/mcp`, `/evidence`).

The Next.js app stays at the repo root because Railway runs `npm run build`. `packages/core` and `apps/worker` sit beside it. Do not run `pnpm install` at the repo root. Use npm so `package-lock.json` stays the lockfile Railway already uses.

```bash
npm install
npm test
npm run typecheck
npm run build
npm start
```

Valid8 data is libSQL, separate from the Prisma Postgres database. Local default is `DB_URL=file:./data/validation.db`. Production can be a Turso `libsql://` URL with `DB_AUTH_TOKEN`. Copy `.env.example` and leave secrets out of git. `WRITER_PRIVATE_KEY` is read from the environment only.

```bash
npm run worker:tick
npm run worker:daemon
npm run seed:valid8
npm run curve
npm run check:burn
```

`WORKER_MODE=tick` is the default. A tick stops after `WORKER_TICK_SECONDS` (270) and the next tick resumes from the database. The GitHub Actions file is `.github/workflows/validator-tick.yml`. It is already active on `main`. This fix branch does not change that file.

VLD8 is minted on Base at `0xB0056eD040Fe446e9800ef24fF0eaa13aD6261a2`. The code default for `LAUNCH_AT` is `2026-12-13T17:00:00Z`. An env value still overrides it. Before that instant the site shows the minted state: the address, Basescan, and Mint Club, with reads and badges free. After that instant, token gating turns on. Leave the address unset only when you want the "token not launched yet" preview. The address is public and is already in `.env.example`.

Local directory data, if present, is `data/validation.db` (gitignored). An empty database shows "First validation run scheduled". Production seeding is `SEEDING_PLAN.md`. This branch does not seed production and does not deploy the companion contract.

Back up the Valid8 database by copying `data/validation.db` (local) or with `turso db dump` (production). Do not commit the database file.

Contract deploy steps are in `contracts/DEPLOY.md`. Site deploy steps are in `DEPLOY.md`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
