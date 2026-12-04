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
  it.each(CROPS)("renders a distinct illustration for %s", (crop) => {
    const { container } = render(<CropIllustration crop={crop} />);
    const illustration = container.querySelector("svg");

    expect(illustration).toHaveAttribute("data-crop", crop);
    expect(illustration).toHaveAttribute("viewBox", "0 0 112 112");
    expect(illustration?.querySelectorAll("path").length).toBeGreaterThan(4);
  });
});
