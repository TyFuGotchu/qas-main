-- Valid8 directory tables on the existing Railway Postgres database.
-- Additive only: creates new tables and indexes. Does not alter or drop
-- existing Prisma tables. Idempotent so a db-push database can re-run deploy.
-- Unquoted snake_case names match the raw SQL in packages/core and the app.
-- "sessions" here is not the quoted Prisma "Session" table.

CREATE TABLE IF NOT EXISTS schema_migrations (
    id TEXT NOT NULL,
    applied_at INTEGER NOT NULL,
    CONSTRAINT schema_migrations_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS meta (
    key TEXT NOT NULL,
    value TEXT NOT NULL,
    CONSTRAINT meta_pkey PRIMARY KEY (key)
);

CREATE TABLE IF NOT EXISTS agents (
    agent_id INTEGER NOT NULL,
    owner TEXT,
    agent_uri TEXT,
    uri_host TEXT,
    registered_block INTEGER,
    reg_status TEXT NOT NULL DEFAULT 'pending',
    reg_json TEXT,
    name TEXT,
    description TEXT,
    image TEXT,
    services_json TEXT,
    x402 INTEGER NOT NULL DEFAULT 0,
    active INTEGER,
    bulk_group TEXT,
    protocols TEXT,
    first_seen INTEGER,
    last_indexed INTEGER,
    last_probed_at INTEGER,
    score INTEGER,
    status_label TEXT,
    latency_ms INTEGER,
    uptime_7d DOUBLE PRECISION,
    founding INTEGER NOT NULL DEFAULT 0,
    founding_rank INTEGER,
    founding_at INTEGER,
    onchain_tx TEXT,
    onchain_at INTEGER,
    opt_out INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT agents_pkey PRIMARY KEY (agent_id)
);

CREATE INDEX IF NOT EXISTS idx_agents_leaderboard
    ON agents (score DESC, uptime_7d DESC, latency_ms ASC);
CREATE INDEX IF NOT EXISTS idx_agents_host ON agents (uri_host);
CREATE INDEX IF NOT EXISTS idx_agents_status ON agents (reg_status, last_probed_at);
CREATE INDEX IF NOT EXISTS idx_agents_founding ON agents (founding, founding_rank);

CREATE TABLE IF NOT EXISTS probes (
    id SERIAL,
    agent_id INTEGER NOT NULL,
    probed_at INTEGER NOT NULL,
    ok INTEGER NOT NULL DEFAULT 0,
    latency_ms INTEGER,
    status_code INTEGER,
    protocol TEXT,
    measurements_json TEXT,
    error TEXT,
    CONSTRAINT probes_pkey PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS idx_probes_agent_time ON probes (agent_id, probed_at);

CREATE TABLE IF NOT EXISTS scores (
    id SERIAL,
    agent_id INTEGER NOT NULL,
    probed_at INTEGER NOT NULL,
    score INTEGER NOT NULL,
    status_label TEXT,
    breakdown_json TEXT NOT NULL,
    response_hash TEXT NOT NULL,
    rubric TEXT NOT NULL DEFAULT 'rubric-v1',
    CONSTRAINT scores_pkey PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS idx_scores_agent_time ON scores (agent_id, probed_at DESC);
CREATE INDEX IF NOT EXISTS idx_scores_hash ON scores (response_hash);

CREATE TABLE IF NOT EXISTS evidence (
    response_hash TEXT NOT NULL,
    body_json TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    CONSTRAINT evidence_pkey PRIMARY KEY (response_hash)
);

CREATE TABLE IF NOT EXISTS chain_writes (
    id SERIAL,
    tx_hash TEXT,
    block INTEGER,
    agent_ids TEXT,
    status TEXT NOT NULL,
    error TEXT,
    created_at INTEGER NOT NULL,
    CONSTRAINT chain_writes_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS api_keys (
    id SERIAL,
    wallet TEXT NOT NULL,
    key_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    last_used INTEGER,
    tier_cached INTEGER,
    CONSTRAINT api_keys_pkey PRIMARY KEY (id),
    CONSTRAINT api_keys_key_hash_key UNIQUE (key_hash)
);
CREATE INDEX IF NOT EXISTS idx_api_keys_wallet ON api_keys (wallet);

CREATE TABLE IF NOT EXISTS credits (
    wallet TEXT NOT NULL,
    balance INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL,
    CONSTRAINT credits_pkey PRIMARY KEY (wallet)
);

CREATE TABLE IF NOT EXISTS daily_free (
    wallet TEXT NOT NULL,
    day TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT daily_free_pkey PRIMARY KEY (wallet, day)
);

CREATE TABLE IF NOT EXISTS burns (
    tx_hash TEXT NOT NULL,
    wallet TEXT NOT NULL,
    amount TEXT NOT NULL,
    agent_id INTEGER,
    credited INTEGER NOT NULL,
    block INTEGER,
    created_at INTEGER NOT NULL,
    CONSTRAINT burns_pkey PRIMARY KEY (tx_hash)
);

CREATE TABLE IF NOT EXISTS alerts (
    id SERIAL,
    wallet TEXT NOT NULL,
    agent_id INTEGER NOT NULL,
    kind TEXT NOT NULL,
    webhook_url TEXT,
    secret_hash TEXT,
    active INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    CONSTRAINT alerts_pkey PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS idx_alerts_wallet ON alerts (wallet, active);

CREATE TABLE IF NOT EXISTS alert_events (
    id SERIAL,
    alert_id INTEGER NOT NULL,
    agent_id INTEGER NOT NULL,
    kind TEXT NOT NULL,
    payload TEXT,
    sent_at INTEGER,
    status TEXT,
    CONSTRAINT alert_events_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS holders (
    wallet TEXT NOT NULL,
    first_receive_block INTEGER,
    first_receive_ts INTEGER,
    first_log_index INTEGER,
    first_rank INTEGER,
    last_balance TEXT,
    last_checked INTEGER,
    CONSTRAINT holders_pkey PRIMARY KEY (wallet)
);

CREATE TABLE IF NOT EXISTS signin_nonces (
    nonce TEXT NOT NULL,
    expires INTEGER NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT signin_nonces_pkey PRIMARY KEY (nonce)
);

CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT NOT NULL,
    nonce TEXT,
    wallet TEXT NOT NULL,
    expires INTEGER NOT NULL,
    CONSTRAINT sessions_pkey PRIMARY KEY (token_hash)
);

CREATE TABLE IF NOT EXISTS jobs (
    id SERIAL,
    kind TEXT NOT NULL,
    agent_id INTEGER,
    priority INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'queued',
    run_after INTEGER NOT NULL,
    lease_until INTEGER,
    attempts INTEGER NOT NULL DEFAULT 0,
    payload TEXT,
    last_error TEXT,
    wallet TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    CONSTRAINT jobs_pkey PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS idx_jobs_due ON jobs (status, priority DESC, run_after);

CREATE TABLE IF NOT EXISTS waitlist (
    wallet TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    CONSTRAINT waitlist_pkey PRIMARY KEY (wallet)
);

CREATE TABLE IF NOT EXISTS rate_buckets (
    bucket_key TEXT NOT NULL,
    tokens DOUBLE PRECISION NOT NULL,
    updated_at INTEGER NOT NULL,
    CONSTRAINT rate_buckets_pkey PRIMARY KEY (bucket_key)
);

CREATE TABLE IF NOT EXISTS burn_totals (
    sink TEXT NOT NULL,
    amount TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    last_block INTEGER,
    CONSTRAINT burn_totals_pkey PRIMARY KEY (sink)
);
