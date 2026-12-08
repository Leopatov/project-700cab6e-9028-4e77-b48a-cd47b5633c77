import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { CropId, Stage } from "@/game/logic";
import { CropGuide } from "./CropGuide";

const growthStages: {
  crop: CropId;
  stage: Stage;
  label: string;
  duration: string;
}[] = [
  { crop: "radish", stage: "sown", label: "Посев", duration: "2 игровых дня" },
  { crop: "radish", stage: "sprout", label: "Росток", duration: "3 игровых дня" },
  { crop: "radish", stage: "leaves", label: "Листья", duration: "3 игровых дня" },
  { crop: "radish", stage: "root", label: "Корнеплод", duration: "3 игровых дня" },
  { crop: "radish", stage: "mature", label: "Зрелый редис", duration: "Урожай" },
  { crop: "carrot", stage: "sown", label: "Посев", duration: "3 игровых дня" },
  { crop: "carrot", stage: "sprout", label: "Нитевидные всходы", duration: "4 игровых дня" },
  { crop: "carrot", stage: "leaves", label: "Перистая ботва", duration: "4 игровых дня" },
  { crop: "carrot", stage: "root", label: "Оранжевые плечики", duration: "4 игровых дня" },
  { crop: "carrot", stage: "mature", label: "Зрелая морковь", duration: "Урожай" },
];

function growthList(crop: CropId) {
  return screen.getByRole("list", {
    name: `Стадии роста: ${crop === "radish" ? "редис" : "морковь"}`,
  });
}

describe("stage-aware crop guide", () => {
  it("shows radish timing and care thresholds before planting", () => {
    render(<CropGuide crop="radish" stage="composted" />);

    expect(screen.getByRole("heading", { name: "Перед посевом" })).toBeInTheDocument();
    expect(
      screen.getByText("Весь цикл: 11 игровых дней. Зрелость наступает после стадии корнеплода."),
    ).toBeInTheDocument();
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

    expect(
      screen.getByText("Весь цикл: 15 игровых дней. Зрелость наступает после стадии корнеплода."),
    ).toBeInTheDocument();
    expect(screen.getByText("~2–4 месяца")).toBeInTheDocument();
    expect(screen.getByText("32–68%")).toBeInTheDocument();
    expect(screen.getByText("−9 здоровья/день")).toBeInTheDocument();
    expect(screen.getByText("0,6–1,3 см")).toBeInTheDocument();
    expect(screen.getByText("5–7,5 см между растениями")).toBeInTheDocument();
  });

  it.each([
    {
      crop: "radish" as const,
      labels: ["Посев", "Росток", "Листья", "Корнеплод", "Зрелый редис"],
      durations: ["2 игровых дня", "3 игровых дня", "3 игровых дня", "3 игровых дня", "Урожай"],
    },
    {
      crop: "carrot" as const,
      labels: [
        "Посев",
        "Нитевидные всходы",
        "Перистая ботва",
        "Оранжевые плечики",
        "Зрелая морковь",
      ],
      durations: ["3 игровых дня", "4 игровых дня", "4 игровых дня", "4 игровых дня", "Урожай"],
    },
  ])("shows every $crop stage as a forecast before sowing", ({ crop, labels, durations }) => {
    render(<CropGuide crop={crop} stage="composted" />);

    expect(screen.getByText("Прогноз")).toBeInTheDocument();
    const items = within(growthList(crop)).getAllByRole("listitem");
    expect(items).toHaveLength(5);
    items.forEach((item, index) => {
      expect(within(item).getByText(labels[index]!)).toBeInTheDocument();
      expect(within(item).getByText(durations[index]!)).toBeInTheDocument();
      expect(item).not.toHaveAttribute("aria-current");
      expect(within(item).queryByText("Сейчас")).not.toBeInTheDocument();
    });
  });

  it.each(growthStages)(
    "highlights only $stage for $crop and keeps its exact duration",
    ({ crop, stage, label, duration }) => {
      render(<CropGuide crop={crop} stage={stage} />);

      const items = within(growthList(crop)).getAllByRole("listitem");
      const current = items.filter((item) => item.getAttribute("aria-current") === "step");
      expect(current).toHaveLength(1);
      expect(within(current[0]!).getByText(label)).toBeInTheDocument();
      expect(within(current[0]!).getByText(duration)).toBeInTheDocument();
      expect(within(current[0]!).getByText("Сейчас")).toBeInTheDocument();
      expect(screen.queryByText("Прогноз")).not.toBeInTheDocument();
    },
  );

  it("leaves the completed cycle without a current stage after harvest", () => {
    render(<CropGuide crop="carrot" stage="harvested" />);

    const items = within(growthList("carrot")).getAllByRole("listitem");
    expect(items).toHaveLength(5);
    items.forEach((item) => expect(item).not.toHaveAttribute("aria-current"));
    expect(screen.queryByText("Сейчас")).not.toBeInTheDocument();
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
