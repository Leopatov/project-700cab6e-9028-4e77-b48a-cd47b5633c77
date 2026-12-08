import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CropGuide } from "./CropGuide";

describe("stage-aware crop guide", () => {
  it("shows radish timing and care thresholds before planting", () => {
    render(<CropGuide crop="radish" stage="composted" />);

    expect(screen.getByRole("heading", { name: "Перед посевом" })).toBeInTheDocument();
    expect(screen.getByText("~11 игровых дней")).toBeInTheDocument();
    expect(screen.getByText("~3–5 недель")).toBeInTheDocument();
    expect(screen.getByText("40–75%")).toBeInTheDocument();
    expect(screen.getByText("−5 здоровья/день")).toBeInTheDocument();
    expect(screen.getByText("0,6–1,3 см")).toBeInTheDocument();
    expect(screen.getByText("5–7,5 см между растениями")).toBeInTheDocument();
    const plantingMap = screen.getByRole("img", {
      name: "18 игровых посадочных мест: 3 ряда по 6",
    });
    expect(plantingMap.querySelectorAll("span")).toHaveLength(18);
  });

  it("updates all crop guidance when carrot is selected", () => {
    render(<CropGuide crop="carrot" stage="composted" />);

    expect(screen.getByText("~15 игровых дней")).toBeInTheDocument();
    expect(screen.getByText("~2–4 месяца")).toBeInTheDocument();
    expect(screen.getByText("32–68%")).toBeInTheDocument();
    expect(screen.getByText("−9 здоровья/день")).toBeInTheDocument();
    expect(screen.getByText("0,6–1,3 см")).toBeInTheDocument();
    expect(screen.getByText("5–7,5 см между растениями")).toBeInTheDocument();
  });

  it("hides sowing-only measurements and the planting map once seeds are planted", () => {
    const { rerender } = render(<CropGuide crop="radish" stage="composted" />);
    expect(
      screen.getByRole("img", { name: "18 игровых посадочных мест: 3 ряда по 6" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Глубина посева")).toBeInTheDocument();

    rerender(<CropGuide crop="radish" stage="sown" />);
    expect(screen.queryByText("Глубина посева")).not.toBeInTheDocument();
    expect(screen.queryByText("После прореживания")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("img", { name: "18 игровых посадочных мест: 3 ряда по 6" }),
    ).not.toBeInTheDocument();
  });

  it("changes the guide heading after sowing and after harvest", () => {
    const { rerender } = render(<CropGuide crop="radish" stage="composted" />);
    expect(screen.getByRole("heading", { name: "Перед посевом" })).toBeInTheDocument();

    rerender(<CropGuide crop="radish" stage="sown" />);
    expect(screen.getByRole("heading", { name: "Уход за культурой" })).toBeInTheDocument();

    rerender(<CropGuide crop="radish" stage="sprout" />);
    expect(screen.getByRole("heading", { name: "Уход за культурой" })).toBeInTheDocument();

    rerender(<CropGuide crop="radish" stage="harvested" />);
    expect(screen.getByRole("heading", { name: "О культуре" })).toBeInTheDocument();
  });
});
