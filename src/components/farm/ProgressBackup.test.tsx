import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { MAX_BACKUP_BYTES, serializeBackup } from "@/game/backup";
import { createInitialState } from "@/game/logic";
import { GameProvider, useGame } from "@/game/store";
import { ProgressBackup } from "./ProgressBackup";

function DayProbe() {
  const { state } = useGame();
  return <output data-testid="current-day">{state.day}</output>;
}

function renderBackup() {
  return render(
    <GameProvider>
      <DayProbe />
      <ProgressBackup />
    </GameProvider>,
  );
}

function jsonFile(name: string, text: string): File {
  const file = new File([text], name, { type: "application/json" });
  Object.defineProperty(file, "text", { value: () => Promise.resolve(text) });
  return file;
}

function chooseFile(file: File) {
  fireEvent.change(screen.getByLabelText("Файл резервной копии JSON"), {
    target: { files: [file] },
  });
}

beforeAll(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.open = true;
      },
    },
    close: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.open = false;
      },
    },
  });
});

beforeEach(() => localStorage.clear());

describe("ProgressBackup", () => {
  it("shows file details and restores only after confirmation", async () => {
    renderBackup();
    const saved = {
      ...createInitialState(),
      day: 9,
      crop: "carrot" as const,
      stage: "sprout" as const,
    };
    chooseFile(jsonFile("my-farm.json", serializeBackup(saved, "2026-12-04T17:22:00.000Z")));

    expect(await screen.findByRole("dialog", { name: "Восстановить копию?" })).toBeVisible();
    expect(screen.getByText("my-farm.json")).toBeInTheDocument();
    expect(screen.getByTestId("current-day")).toHaveTextContent("1");
    expect(JSON.parse(localStorage.getItem("ferma-na-ladoni:v1")!).day).toBe(1);

    fireEvent.click(screen.getByRole("button", { name: "Восстановить", exact: true }));

    expect(screen.getByTestId("current-day")).toHaveTextContent("9");
    expect(JSON.parse(localStorage.getItem("ferma-na-ladoni:v1")!).day).toBe(9);
  });

  it("rejects an oversized file without changing progress or opening confirmation", async () => {
    renderBackup();
    const file = jsonFile("too-large.json", serializeBackup(createInitialState()));
    Object.defineProperty(file, "size", { value: MAX_BACKUP_BYTES + 1 });

    chooseFile(file);

    expect(await screen.findByRole("alert")).toHaveTextContent("Максимальный размер копии — 1 МБ");
    expect(screen.queryByRole("dialog", { name: "Восстановить копию?" })).not.toBeInTheDocument();
    expect(screen.getByTestId("current-day")).toHaveTextContent("1");
    expect(JSON.parse(localStorage.getItem("ferma-na-ladoni:v1")!).day).toBe(1);
  });

  it("rejects malformed JSON without changing progress", async () => {
    renderBackup();

    chooseFile(jsonFile("broken.json", "{broken"));

    expect(await screen.findByRole("alert")).toHaveTextContent("Текущий прогресс не изменён");
    expect(screen.queryByRole("dialog", { name: "Восстановить копию?" })).not.toBeInTheDocument();
    expect(screen.getByTestId("current-day")).toHaveTextContent("1");
    expect(JSON.parse(localStorage.getItem("ferma-na-ladoni:v1")!).day).toBe(1);
  });
});
