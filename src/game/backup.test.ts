import { describe, expect, it } from "vitest";
import { backupFilename, createBackup, parseBackup, serializeBackup } from "./backup";
import { createInitialState } from "./logic";

describe("JSON progress backups", () => {
  it("round-trips the current progress without changing game values", () => {
    const state = {
      ...createInitialState(),
      day: 7,
      crop: "carrot" as const,
      stage: "sprout" as const,
      moisture: 52,
      harvested: 12,
    };
    const text = serializeBackup(state, "2026-12-04T17:22:00.000Z");
    const result = parseBackup(text);

    expect(result).toEqual({ ok: true, state, exportedAt: "2026-12-04T17:22:00.000Z" });
    expect(JSON.parse(text)).toMatchObject({
      format: "ferma-na-ladoni-backup",
      backupVersion: 1,
      state: { day: 7, crop: "carrot", stage: "sprout" },
    });
  });

  it("uses a dated JSON filename", () => {
    expect(backupFilename(new Date("2026-12-04T17:22:00.000Z"))).toBe(
      "ferma-na-ladoni-2026-12-04.json",
    );
  });

  it("rejects malformed JSON", () => {
    expect(parseBackup("{broken").ok).toBe(false);
  });

  it("rejects a JSON file belonging to another app or backup version", () => {
    const backup = createBackup(createInitialState(), "2026-12-04T17:22:00.000Z");

    expect(parseBackup(JSON.stringify({ ...backup, format: "another-game" })).ok).toBe(false);
    expect(parseBackup(JSON.stringify({ ...backup, backupVersion: 2 })).ok).toBe(false);
  });

  it("rejects a backup without a state object", () => {
    const backup = createBackup(createInitialState(), "2026-12-04T17:22:00.000Z");
    const { state: _state, ...withoutState } = backup;

    expect(parseBackup(JSON.stringify(withoutState)).ok).toBe(false);
  });

  it("rejects an invalid creation date", () => {
    const backup = createBackup(createInitialState(), "not-a-date");
    expect(parseBackup(JSON.stringify(backup)).ok).toBe(false);
  });

  it("rejects invalid progress instead of repairing it silently", () => {
    const backup = createBackup(
      { ...createInitialState(), moisture: 101 },
      "2026-12-04T17:22:00.000Z",
    );
    const result = parseBackup(JSON.stringify(backup));

    expect(result.ok).toBe(false);
  });
});
