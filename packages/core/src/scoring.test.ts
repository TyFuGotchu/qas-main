import { describe, expect, it } from "vitest";
import {
  consistencyPoints,
  isPlaceholderText,
  latencyPoints,
  median,
  nameAndDescriptionOk,
  parseRegistration,
  protocolPoints,
  scoreAgent,
  statusLabel,
  REGISTRATION_TYPE,
  type ScoreInput,
} from "./scoring";

function base(overrides: Partial<ScoreInput> = {}): ScoreInput {
  return {
    registrationResolved: true,
    registrationJsonValid: true,
    eipFieldsOk: true,
    nameDescriptionOk: true,
    hasHttpEndpoint: true,
    liveness: "up",
    protocol: "mcp",
    domainVerified: true,
    latencyMs: 100,
    historyLiveness: [true, true, true, true],
    ...overrides,
  };
}

describe("rubric-v1", () => {
  it("scores a fully healthy MCP agent at 100", () => {
    const result = scoreAgent(base());
    expect(result.score).toBe(100);
    expect(result.status).toBe("Healthy");
    expect(result.breakdown).toMatchObject({
      registration: 15,
      endpoint: 5,
      liveness: 25,
      protocol: 25,
      domain: 10,
      latency: 10,
      consistency: 10,
      caps_applied: [],
      insufficient_history: false,
    });
  });

  it("splits registration points", () => {
    expect(scoreAgent(base({ registrationResolved: false, registrationJsonValid: false, eipFieldsOk: false, nameDescriptionOk: false })).breakdown.registration).toBe(0);
    expect(scoreAgent(base({ registrationJsonValid: false, eipFieldsOk: false, nameDescriptionOk: false })).breakdown.registration).toBe(5);
    expect(scoreAgent(base({ eipFieldsOk: false, nameDescriptionOk: false })).breakdown.registration).toBe(8);
    expect(scoreAgent(base({ nameDescriptionOk: false })).breakdown.registration).toBe(12);
  });

  it("caps the total at 15 when the registration file does not resolve", () => {
    const result = scoreAgent(base({ registrationResolved: false, registrationJsonValid: false, eipFieldsOk: false, nameDescriptionOk: false }));
    expect(result.score).toBe(15);
    expect(result.breakdown.caps_applied).toContain("registration_unresolved_cap_15");
  });

  it("caps the total at 40 when no endpoint is live", () => {
    const result = scoreAgent(base({ liveness: "down" }));
    expect(result.breakdown.liveness).toBe(0);
    expect(result.breakdown.protocol).toBe(25);
    expect(result.score).toBe(40);
    expect(result.breakdown.caps_applied).toContain("no_live_endpoint_cap_40");
  });

  it("awards 12 for a gated live host and still caps at 40", () => {
    const result = scoreAgent(base({ liveness: "gated", protocol: "none" }));
    expect(result.breakdown.liveness).toBe(12);
    expect(result.score).toBeLessThanOrEqual(40);
  });

  it("takes the protocol max, not a sum", () => {
    expect(protocolPoints("mcp")).toBe(25);
    expect(protocolPoints("a2a")).toBe(25);
    expect(protocolPoints("openapi")).toBe(18);
    expect(protocolPoints("web")).toBe(8);
    expect(protocolPoints("none")).toBe(0);
    expect(scoreAgent(base({ protocol: "web" })).breakdown.protocol).toBe(8);
  });

  it("scores latency buckets on the boundary", () => {
    expect(latencyPoints(null)).toBe(0);
    expect(latencyPoints(800)).toBe(10);
    expect(latencyPoints(801)).toBe(6);
    expect(latencyPoints(2500)).toBe(6);
    expect(latencyPoints(2501)).toBe(2);
    expect(latencyPoints(8000)).toBe(2);
    expect(latencyPoints(8001)).toBe(0);
  });

  it("uses a neutral consistency score until three probes exist", () => {
    expect(consistencyPoints([])).toEqual({ points: 5, insufficient: true });
    expect(consistencyPoints([true, false])).toEqual({ points: 5, insufficient: true });
    expect(consistencyPoints([true, true, false])).toEqual({ points: 7, insufficient: false });
    expect(consistencyPoints([false, false, false])).toEqual({ points: 0, insufficient: false });
    const result = scoreAgent(base({ historyLiveness: [] }));
    expect(result.breakdown.insufficient_history).toBe(true);
    expect(result.breakdown.consistency).toBe(5);
    expect(result.score).toBe(95);
  });

  it("labels status bands and forces junk to zero", () => {
    expect(statusLabel(80)).toBe("Healthy");
    expect(statusLabel(79)).toBe("Degraded");
    expect(statusLabel(50)).toBe("Degraded");
    expect(statusLabel(49)).toBe("Poor");
    expect(statusLabel(1)).toBe("Poor");
    expect(statusLabel(0)).toBe("Unreachable");
    const junk = scoreAgent(base({ junk: true }));
    expect(junk.score).toBe(0);
    expect(junk.status).toBe("Unreachable");
    expect(junk.breakdown.caps_applied).toContain("junk");
  });

  it("rejects placeholder names", () => {
    expect(isPlaceholderText("")).toBe(true);
    expect(isPlaceholderText("A")).toBe(true);
    expect(isPlaceholderText("Placeholder")).toBe(true);
    expect(nameAndDescriptionOk("Acme Router", "Routes tasks on Base")).toBe(true);
    expect(nameAndDescriptionOk("agent", "Routes tasks on Base")).toBe(false);
  });

  it("parses an EIP registration and ignores broken services", () => {
    const parsed = parseRegistration({
      type: REGISTRATION_TYPE,
      name: "Router",
      description: "A real agent",
      services: [{ name: "MCP", endpoint: "https://example.com/mcp" }, { name: "nope" }],
      x402Support: true,
    });
    expect(parsed.eipFieldsOk).toBe(true);
    expect(parsed.services).toHaveLength(1);
    expect(parsed.x402).toBe(true);
    expect(parseRegistration({ type: "other", name: "Router", description: "A real agent", services: [] }).eipFieldsOk).toBe(false);
  });

  it("computes an odd and even median", () => {
    expect(median([30, 10, 20])).toBe(20);
    expect(median([10, 20])).toBe(15);
    expect(median([])).toBeNull();
  });
});
