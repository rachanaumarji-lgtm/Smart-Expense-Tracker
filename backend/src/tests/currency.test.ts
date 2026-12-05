import { describe, it, expect } from "vitest";

import {
  convertToBaseCurrency,
} from "../utils/currency";

describe("Currency conversion", () => {
  it("converts foreign currency correctly", () => {
    const result =
      convertToBaseCurrency("100", "83.5");

    expect(result.toFixed(4))
      .toBe("8350.0000");
  });

  it("handles same-currency conversion", () => {
    const result =
      convertToBaseCurrency("500", "1");

    expect(result.toFixed(4))
      .toBe("500.0000");
  });

  it("rejects negative amounts", () => {
    expect(() =>
      convertToBaseCurrency("-100", "83.5")
    ).toThrow();
  });

  it("rejects zero exchange rates", () => {
    expect(() =>
      convertToBaseCurrency("100", "0")
    ).toThrow();
  });

  it("maintains decimal precision", () => {
    const result =
      convertToBaseCurrency("0.1", "0.2");

    expect(result.toFixed(4))
      .toBe("0.0200");
  });
});