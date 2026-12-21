import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { GameState } from "@/game/logic";
import { FarmEnvironment } from "./FarmEnvironment";
import { GardenScene } from "./GardenScene";

vi.mock("./FarmEnvironment", () => ({
  FarmEnvironment: vi.fn(() => null),
}));

const state: GameState = {
  version: 1,
  crop: "radish",
  day: 1,
  stage: "loosened",
  weeds: false,
  moisture: 50,
  health: 100,
  daysInStage: 0,
  compost: 1,
  harvested: 0,
  harvests: 0,
  wateredToday: 0,
  testMode: false,
  lastYield: 0,
  log: [],
  nextId: 1,
};

function dispatchPointer(
  target: Element,
  type: "pointerdown" | "pointermove" | "pointerup",
  values: { pointerId: number; clientX: number; clientY: number },
) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.entries(values).forEach(([key, value]) => {
    Object.defineProperty(event, key, { configurable: true, value });
  });
  target.dispatchEvent(event);
}

describe("GardenScene watering performance", () => {
  it("updates the SVG trail without re-rendering the static farm environment", () => {
    const onStroke = vi.fn();
    const onShort = vi.fn();
    vi.mocked(FarmEnvironment).mockClear();

    const { container } = render(
      <GardenScene
        state={state}
        fx={null}
        watering={{ onStroke, onShort }}
      />,
    );

    const callsAfterMount = vi.mocked(FarmEnvironment).mock.calls.length;
    expect(callsAfterMount).toBe(2);

    const zone = container.querySelector('[data-testid="water-zone"]');
    const svg = container.querySelector("svg");
    const surface = svg?.parentElement;
    expect(zone).not.toBeNull();
    expect(surface).not.toBeNull();

    dispatchPointer(zone!, "pointerdown", { pointerId: 7, clientX: 10, clientY: 10 });
    dispatchPointer(surface!, "pointermove", { pointerId: 7, clientX: 60, clientY: 50 });

    const trails = Array.from(
      container.querySelectorAll('[data-testid="water-trail"] polyline'),
    );
    expect(trails).toHaveLength(2);
    expect(trails[0]?.getAttribute("points")).toBe("10,10 60,50");
    expect(trails[1]?.getAttribute("points")).toBe("10,10 60,50");

    dispatchPointer(surface!, "pointermove", { pointerId: 7, clientX: 150, clientY: 50 });

    expect(trails[0]?.getAttribute("points")).toBe("10,10 60,50 150,50");
    expect(vi.mocked(FarmEnvironment).mock.calls).toHaveLength(callsAfterMount);
    expect(onStroke).not.toHaveBeenCalled();
    expect(onShort).not.toHaveBeenCalled();

    dispatchPointer(surface!, "pointerup", { pointerId: 7, clientX: 150, clientY: 50 });

    expect(trails[0]?.getAttribute("points")).toBe("");
    expect(trails[1]?.getAttribute("points")).toBe("");
    expect(onStroke).toHaveBeenCalledTimes(1);
    expect(onShort).not.toHaveBeenCalled();
    expect(vi.mocked(FarmEnvironment).mock.calls).toHaveLength(callsAfterMount);
  });

  it("keeps only the latest 80 points in the displayed trail", () => {
    const { container } = render(
      <GardenScene
        state={state}
        fx={null}
        watering={{ onStroke: vi.fn(), onShort: vi.fn() }}
      />,
    );
    const zone = container.querySelector('[data-testid="water-zone"]');
    const surface = container.querySelector("svg")?.parentElement;
    expect(zone).not.toBeNull();
    expect(surface).not.toBeNull();

    dispatchPointer(zone!, "pointerdown", { pointerId: 3, clientX: 0, clientY: 0 });
    for (let i = 1; i <= 85; i += 1) {
      dispatchPointer(surface!, "pointermove", {
        pointerId: 3,
        clientX: i * 2,
        clientY: i,
      });
    }

    const points = container
      .querySelector('[data-testid="water-trail"] polyline')
      ?.getAttribute("points")
      ?.split(" ");
    expect(points).toHaveLength(80);
    expect(points?.[0]).toBe("12,6");
    expect(points?.[79]).toBe("170,85");
  });
});
