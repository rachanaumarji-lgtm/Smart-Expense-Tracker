import { describe, it, expect } from "vitest";
import { formatCurrency } from "../utils/format";

describe("Currency formatting", () => {
  it("formats Indian rupees correctly", () => {
    const result = formatCurrency("1500", "INR");

    expect(result).toContain("₹");
    expect(result).toContain("1,500.00");
  });

  it("formats US dollars correctly", () => {
    const result = formatCurrency("100", "USD");

    expect(result).toContain("$");
    expect(result).toContain("100.00");
  });
});