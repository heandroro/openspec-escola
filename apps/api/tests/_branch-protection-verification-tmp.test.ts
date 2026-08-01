import { describe, expect, it } from "vitest";

describe("branch protection verification (temporary)", () => {
  it("fails on purpose to confirm merge is blocked while CI is red", () => {
    expect(true).toBe(false);
  });
});
