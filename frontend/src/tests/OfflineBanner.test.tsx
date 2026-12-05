import {
  describe,
  it,
  expect,
  vi,
  afterEach,
} from "vitest";

import {
  render,
  screen,
  act,
} from "@testing-library/react";

import OfflineBanner from "../components/OfflineBanner";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Offline banner", () => {
  it("shows a warning when offline", () => {
    vi.spyOn(navigator, "onLine", "get")
      .mockReturnValue(false);

    render(<OfflineBanner />);

    expect(
      screen.getByRole("status")
    ).toHaveTextContent("You are offline");
  });

  it("removes the warning after reconnecting", () => {
    vi.spyOn(navigator, "onLine", "get")
      .mockReturnValue(false);

    render(<OfflineBanner />);

    expect(
      screen.getByRole("status")
    ).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event("online"));
    });

    expect(
      screen.queryByRole("status")
    ).not.toBeInTheDocument();
  });
});