import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GameProvider, useGame } from "./store";
import { createInitialState } from "./logic";

function Probe() {
  const { storageStatus, state, setTestMode, act: doAct, restoreProgress } = useGame();
  return (
    <div>
      <span data-testid="status">{storageStatus}</span>
      <span data-testid="test-mode">{String(state.testMode)}</span>
      <span data-testid="day">{state.day}</span>
      <span data-testid="stage">{state.stage}</span>
      <button onClick={() => setTestMode(!state.testMode)}>toggle</button>
      <button onClick={() => doAct("weed")}>weed</button>
      <button
        onClick={() =>
          restoreProgress({ ...createInitialState(), day: 7, stage: "cleared", weeds: false })
        }
      >
        restore
      </button>
      <button
        onClick={() => {
          restoreProgress(createInitialState());
          doAct("weed");
        }}
      >
        restore then weed
      </button>
    </div>
  );
}

const renderProbe = () =>
  render(
    <GameProvider>
      <Probe />
    </GameProvider>,
  );

describe("GameProvider local save status", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("first launch without a save is not an error", () => {
    renderProbe();
    expect(screen.getByTestId("status")).toHaveTextContent("ok");
  });

  it("flags an error when reading throws, and the game stays playable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });
    renderProbe();
    expect(screen.getByTestId("status")).toHaveTextContent("error");
    fireEvent.click(screen.getByText("toggle"));
    expect(screen.getByTestId("test-mode")).toHaveTextContent("true");
    fireEvent.click(screen.getByText("weed"));
    expect(screen.getByTestId("status")).toHaveTextContent("error");
  });

  it("replaces progress with a validated backup and persists the restored state", () => {
    renderProbe();
    fireEvent.click(screen.getByText("weed"));
    expect(screen.getByTestId("stage")).toHaveTextContent("cleared");
    expect(screen.getByTestId("day")).toHaveTextContent("1");

    fireEvent.click(screen.getByText("restore"));

    expect(screen.getByTestId("day")).toHaveTextContent("7");
    expect(screen.getByTestId("stage")).toHaveTextContent("cleared");
    expect(JSON.parse(localStorage.getItem("ferma-na-ladoni:v1")!)).toMatchObject({
      day: 7,
      stage: "cleared",
      weeds: false,
    });
  });

  it("synchronizes the state reference before an action in the same event", () => {
    renderProbe();

    fireEvent.click(screen.getByText("restore then weed"));

    expect(screen.getByTestId("stage")).toHaveTextContent("cleared");
    expect(JSON.parse(localStorage.getItem("ferma-na-ladoni:v1")!).stage).toBe("cleared");
  });

  it("flags an error when writing throws and clears it after a successful write", () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    renderProbe();
    expect(screen.getByTestId("status")).toHaveTextContent("error");
    fireEvent.click(screen.getByText("toggle"));
    expect(screen.getByTestId("test-mode")).toHaveTextContent("true");

    setItem.mockRestore();
    act(() => {
      fireEvent.click(screen.getByText("toggle"));
    });
    expect(screen.getByTestId("status")).toHaveTextContent("ok");
    expect(JSON.parse(localStorage.getItem("ferma-na-ladoni:v1")!).testMode).toBe(false);
  });
});
