CREATE TABLE IF NOT EXISTS schema_migrations (
  id TEXT PRIMARY KEY,
  applied_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS agents (
  agent_id INTEGER PRIMARY KEY,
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
  uptime_7d REAL,
  founding INTEGER NOT NULL DEFAULT 0,
  founding_rank INTEGER,
  founding_at INTEGER,
  onchain_tx TEXT,
  onchain_at INTEGER,
  opt_out INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_agents_leaderboard
  ON agents (score DESC, uptime_7d DESC, latency_ms ASC);
CREATE INDEX IF NOT EXISTS idx_agents_host ON agents (uri_host);
CREATE INDEX IF NOT EXISTS idx_agents_status ON agents (reg_status, last_probed_at);
CREATE INDEX IF NOT EXISTS idx_agents_founding ON agents (founding, founding_rank);

CREATE TABLE IF NOT EXISTS probes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id INTEGER NOT NULL,
  probed_at INTEGER NOT NULL,
  ok INTEGER NOT NULL DEFAULT 0,
  latency_ms INTEGER,
  status_code INTEGER,
  protocol TEXT,
  measurements_json TEXT,
  error TEXT
);
CREATE INDEX IF NOT EXISTS idx_probes_agent_time ON probes (agent_id, probed_at);

CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id INTEGER NOT NULL,
  probed_at INTEGER NOT NULL,
  score INTEGER NOT NULL,
  status_label TEXT,
  breakdown_json TEXT NOT NULL,
  response_hash TEXT NOT NULL,
  rubric TEXT NOT NULL DEFAULT 'rubric-v1'
);
CREATE INDEX IF NOT EXISTS idx_scores_agent_time ON scores (agent_id, probed_at DESC);
CREATE INDEX IF NOT EXISTS idx_scores_hash ON scores (response_hash);

CREATE TABLE IF NOT EXISTS evidence (
  response_hash TEXT PRIMARY KEY,
  body_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS chain_writes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tx_hash TEXT,
  block INTEGER,
  agent_ids TEXT,
  status TEXT NOT NULL,
  error TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS api_keys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  wallet TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  last_used INTEGER,
  tier_cached INTEGER
);
CREATE INDEX IF NOT EXISTS idx_api_keys_wallet ON api_keys (wallet);

CREATE TABLE IF NOT EXISTS credits (
  wallet TEXT PRIMARY KEY,
  balance INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_free (
  wallet TEXT NOT NULL,
  day TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (wallet, day)
);

CREATE TABLE IF NOT EXISTS burns (
  tx_hash TEXT PRIMARY KEY,
  wallet TEXT NOT NULL,
  amount TEXT NOT NULL,
  agent_id INTEGER,
  credited INTEGER NOT NULL,
  block INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  wallet TEXT NOT NULL,
  agent_id INTEGER NOT NULL,
  kind TEXT NOT NULL,
  webhook_url TEXT,
  secret_hash TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_alerts_wallet ON alerts (wallet, active);

CREATE TABLE IF NOT EXISTS alert_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  alert_id INTEGER NOT NULL,
  agent_id INTEGER NOT NULL,
  kind TEXT NOT NULL,
  payload TEXT,
  sent_at INTEGER,
  status TEXT
);

CREATE TABLE IF NOT EXISTS holders (
  wallet TEXT PRIMARY KEY,
  first_receive_block INTEGER,
  first_receive_ts INTEGER,
  first_log_index INTEGER,
  first_rank INTEGER,
  last_balance TEXT,
  last_checked INTEGER
);

CREATE TABLE IF NOT EXISTS signin_nonces (
  nonce TEXT PRIMARY KEY,
  expires INTEGER NOT NULL,
  used INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  nonce TEXT,
  wallet TEXT NOT NULL,
  expires INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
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
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_jobs_due ON jobs (status, priority DESC, run_after);

CREATE TABLE IF NOT EXISTS waitlist (
  wallet TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_buckets (
  bucket_key TEXT PRIMARY KEY,
  tokens REAL NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS burn_totals (
  sink TEXT PRIMARY KEY,
  amount TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  last_block INTEGER
);
