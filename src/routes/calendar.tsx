import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/farm/AppShell";
import { useGame } from "@/game/store";
import { daysLeft, isGrowing, moistureBand, recommended, WEATHER, weatherFor } from "@/game/logic";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title: "Календарь ухода — Ферма на ладони" },
      { name: "description", content: "План ухода за грядкой." },
      { property: "og:title", content: "Календарь ухода" },
      { property: "og:description", content: "Ближайшие игровые задачи." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Calendar,
});

const NAMES = {
  weed: "Прополоть",
  loosen: "Разрыхлить",
  compost: "Внести компост",
  sow: "Посеять",
  water: "Полить",
  harvest: "Собрать урожай",
};

function Calendar() {
  const { state } = useGame();
  const rec = recommended(state);
  const left = daysLeft(state);
  let m = state.moisture;
  const forecast = [1, 2, 3].map((d) => {
    const w = WEATHER[weatherFor(state.day + d)];
    m = Math.max(0, Math.min(100, m - w.dry));
    return {
      day: state.day + d,
      w,
      needWater: isGrowing(state.stage) && ["dry", "low"].includes(moistureBand(m, state.crop)),
    };
  });
  return (
    <AppShell>
      <h1 className="mb-1 text-3xl font-bold text-primary">Календарь ухода</h1>
      <p className="mb-5 text-sm text-muted-foreground">
        Напоминания видны только в открытой игре — уведомления не приходят.
      </p>
      <div className="panel space-y-3 p-5">
        <p>
          <b>Сегодня (день {state.day}):</b> {rec ? NAMES[rec] : "задач нет"}
        </p>
        {isGrowing(state.stage) ? (
          <>
            {forecast.map((f) => (
              <p key={f.day}>
                День {f.day} · {f.w.label}:{" "}
                {f.needWater ? "понадобится полив" : "полив, скорее всего, не нужен"}
              </p>
            ))}
            <p>Сбор урожая: {left === 0 ? "уже можно!" : `через ~${left} игровых дн.`}</p>
          </>
        ) : (
          <p className="text-muted-foreground">
            План полива появится после посева. Сначала подготовьте грядку.
          </p>
        )}
      </div>
    </AppShell>
  );
}
