import { readFileSync } from "node:fs";
import { fireEvent, render } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { createInitialState } from "@/game/logic";
import type { Fx } from "@/game/store";
import { GardenScene } from "./GardenScene";

let svgBounds = { left: 0, top: 0, width: 970, height: 825 };

beforeAll(() => {
  // jsdom lacks PointerEvent; MouseEvent carries client coordinates and the pointer fields used here.
  if (!("PointerEvent" in window)) {
    class PE extends MouseEvent {
      pointerId: number;
      pointerType: string;
      isPrimary: boolean;

      constructor(type: string, init: PointerEventInit = {}) {
        super(type, init);
        this.pointerId = init.pointerId ?? 1;
        this.pointerType = init.pointerType ?? "mouse";
        this.isPrimary = init.isPrimary ?? true;
      }
    }
    Object.assign(window, { PointerEvent: PE });
  }

  // The viewBox is 970×825; tests can change the CSS box to exercise meet letterboxing.
  SVGElement.prototype.getBoundingClientRect = function () {
    const { left, top, width, height } = svgBounds;
    return {
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
    } as DOMRect;
  };
});

const setup = (bounds = { left: 0, top: 0, width: 970, height: 825 }) => {
  svgBounds = bounds;
  const onStroke = vi.fn();
  const onShort = vi.fn();
  const { getByTestId, rerender } = render(
    <GardenScene state={createInitialState()} fx={null} watering={{ onStroke, onShort }} />,
  );
  const zone = getByTestId("water-zone");
  const svg = zone.closest("svg") as SVGSVGElement;
  const gestureSurface = svg.parentElement as HTMLDivElement;
  const captured = new Set<number>();
  const setPointerCapture = vi.fn((id: number) => {
    captured.add(id);
  });
  const hasPointerCapture = vi.fn((id: number) => captured.has(id));
  const releasePointerCapture = vi.fn((id: number) => {
    captured.delete(id);
  });

  // jsdom does not implement native pointer capture; model the HTML gesture-surface contract.
  Object.defineProperties(gestureSurface, {
    setPointerCapture: { configurable: true, value: setPointerCapture },
    hasPointerCapture: { configurable: true, value: hasPointerCapture },
    releasePointerCapture: { configurable: true, value: releasePointerCapture },
  });

  return {
    zone,
    svg,
    gestureSurface,
    captured,
    setPointerCapture,
    releasePointerCapture,
    onStroke,
    onShort,
    getByTestId,
    rerender,
  };
};

const at = (x: number, y = 300, pointerType = "touch"): PointerEventInit => ({
  clientX: x,
  clientY: y,
  pointerId: 1,
  pointerType,
  isPrimary: true,
});

describe("GardenScene watering tool visibility", () => {
  it("keeps one visible watering can and connects the stream to its spout", () => {
    const waterFx: Fx = {
      type: "water",
      key: 99,
      water: { liters: 4, method: "can" },
    };
    const { container, getByTestId } = render(
      <GardenScene state={createInitialState()} fx={waterFx} />,
    );

    const can = getByTestId("watering-can");
    expect(can).toBeInTheDocument();
    expect(can).not.toHaveAttribute("opacity", "0");
    expect(container.querySelectorAll('[data-testid="watering-can"]')).toHaveLength(1);

    const effect = getByTestId("fx-water-can");
    expect(effect).toBeInTheDocument();
    expect(effect.querySelector(".fx-can")).toBeNull();
    expect(effect.querySelector(".fx-fall")?.getAttribute("d")).toContain("M759 375");

    const tilt = getByTestId("watering-can-tilt");
    expect(tilt).toHaveClass("watering-can-pouring");
    expect(tilt.querySelector("path")).not.toBeNull();
  });

  it("tilts the same can only for the watering-can method and respects reduced motion", () => {
    const { getByTestId, rerender } = render(
      <GardenScene
        state={createInitialState()}
        fx={{ type: "water", key: 100, water: { liters: 4, method: "can" } }}
      />,
    );

    const tilt = getByTestId("watering-can-tilt");
    expect(tilt).toHaveClass("watering-can-pouring");

    rerender(
      <GardenScene
        state={createInitialState()}
        fx={{ type: "water", key: 101, water: { liters: 4, method: "shower" } }}
      />,
    );
    expect(getByTestId("watering-can-tilt")).not.toHaveClass("watering-can-pouring");

    rerender(<GardenScene state={createInitialState()} fx={null} />);
    expect(getByTestId("watering-can-tilt")).not.toHaveClass("watering-can-pouring");

    const styles = readFileSync("src/styles.css", "utf8");
    expect(styles).toContain("@keyframes watering-can-pour");
    expect(styles).toContain("transform: rotate(22deg)");
    expect(styles).toContain("transform-origin: 94% 19%");
    const reducedMotion = styles.slice(styles.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reducedMotion).toContain("watering-can-pouring");
  });
});

describe("GardenScene watering gesture", () => {
  it("captures a long touch drag on the HTML gesture surface and waters exactly once", () => {
    const {
      zone,
      gestureSurface,
      captured,
      setPointerCapture,
      releasePointerCapture,
      onStroke,
      onShort,
    } = setup();

    expect(gestureSurface.style.touchAction).toBe("none");
    expect(zone.getAttribute("pointer-events")).toBe("all");

    fireEvent.pointerDown(zone, at(300));
    expect(setPointerCapture).toHaveBeenCalledWith(1);
    expect(captured.has(1)).toBe(true);

    // Captured pointer events target the HTML wrapper even after leaving the soil polygon.
    for (let x = 320; x <= 500; x += 20) fireEvent.pointerMove(gestureSurface, at(x));
    fireEvent.pointerUp(gestureSurface, at(500));
    fireEvent.lostPointerCapture(gestureSurface, at(500));
    fireEvent.pointerUp(gestureSurface, at(500));

    expect(releasePointerCapture).toHaveBeenCalledWith(1);
    expect(captured.has(1)).toBe(false);
    expect(onStroke).toHaveBeenCalledTimes(1);
    expect(onShort).not.toHaveBeenCalled();
  });

  it("a touch tap or short move does not water", () => {
    const { zone, gestureSurface, onStroke, onShort } = setup();

    fireEvent.pointerDown(zone, at(300));
    fireEvent.pointerUp(gestureSurface, at(300));
    fireEvent.pointerDown(zone, at(300));
    fireEvent.pointerMove(gestureSurface, at(380));
    fireEvent.pointerUp(gestureSurface, at(380));

    expect(onStroke).not.toHaveBeenCalled();
    expect(onShort).toHaveBeenCalledTimes(2);
  });

  it("preserves mouse dragging on desktop", () => {
    const { zone, gestureSurface, svg, onStroke, onShort } = setup();

    fireEvent.pointerDown(zone, at(300, 300, "mouse"));
    fireEvent.pointerMove(gestureSurface, at(420, 300, "mouse"));
    fireEvent.pointerUp(gestureSurface, at(420, 300, "mouse"));

    expect(onStroke).toHaveBeenCalledTimes(1);
    expect(onShort).not.toHaveBeenCalled();
  });

  it("pointerup alone extends the stroke and waters once", () => {
    const { zone, gestureSurface, svg, onStroke, onShort } = setup();

    fireEvent.pointerDown(zone, at(300));
    fireEvent.pointerUp(gestureSurface, at(450));

    expect(onStroke).toHaveBeenCalledTimes(1);
    expect(onShort).not.toHaveBeenCalled();
  });

  it("pointercancel does not water", () => {
    const { zone, gestureSurface, svg, onStroke, onShort } = setup();

    fireEvent.pointerDown(zone, at(300));
    for (let x = 320; x <= 500; x += 20) fireEvent.pointerMove(gestureSurface, at(x));
    fireEvent.pointerCancel(gestureSurface, at(500));
    fireEvent.pointerUp(gestureSurface, at(500));

    expect(onStroke).not.toHaveBeenCalled();
    expect(onShort).not.toHaveBeenCalled();
  });

  it("releases an active stroke when watering mode is disabled and allows a new stroke", () => {
    const {
      zone,
      gestureSurface,
      captured,
      releasePointerCapture,
      onStroke,
      onShort,
      getByTestId,
      rerender,
    } = setup();

    fireEvent.pointerDown(zone, at(300));
    fireEvent.pointerMove(gestureSurface, at(340));
    expect(captured.has(1)).toBe(true);
    expect(gestureSurface.querySelector('[data-testid="water-trail"]')).toBeInTheDocument();

    // Disabling the tool cancels the unfinished stroke and releases native capture.
    rerender(<GardenScene state={createInitialState()} fx={null} />);
    expect(releasePointerCapture).toHaveBeenCalledWith(1);
    expect(captured.has(1)).toBe(false);
    expect(gestureSurface.querySelector('[data-testid="water-trail"]')).toBeNull();
    expect(onStroke).not.toHaveBeenCalled();
    expect(onShort).not.toHaveBeenCalled();

    // A later watering session can start and complete normally.
    rerender(
      <GardenScene state={createInitialState()} fx={null} watering={{ onStroke, onShort }} />,
    );
    fireEvent.pointerDown(getByTestId("water-zone"), at(300));
    fireEvent.pointerUp(gestureSurface, at(450));

    expect(onStroke).toHaveBeenCalledTimes(1);
    expect(onShort).not.toHaveBeenCalled();
  });

  it("lost pointer capture cancels an unfinished stroke", () => {
    const { zone, gestureSurface, svg, captured, onStroke, onShort } = setup();

    fireEvent.pointerDown(zone, at(300));
    for (let x = 320; x <= 500; x += 20) fireEvent.pointerMove(gestureSurface, at(x));
    captured.delete(1); // The browser has already released capture before this event.
    fireEvent.lostPointerCapture(gestureSurface, at(500));
    fireEvent.pointerUp(gestureSurface, at(500));

    expect(onStroke).not.toHaveBeenCalled();
    expect(onShort).not.toHaveBeenCalled();
  });

  it("converts a letterboxed mobile viewport to SVG units before applying the stroke threshold", () => {
    const { zone, gestureSurface, svg, onStroke, onShort } = setup({
      left: 20,
      top: 40,
      width: 600,
      height: 600,
    });

    // The 970×825 viewBox is letterboxed vertically in this square CSS box.
    // An 80px screen drag is about 129 SVG units, just over MIN_WATER_STROKE.
    fireEvent.pointerDown(zone, at(80, 300));
    fireEvent.pointerUp(gestureSurface, at(160, 300));

    expect(onStroke).toHaveBeenCalledTimes(1);
    expect(onShort).not.toHaveBeenCalled();
  });

  it("exposes the watering zone as a keyboard-operable control", () => {
    const { zone, gestureSurface, svg, onStroke, onShort } = setup();

    expect(zone).toHaveAttribute("role", "button");
    expect(zone).toHaveAttribute("tabindex", "0");
    expect(svg).toHaveAttribute("role", "group");

    fireEvent.keyDown(zone, { key: "Enter" });
    fireEvent.keyDown(zone, { key: " " });
    fireEvent.keyDown(zone, { key: "ArrowRight" });
    fireEvent.keyDown(zone, { key: "Enter", repeat: true });

    expect(onStroke).toHaveBeenCalledTimes(2);
    expect(onShort).not.toHaveBeenCalled();
  });
});
