import { describe, expect, it } from "vitest";
import { isBlockedIp, planRequest, portAllowed, type Resolver } from "./ssrf";

const publicResolver: Resolver = async () => ["1.1.1.1"];

describe("ssrf guard", () => {
  it("blocks non-http schemes, credentials, and closed ports", async () => {
    await expect(planRequest("file:///etc/passwd", publicResolver)).rejects.toThrow(/scheme/);
    await expect(planRequest("ftp://example.com/a", publicResolver)).rejects.toThrow(/scheme/);
    await expect(planRequest("https://user:pass@example.com/", publicResolver)).rejects.toThrow(/credentials/);
    await expect(planRequest("https://example.com:22/", publicResolver)).rejects.toThrow(/port/);
    await expect(planRequest("https://example.com:11211/", publicResolver)).rejects.toThrow(/port/);
    expect(portAllowed(443)).toBe(true);
    expect(portAllowed(3000)).toBe(true);
    expect(portAllowed(8443)).toBe(true);
    expect(portAllowed(3999)).toBe(true);
    expect(portAllowed(9000)).toBe(false);
  });

  it("blocks each private, link-local, CGNAT, loopback, and multicast range", () => {
    const blocked = [
      "127.0.0.1",
      "127.8.8.8",
      "10.1.2.3",
      "172.16.0.1",
      "172.31.255.255",
      "192.168.1.9",
      "169.254.169.254",
      "169.254.1.1",
      "100.64.0.1",
      "100.127.255.1",
      "0.0.0.0",
      "224.0.0.1",
      "240.0.0.1",
      "255.255.255.255",
      "::1",
      "fc00::1",
      "fd12:3456::1",
      "fe80::1",
      "ff02::1",
      "::",
      "::ffff:127.0.0.1",
      "::ffff:169.254.169.254",
    ];
    for (const ip of blocked) expect(isBlockedIp(ip), ip).toBe(true);
    expect(isBlockedIp("1.1.1.1")).toBe(false);
    expect(isBlockedIp("8.8.8.8")).toBe(false);
    expect(isBlockedIp("172.32.0.1")).toBe(false);
    expect(isBlockedIp("100.128.0.1")).toBe(false);
    expect(isBlockedIp("2606:4700:4700::1111")).toBe(false);
  });

  it("rejects a host when any resolved address is private", async () => {
    const resolver: Resolver = async () => ["1.1.1.1", "10.0.0.5"];
    await expect(planRequest("https://rebind.example/", resolver)).rejects.toThrow(/address/);
  });

  it("pins the first public address so a later rebinding lookup is ignored", async () => {
    let calls = 0;
    const resolver: Resolver = async () => {
      calls += 1;
      return calls === 1 ? ["8.8.8.8"] : ["127.0.0.1"];
    };
    const plan = await planRequest("https://example.com/mcp", resolver);
    expect(plan.pinnedIp).toBe("8.8.8.8");
    await expect(planRequest("https://example.com/mcp", resolver)).rejects.toThrow(/address/);
    expect(plan.pinnedIp).toBe("8.8.8.8");
  });

  it("allows the default https port and an IP literal that is public", async () => {
    const plan = await planRequest("https://1.1.1.1/health", publicResolver);
    expect(plan.port).toBe(443);
    expect(plan.pinnedIp).toBe("1.1.1.1");
    await expect(planRequest("http://169.254.169.254/latest", publicResolver)).rejects.toThrow(/address/);
  });
});
