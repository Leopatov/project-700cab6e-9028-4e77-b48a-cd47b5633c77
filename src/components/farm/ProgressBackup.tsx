import { Download, FileJson, Upload } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { Modal } from "@/components/farm/AppShell";
import {
  backupFilename,
  MAX_BACKUP_BYTES,
  parseBackup,
  serializeBackup,
  type BackupParseResult,
} from "@/game/backup";
import { CROPS, stageLabel } from "@/game/logic";
import { useGame } from "@/game/store";
import { deliverFile } from "@/lib/download";

type PendingBackup = Extract<BackupParseResult, { ok: true }> & { fileName: string };
type Notice = { tone: "success" | "error"; text: string };

export function ProgressBackup() {
  const { state, hydrated, restoreProgress } = useGame();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<PendingBackup | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [reading, setReading] = useState(false);

  const exportProgress = () => {
    if (!hydrated) return;
    const blob = new Blob([serializeBackup(state)], { type: "application/json;charset=utf-8" });
    const filename = backupFilename();
    void deliverFile(blob, filename)
      .then(() => setNotice({ tone: "success", text: `Резервная копия подготовлена: ${filename}` }))
      .catch(() =>
        setNotice({
          tone: "error",
          text: "Не удалось подготовить файл. Попробуйте скачать копию ещё раз.",
        }),
      );
  };

  const readBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setNotice(null);
    setPending(null);
    if (!file.name.toLowerCase().endsWith(".json")) {
      setNotice({ tone: "error", text: "Выберите файл JSON. Текущий прогресс не изменён." });
      input.value = "";
      return;
    }
    if (file.size > MAX_BACKUP_BYTES) {
      setNotice({
        tone: "error",
        text: "Файл слишком большой. Максимальный размер копии — 1 МБ. Текущий прогресс не изменён.",
      });
      input.value = "";
      return;
    }

    setReading(true);
    try {
      const result = parseBackup(await file.text());
      if (result.ok) setPending({ ...result, fileName: file.name });
      else setNotice({ tone: "error", text: `${result.error} Текущий прогресс не изменён.` });
    } catch {
      setNotice({
        tone: "error",
        text: "Не удалось открыть файл. Текущий прогресс не изменён.",
      });
    } finally {
      setReading(false);
      input.value = "";
    }
  };

  const confirmRestore = () => {
    if (!pending) return;
    restoreProgress(pending.state);
    setPending(null);
    setNotice({ tone: "success", text: "Резервная копия восстановлена." });
  };

  return (
    <section className="panel mb-5 p-4 sm:p-5" aria-labelledby="backup-title">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-leaf-soft text-primary">
          <FileJson className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 id="backup-title" className="text-lg font-bold text-primary">
            Резервная копия
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Сохраните прогресс в JSON или восстановите его позже. Перед заменой мы проверим файл и
            покажем его содержимое.
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          disabled={!hydrated}
          onClick={exportProgress}
          className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          <Download className="size-4" aria-hidden />
          {hydrated ? "Скачать JSON" : "Загружаем прогресс…"}
        </button>
        <button
          type="button"
          disabled={reading}
          onClick={() => inputRef.current?.click()}
          className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border bg-paper px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          <Upload className="size-4" aria-hidden />
          {reading ? "Проверяем файл…" : "Восстановить из файла"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".json,application/json"
          onChange={readBackup}
          className="hidden"
          aria-label="Файл резервной копии JSON"
        />
      </div>
      {notice && (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={`mt-3 rounded-xl px-3 py-2 text-sm ${notice.tone === "error" ? "bg-terracotta-soft text-terracotta" : "bg-leaf-soft text-primary"}`}
        >
          {notice.text}
        </p>
      )}

      <Modal open={pending !== null} onClose={() => setPending(null)} title="Восстановить копию?">
        {pending && (
          <>
            <p className="text-sm text-muted-foreground">
              Текущий прогресс будет заменён. Это действие нельзя отменить без другой резервной
              копии.
            </p>
            <p className="mt-3 break-words text-sm">
              Файл: <span className="font-semibold">{pending.fileName}</span>
            </p>
            <dl className="mt-4 space-y-2 rounded-xl bg-muted p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">День</dt>
                <dd className="font-semibold">{pending.state.day}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Культура</dt>
                <dd className="font-semibold">{CROPS[pending.state.crop].name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Стадия</dt>
                <dd className="text-right font-semibold">
                  {stageLabel(pending.state.stage, pending.state.crop)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Собрано</dt>
                <dd className="font-semibold">{pending.state.harvested} шт.</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">
              Копия создана: {new Date(pending.exportedAt).toLocaleString("ru-RU")}
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setPending(null)}
                className="min-h-11 flex-1 rounded-xl border py-2.5 font-semibold"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={confirmRestore}
                className="min-h-11 flex-1 rounded-xl bg-primary py-2.5 font-semibold text-primary-foreground"
              >
                Восстановить
              </button>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}
