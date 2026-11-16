import { expect, vi } from "vitest";
import matchers from "@testing-library/jest-dom/matchers";

expect.extend(matchers);

vi.mock("@capacitor/keyboard", () => ({
  Keyboard: {
    addListener: vi.fn(async () => ({ remove: vi.fn(async () => undefined) })),
  },
}));

// Mock matchmedia
window.matchMedia =
  window.matchMedia ||
  function () {
    return {
      matches: false,
      addListener: function () {},
      removeListener: function () {},
    };
  };
