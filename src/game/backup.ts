import { restore, type GameState } from "./logic";

export const BACKUP_GAME_ID = "ferma-na-ladoni";
export const BACKUP_VERSION = 1;

export interface GameBackup {
  game: typeof BACKUP_GAME_ID;
  backupVersion: typeof BACKUP_VERSION;
  exportedAt: string;
  progress: GameState;
}

export type BackupParseResult =
  { ok: true; state: GameState; exportedAt: string } | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function createBackup(state: GameState, exportedAt = new Date().toISOString()): GameBackup {
  return {
    game: BACKUP_GAME_ID,
    backupVersion: BACKUP_VERSION,
    exportedAt,
    progress: state,
  };
}

export function serializeBackup(state: GameState, exportedAt?: string): string {
  return JSON.stringify(createBackup(state, exportedAt), null, 2);
}

export function backupFilename(date = new Date()): string {
  return `ferma-na-ladoni-${date.toISOString().slice(0, 10)}.json`;
}

/** Parse and validate a backup without changing the current game. */
export function parseBackup(text: string): BackupParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return {
      ok: false,
      error: "Не удалось прочитать JSON. Выберите файл резервной копии без изменений.",
    };
  }

  if (!isRecord(raw) || raw["game"] !== BACKUP_GAME_ID || raw["backupVersion"] !== BACKUP_VERSION) {
    return { ok: false, error: "Это не файл резервной копии «Фермы на ладони»." };
  }

  const exportedAt = raw["exportedAt"];
  if (typeof exportedAt !== "string" || !Number.isFinite(Date.parse(exportedAt))) {
    return { ok: false, error: "В файле указана неверная дата создания копии." };
  }

  const state = restore(raw["progress"]);
  if (!state) {
    return {
      ok: false,
      error: "Данные игры в файле повреждены или имеют неподдерживаемый формат.",
    };
  }

  return { ok: true, state, exportedAt };
}
