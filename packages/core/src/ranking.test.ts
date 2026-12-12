import { describe, expect, it } from "vitest";
import { translateSqlPlaceholders } from "./db";
import { leaderboardStatement, nameHitsBlocklist, publicPayload, visibilityCte } from "./ranking";

describe("leaderboard blocklist", () => {
  it("hides english, indonesian, and spanish slurs and keeps ordinary names", () => {
    for (const name of ["ass", "Ass", "big ass", "jembut", "Jembut King", "coño", "Puta", "jackass", "motherfucker"]) {
      expect(nameHitsBlocklist(name), name).toBe(true);
    }
    for (const name of ["class", "pass", "assets", "assistant", "amputation", "Assassin", "Massachusetts", "Classic Agent"]) {
      expect(nameHitsBlocklist(name), name).toBe(false);
    }
  });

  it("keeps question marks inside the ranking SQL quoted", () => {
    const all = leaderboardStatement("agent_id, agent_uri, last_probed_at", "all");
    expect(translateSqlPlaceholders(all)).toBe(all);
    expect(all).toContain("check_count DESC");
    expect(all).toContain("host_rn <= 3");
    expect(all).toContain("template_rn <= 3");
    expect(all).toContain("profane = 0");
    expect(all).toContain("jembut");
    const week = leaderboardStatement("agent_id", "week");
    expect(translateSqlPlaceholders(week)).toContain("last_probed_at >= $1");
    expect(translateSqlPlaceholders(week).match(/\$\d+/g)).toEqual(["$1"]);
    expect(translateSqlPlaceholders(visibilityCte())).toBe(visibilityCte());
  });
});

describe("public payloads", () => {
  it("drops services_json and request headers at any depth", () => {
    const clean = publicPayload({
      agent_id: 1,
      services_json: "{\"requestHeaders\":{}}",
      measurements: { userAgent: "Valid8", requestHeaders: { accept: "*/*" }, services: [{ endpoint: "https://example.com" }] },
    });
    expect(clean).toEqual({
      agent_id: 1,
      measurements: { userAgent: "Valid8", services: [{ endpoint: "https://example.com" }] },
    });
    expect(JSON.stringify(clean)).not.toContain("requestHeaders");
    expect(JSON.stringify(clean)).not.toContain("services_json");
  });
});
