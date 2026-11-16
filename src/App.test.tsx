import { describe, expect, it } from "vitest";
import React from "react";
import { render } from "@testing-library/react";
import App from "./App";

describe("App", () => {
  it("renders without crashing", async () => {
    const { baseElement } = render(<App />);
    expect(baseElement).toBeDefined();
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
});
