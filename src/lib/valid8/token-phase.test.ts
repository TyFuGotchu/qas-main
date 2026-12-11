import { describe, expect, it } from "vitest";
import { tokenPhaseAt } from "./token-phase";

const ADDRESS = "0xB0056eD040Fe446e9800ef24fF0eaa13aD6261a2";
const LAUNCH = "2026-12-13T17:00:00Z";
const BEFORE = Date.parse("2026-12-11T12:00:00Z");
const AFTER = Date.parse("2026-12-13T17:00:00Z");

describe("tokenPhaseAt", () => {
  it("stays unset without an address", () => {
    expect(tokenPhaseAt("", LAUNCH, BEFORE)).toBe("unset");
    expect(tokenPhaseAt("  ", LAUNCH, AFTER)).toBe("unset");
  });

  it("is minted when the address is set and launch is still ahead", () => {
    expect(tokenPhaseAt(ADDRESS, LAUNCH, BEFORE)).toBe("minted");
    expect(tokenPhaseAt(ADDRESS, "", BEFORE)).toBe("minted");
  });

  it("is live at the launch instant", () => {
    expect(tokenPhaseAt(ADDRESS, LAUNCH, AFTER)).toBe("live");
    expect(tokenPhaseAt(ADDRESS, LAUNCH, AFTER + 1000)).toBe("live");
  });
});
