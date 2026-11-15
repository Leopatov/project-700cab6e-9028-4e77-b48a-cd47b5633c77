import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CropGuide } from "./CropGuide";

describe("pre-sowing crop guide", () => {
  it("shows radish timing and care thresholds before planting", () => {
    render(<CropGuide crop="radish" />);

    expect(screen.getByRole("heading", { name: "Перед посевом" })).toBeInTheDocument();
    expect(screen.getByText("~11 игровых дней")).toBeInTheDocument();
    expect(screen.getByText("~3–5 недель")).toBeInTheDocument();
    expect(screen.getByText("40–75%")).toBeInTheDocument();
    expect(screen.getByText("−5 здоровья/день")).toBeInTheDocument();
  });

  it("updates all crop guidance when carrot is selected", () => {
    const { rerender } = render(<CropGuide crop="radish" />);

    rerender(<CropGuide crop="carrot" />);

    expect(screen.getByText("~15 игровых дней")).toBeInTheDocument();
    expect(screen.getByText("~2–4 месяца")).toBeInTheDocument();
    expect(screen.getByText("32–68%")).toBeInTheDocument();
    expect(screen.getByText("−9 здоровья/день")).toBeInTheDocument();
  });
});
