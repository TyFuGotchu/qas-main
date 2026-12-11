# Seeding plan

Owner steps. Do not run these against production from a coding session. Nothing here deploys the companion contract or sends a mainnet transaction.

The seed is read-only against Base mainnet. It writes the Valid8 tables in the Postgres database from `DATABASE_URL`, plus `SEED_REPORT.md`. The overnight report from 2026-12-11T04:17:34Z recorded discovered 29961, with URIs 22676, junk 8210, scored 784.

## 1. Set production env

Set these on the host. Do not commit the database URL or a private key.

- `TOKEN_ADDRESS=0xB0056eD040Fe446e9800ef24fF0eaa13aD6261a2`
- `NEXT_PUBLIC_TOKEN_ADDRESS=0xB0056eD040Fe446e9800ef24fF0eaa13aD6261a2`
- `LAUNCH_AT=2026-12-13T17:00:00Z`
- `DATABASE_URL` (Railway Postgres; the private URL on the app, the public URL from a laptop)

Leave `COMPANION_ADDRESS` and `WRITER_PRIVATE_KEY` empty until the later contract step. The GitHub Actions tick needs the secret `DATABASE_PUBLIC_URL`, which the workflow maps to `DATABASE_URL`.

## 2. Confirm the database is reachable

From the deployed app, or from a machine that has the production `DATABASE_URL`:

```
npm run seed:valid8 -- --report-only
```

`--report-only` reads the existing database and rewrites `SEED_REPORT.md`. It does not index or probe. If this fails, stop. Do not start a full seed.

## 3. Run the seed locally first

Use a local file database and public Base RPCs. This does not write to mainnet.

```
$env:DATABASE_URL = "postgresql://user:password@localhost:5432/quicksilver_algo"
$env:RPC_URLS = "https://mainnet.base.org,https://base-rpc.publicnode.com"
npm run seed:valid8
```

Read `SEED_REPORT.md`. Confirm indexed, scored, and the histogram before touching production. A full run can take about 40 minutes and resumes if you start it again against the same file.

## 4. Run the seed in production

Point `DATABASE_URL` at production, then either:

```
npm run seed:valid8
```

or let the worker tick drain the queue after the index pass. Confirm:

```
GET /api/v1/stats
```

`indexed` must be greater than 0. `scored` rises as probes finish. A real zero stays 0. Do not invent a count.

## 5. Later: companion contract

Separate from the directory seed. Use your own key. This session does not deploy it.

1. Deploy the companion contract.
2. Set `COMPANION_ADDRESS` to that contract.
3. Fund the writer wallet.
4. Set `VALIDATOR_ADDRESS` to the writer.
5. Enable the tick workflow only after the writer has gas.

Until `COMPANION_ADDRESS` is set, the site says on-chain publishing is coming soon. Reads and badges stay free until `LAUNCH_AT`.
