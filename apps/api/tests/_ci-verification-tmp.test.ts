import { describe, expect, it } from "vitest";

describe("CI verification (temporary)", () => {
  it("fails on purpose to confirm the CI check reports failure", () => {
    expect(true).toBe(false);
  });
});
