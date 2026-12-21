import { describe, expect, it } from "vitest";
import {
  generateHealthDeviceToken,
  hashHealthDeviceToken,
  hashesMatch,
  parseBearerAuthorization,
} from "./health-device-token";

describe("parseBearerAuthorization", () => {
  it("returns the token from a Bearer header", () => {
    expect(parseBearerAuthorization("Bearer dt_abc")).toBe("dt_abc");
  });

  it("returns null when missing", () => {
    expect(parseBearerAuthorization(null)).toBeNull();
    expect(parseBearerAuthorization(undefined)).toBeNull();
    expect(parseBearerAuthorization("")).toBeNull();
  });

  it("returns null when the scheme is not Bearer", () => {
    expect(parseBearerAuthorization("Basic xyz")).toBeNull();
    expect(parseBearerAuthorization("Bearer")).toBeNull();
    expect(parseBearerAuthorization("Bearer   ")).toBeNull();
  });
});

describe("hashHealthDeviceToken", () => {
  it("hashes the same token the same way", () => {
    const token = generateHealthDeviceToken();
    expect(token.startsWith("dt_")).toBe(true);
    const hash = hashHealthDeviceToken(token);
    expect(hash).toHaveLength(64);
    expect(hashesMatch(hash, hashHealthDeviceToken(token))).toBe(true);
  });

  it("does not match a different token", () => {
    const a = hashHealthDeviceToken("dt_one");
    const b = hashHealthDeviceToken("dt_two");
    expect(hashesMatch(a, b)).toBe(false);
  });

  it("does not match empty vs non-empty", () => {
    expect(hashesMatch("", hashHealthDeviceToken("dt_x"))).toBe(false);
  });
});
