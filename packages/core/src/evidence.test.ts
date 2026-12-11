import { describe, expect, it } from "vitest";
import { canonicalJson, responseHashOf } from "./evidence";
import { scoreAgent, type ScoreInput } from "./scoring";

describe("evidence hash", () => {
  it("is stable when keys are reordered and changes when the score changes", () => {
    const left = canonicalJson({ b: 1, a: { d: 2, c: [3, 1] } });
    const right = canonicalJson({ a: { c: [3, 1], d: 2 }, b: 1 });
    expect(left).toBe(right);
    expect(left).toBe('{"a":{"c":[3,1],"d":2},"b":1}');
    const input: ScoreInput = {
      registrationResolved: true,
      registrationJsonValid: true,
      eipFieldsOk: true,
      nameDescriptionOk: true,
      hasHttpEndpoint: true,
      liveness: "up",
      protocol: "web",
      domainVerified: false,
      latencyMs: 900,
      historyLiveness: [],
    };
    const scored = scoreAgent(input);
    const hash = responseHashOf({
      rubric: "rubric-v1",
      agentId: 7,
      agentURI: "https://example.com/agent.json",
      probedAt: 1_700_000_000,
      score: scored.score,
      breakdown: scored.breakdown,
      measurements: { status: 200 },
    });
    const again = responseHashOf({
      measurements: { status: 200 },
      breakdown: scored.breakdown,
      score: scored.score,
      probedAt: 1_700_000_000,
      agentURI: "https://example.com/agent.json",
      agentId: 7,
      rubric: "rubric-v1",
    });
    expect(hash).toBe(again);
    expect(hash.startsWith("0x")).toBe(true);
    expect(hash).not.toBe(
      responseHashOf({
        rubric: "rubric-v1",
        agentId: 8,
        agentURI: "https://example.com/agent.json",
        probedAt: 1_700_000_000,
        score: scored.score,
        breakdown: scored.breakdown,
        measurements: { status: 200 },
      })
    );
  });
});
