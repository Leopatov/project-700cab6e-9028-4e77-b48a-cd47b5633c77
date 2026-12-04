import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CropIllustration, type CropIllustrationId } from "./CropIllustration";

const CROPS: CropIllustrationId[] = [
  "radish",
  "lettuce",
  "green-onion",
  "cucumber",
  "tomato",
  "carrot",
];

describe("crop illustrations", () => {
  it.each(CROPS)("renders a unified botanical illustration for %s", (crop) => {
    const { container } = render(<CropIllustration crop={crop} />);
    const illustration = container.querySelector("svg");
    const backdrop = illustration?.querySelector("circle");

    expect(illustration).toHaveAttribute("data-crop", crop);
    expect(illustration).toHaveAttribute("viewBox", "0 0 112 112");
    expect(illustration).toHaveAttribute("aria-label");
    expect(backdrop).toHaveAttribute("cx", "56");
    expect(backdrop).toHaveAttribute("cy", "55");
    expect(backdrop).toHaveAttribute("r", "49");
    expect(illustration?.querySelector("ellipse")).toHaveAttribute("cy", "96");
    expect(illustration?.querySelectorAll("path").length).toBeGreaterThan(2);
  });
});
