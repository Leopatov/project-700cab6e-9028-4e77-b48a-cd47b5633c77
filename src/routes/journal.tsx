import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/farm/AppShell";
import { ProgressBackup } from "@/components/farm/ProgressBackup";
import { useGame } from "@/game/store";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "Дневник — Ферма на ладони" },
      { name: "description", content: "Журнал действий на ферме." },
      { property: "og:title", content: "Дневник садовода" },
      { property: "og:description", content: "Хронология ухода и урожаев." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Journal,
});

const KIND = {
  action: "Уход",
  stage: "Рост",
  harvest: "Урожай",
  warning: "Внимание",
  tip: "Подсказка",
  day: "Новый день",
};

function Journal() {
  const { state } = useGame();
  return (
    <AppShell>
      <h1 className="mb-5 text-3xl font-bold text-primary">Дневник</h1>
      <ProgressBackup />
      {state.log.length === 0 ? (
        <p className="text-muted-foreground">Записей пока нет.</p>
      ) : (
        <ol className="panel divide-y">
          {state.log.map((l) => (
            <li key={l.id} className="flex gap-3 p-4 text-sm">
              <span className="w-12 shrink-0 font-semibold text-muted-foreground">Д{l.day}</span>
              <span className="w-24 shrink-0 text-xs font-semibold uppercase text-terracotta">
                {KIND[l.kind]}
              </span>
              <span>{l.text}</span>
            </li>
          ))}
        </ol>
      )}
    </AppShell>
  );
}
