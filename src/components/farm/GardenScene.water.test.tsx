import { fireEvent, render } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { createInitialState } from "@/game/logic";
import { GardenScene } from "./GardenScene";

beforeAll(() => {
  // jsdom lacks PointerEvent; MouseEvent carries clientX/Y and pointerId via init.
  if (!("PointerEvent" in window)) {
    class PE extends MouseEvent {
      pointerId: number;
      constructor(t: string, i: PointerEventInit = {}) {
        super(t, i);
        this.pointerId = i.pointerId ?? 1;
      }
    }
    Object.assign(window, { PointerEvent: PE });
  }
  // 1:1 mapping from client to viewBox space (viewBox origin -85,-155).
  SVGElement.prototype.getBoundingClientRect = function () {
    return {
      left: 0,
      top: 0,
      width: 970,
      height: 825,
      right: 970,
      bottom: 825,
      x: 0,
      y: 0,
    } as DOMRect;
  };
});

const setup = () => {
  const onStroke = vi.fn();
  const onShort = vi.fn();
  const { getByTestId } = render(
    <GardenScene state={createInitialState()} fx={null} watering={{ onStroke, onShort }} />,
  );
  return { zone: getByTestId("water-zone"), onStroke, onShort };
};
const at = (x: number, y = 300) => ({ clientX: x, clientY: y, pointerId: 1 });

describe("GardenScene watering tool visibility", () => {
  it("keeps one visible watering can while the water animation is active", () => {
    const { getByTestId, queryAllByTestId } = render(
      <GardenScene
        state={createInitialState()}
        fx={
          {
            key: "water-visibility-test",
            type: "water",
            water: { liters: 4, method: "can" },
          } as never
        }
      />,
    );

    const can = getByTestId("watering-can");
    expect(can).toBeVisible();
    expect(can).not.toHaveAttribute("opacity", "0");
    expect(queryAllByTestId("watering-can")).toHaveLength(1);
    expect(getByTestId("fx-water-can")).toBeInTheDocument();
    expect(getByTestId("fx-water-can").querySelector("g.fx-can")).toBeNull();
  });
});

describe("GardenScene watering gesture", () => {
  it("a long drag waters exactly once", () => {
    const { zone, onStroke, onShort } = setup();
    fireEvent.pointerDown(zone, at(300));
    for (let x = 320; x <= 500; x += 20) fireEvent.pointerMove(zone, at(x));
    fireEvent.pointerUp(zone, at(500));
    fireEvent.pointerUp(zone, at(500));
    expect(onStroke).toHaveBeenCalledTimes(1);
    expect(onShort).not.toHaveBeenCalled();
  });

  it("a tap or short move does not water", () => {
    const { zone, onStroke, onShort } = setup();
    fireEvent.pointerDown(zone, at(300));
    fireEvent.pointerUp(zone, at(300));
    fireEvent.pointerDown(zone, at(300));
    fireEvent.pointerMove(zone, at(380));
    fireEvent.pointerUp(zone, at(380));
    expect(onStroke).not.toHaveBeenCalled();
    expect(onShort).toHaveBeenCalledTimes(2);
  });

  it("pointerup alone extends the stroke and waters once", () => {
    const { zone, onStroke, onShort } = setup();
    fireEvent.pointerDown(zone, at(300));
    fireEvent.pointerUp(zone, at(450));
    expect(onStroke).toHaveBeenCalledTimes(1);
    expect(onShort).not.toHaveBeenCalled();
  });

  it("pointercancel does not water", () => {
    const { zone, onStroke, onShort } = setup();
    fireEvent.pointerDown(zone, at(300));
    for (let x = 320; x <= 500; x += 20) fireEvent.pointerMove(zone, at(x));
    fireEvent.pointerCancel(zone, at(500));
    fireEvent.pointerUp(zone, at(500));
    expect(onStroke).not.toHaveBeenCalled();
    expect(onShort).not.toHaveBeenCalled();
  });

  it("exposes the watering zone as a keyboard-operable control", () => {
    const { zone, onStroke, onShort } = setup();
    expect(zone).toHaveAttribute("role", "button");
    expect(zone).toHaveAttribute("tabindex", "0");
    expect(zone.closest("svg")).toHaveAttribute("role", "group");

    fireEvent.keyDown(zone, { key: "Enter" });
    fireEvent.keyDown(zone, { key: " " });
    fireEvent.keyDown(zone, { key: "ArrowRight" });
    fireEvent.keyDown(zone, { key: "Enter", repeat: true });

    expect(onStroke).toHaveBeenCalledTimes(2);
    expect(onShort).not.toHaveBeenCalled();
  });
});
