import { describe, it, expect } from "vitest";

import {
  calculateNextRun,
} from "../utils/recurrence";

describe("Recurring transactions", () => {
  const timezone = "UTC";

  const start =
    new Date("2026-01-01T00:00:00.000Z");

  it("calculates daily recurrence", () => {
    const result = calculateNextRun(
      start, start, "DAILY", 1, timezone
    );

    expect(result.toISOString())
      .toBe("2026-01-02T00:00:00.000Z");
  });

  it("calculates weekly recurrence", () => {
    const result = calculateNextRun(
      start, start, "WEEKLY", 1, timezone
    );

    expect(result.toISOString())
      .toBe("2026-01-08T00:00:00.000Z");
  });

  it("handles shorter months", () => {
    const january =
      new Date("2026-01-31T00:00:00.000Z");

    const result = calculateNextRun(
      january, january, "MONTHLY", 1, timezone
    );

    expect(result.toISOString())
      .toBe("2026-02-28T00:00:00.000Z");
  });

  it("preserves the original monthly anchor", () => {
    const january =
      new Date("2026-01-31T00:00:00.000Z");

    const february =
      new Date("2026-02-28T00:00:00.000Z");

    const result = calculateNextRun(
      february, january, "MONTHLY", 1, timezone
    );

    expect(result.toISOString())
      .toBe("2026-03-31T00:00:00.000Z");
  });

  it("rejects invalid recurrence intervals", () => {
    expect(() =>
      calculateNextRun(
        start, start, "DAILY", 0, timezone
      )
    ).toThrow();
  });
});