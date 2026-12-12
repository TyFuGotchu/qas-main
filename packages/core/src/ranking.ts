/**
 * Public ranking rules for Valid8. Postgres only.
 * Exact card URI or endpoint duplicates keep the oldest id.
 * Leaderboard rows also drop profane names and keep at most three agents
 * per hosting domain and per shared card template.
 */

export const PROFANITY_WORDS = [
  "motherfuckers",
  "motherfucker",
  "cocksucker",
  "gilipollas",
  "hijueputa",
  "bullshit",
  "dickhead",
  "assholes",
  "asshole",
  "bastards",
  "bollocks",
  "chingada",
  "chingado",
  "cojones",
  "faggots",
  "faggot",
  "fucking",
  "jackass",
  "maricón",
  "maricon",
  "niggers",
  "nigger",
  "pendejo",
  "pendejos",
  "shithead",
  "whores",
  "asshat",
  "badass",
  "bajingan",
  "bangsat",
  "bastard",
  "brengsek",
  "cabrones",
  "cabrón",
  "cabron",
  "chingar",
  "dumbass",
  "fucked",
  "fucker",
  "goblok",
  "jembut",
  "kampret",
  "kontol",
  "memek",
  "mierda",
  "ngentot",
  "niggas",
  "nigga",
  "pollas",
  "putas",
  "putos",
  "pussies",
  "retard",
  "retarded",
  "wanker",
  "zorras",
  "anjing",
  "bitch",
  "chinga",
  "coños",
  "coño",
  "joder",
  "kimak",
  "pecun",
  "polla",
  "pussy",
  "shit",
  "slut",
  "whore",
  "zorra",
  "ass",
  "asu",
  "cock",
  "cunt",
  "dick",
  "fag",
  "fuck",
  "piss",
  "puki",
  "puta",
  "puto",
  "verga",
  "wank",
].sort((left, right) => right.length - left.length || left.localeCompare(right));

const NAME_BLOCK = new RegExp(
  `(^|[^\\p{L}\\p{N}_])(?:${PROFANITY_WORDS.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})([^\\p{L}\\p{N}_]|$)`,
  "iu"
);

export function nameHitsBlocklist(name: string): boolean {
  return NAME_BLOCK.test(name);
}

export function profanitySqlPattern(): string {
  return `(^|[^[:alnum:]_])(${PROFANITY_WORDS.join("|")})([^[:alnum:]_]|$)`;
}

export const CANONICAL_PREDICATE = "uri_rn = 1 AND ep_rn = 1";
/** Scored public rows. `profane` exists only on the visibility CTE (`canon`). */
export const SCORED_PREDICATE = `${CANONICAL_PREDICATE} AND reg_status <> 'junk' AND score IS NOT NULL AND profane = 0`;

const RANK_ORDER =
  "score DESC NULLS LAST, check_count DESC, uptime_7d DESC NULLS LAST, latency_ms ASC NULLS LAST, agent_id ASC";

const TEMPLATE_KEY_SQL = `CASE
  WHEN description IS NULL OR btrim(description) = '' THEN 'id:' || agent_id::text
  ELSE COALESCE(
    NULLIF(
      btrim(
        CASE
          WHEN name IS NULL OR char_length(btrim(name)) < 4 THEN lower(description)
          ELSE replace(lower(description), lower(btrim(name)), ' ')
        END
      ),
      ''
    ),
    'id:' || agent_id::text
  )
END`;

function visibilityBody(): string {
  const pattern = profanitySqlPattern().replace(/'/g, "''");
  return `base AS (
    SELECT
      agents.*,
      CASE
        WHEN agent_uri IS NULL OR btrim(agent_uri) = '' THEN 'id:' || agent_id::text
        ELSE regexp_replace(lower(btrim(agent_uri)), '/+$', '')
      END AS uri_key,
      CASE
        WHEN services_json IS NULL OR btrim(services_json) = '' THEN 'id:' || agent_id::text
        ELSE COALESCE(
          NULLIF(
            regexp_replace(
              lower(btrim((regexp_match(services_json, '"endpoint"[[:space:]]*:[[:space:]]*"([^"\\\\]+)"'))[1])),
              '/+$',
              ''
            ),
            ''
          ),
          'id:' || agent_id::text
        )
      END AS endpoint_key,
      CASE
        WHEN protocols IS NULL OR btrim(protocols) = '' THEN 0
        ELSE cardinality(regexp_split_to_array(btrim(protocols), '[,[:space:]]+'))
      END AS check_count,
      CASE WHEN COALESCE(name, '') ~* '${pattern}' THEN 1 ELSE 0 END AS profane
    FROM agents
  ),
  canon AS (
    SELECT
      base.*,
      ROW_NUMBER() OVER (PARTITION BY uri_key ORDER BY agent_id ASC) AS uri_rn,
      ROW_NUMBER() OVER (PARTITION BY endpoint_key ORDER BY agent_id ASC) AS ep_rn
    FROM base
  )`;
}

export function visibilityCte(): string {
  return `WITH ${visibilityBody()}`;
}

export function leaderboardStatement(columns: string, kind: "all" | "week" | "newest"): string {
  const week = kind === "week" ? " AND last_probed_at >= ?" : "";
  const order = kind === "newest" ? "last_probed_at DESC NULLS LAST, agent_id ASC" : RANK_ORDER;
  return `WITH ${visibilityBody()},
  eligible AS (
    SELECT
      canon.*,
      CASE
        WHEN uri_host IS NULL OR btrim(uri_host) = '' THEN 'id:' || agent_id::text
        ELSE lower(btrim(uri_host))
      END AS host_key,
      ${TEMPLATE_KEY_SQL} AS template_key
    FROM canon
    WHERE ${SCORED_PREDICATE} AND profane = 0${week}
  ),
  capped AS (
    SELECT
      eligible.*,
      ROW_NUMBER() OVER (PARTITION BY host_key ORDER BY ${RANK_ORDER}) AS host_rn,
      ROW_NUMBER() OVER (PARTITION BY template_key ORDER BY ${RANK_ORDER}) AS template_rn
    FROM eligible
  )
  SELECT ${columns}
  FROM capped
  WHERE host_rn <= 3 AND template_rn <= 3
  ORDER BY ${order}
  LIMIT 100`;
}

function hiddenPublicKey(key: string): boolean {
  return key === "services_json" || /header/i.test(key);
}

export function publicPayload<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item) => publicPayload(item)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      if (hiddenPublicKey(key)) continue;
      out[key] = publicPayload(child);
    }
    return out as T;
  }
  return value;
}
