import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Shovel,
  Leaf,
  Recycle,
  Sprout,
  Droplets,
  ShoppingBasket,
  Sunrise,
  RotateCcw,
  Info,
  X,
} from "lucide-react";
import { AppShell, Modal } from "@/components/farm/AppShell";
import { GardenScene, type WateringMode } from "@/components/farm/GardenScene";
import { useGame } from "@/game/store";
import {
  canDo,
  daysLeft,
  growthProgress,
  moistureBand,
  MOISTURE_TEXT,
  recommended,
  STAGES,
  stageIndex,
  stageInfo,
  isGrowing,
  CROPS,
  type ActionId,
  type CropId,
  WATER_OPTIONS,
  WATER_METHODS,
  waterGain,
  type WaterLiters,
  type WaterMethod,
} from "@/game/logic";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Моя ферма — Ферма на ладони" },
      {
        name: "description",
        content: "Уютная браузерная игра: вырастите редис от заросшей грядки до урожая.",
      },
      { property: "og:title", content: "Ферма на ладони" },
      {
        property: "og:description",
        content: "Уютная ферма в браузере: прополка, полив и урожай редиса.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Farm,
});

const TOOLS: { id: ActionId; label: string; icon: typeof Leaf; tip: string }[] = [
  { id: "weed", label: "Убрать сорняки", icon: Leaf, tip: "Удаляет сорняки, отнимающие воду" },
  { id: "loosen", label: "Разрыхлить", icon: Shovel, tip: "Делает борозды и даёт почве дышать" },
  { id: "compost", label: "Компост", icon: Recycle, tip: "Питательный слой, расходует 1 мешок" },
  { id: "sow", label: "Посеять", icon: Sprout, tip: "Сеет выбранную культуру" },
  {
    id: "water",
    label: "Полить",
    icon: Droplets,
    tip: "Выберите объём и способ, затем проведите по грядке",
  },
  { id: "harvest", label: "Урожай", icon: ShoppingBasket, tip: "Доступно для зрелых растений" },
];

function Meter({
  label,
  value,
  tone,
  hint,
}: {
  label: string;
  value: number;
  tone: string;
  hint: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums">{value}%</span>
      </div>
      <div
        className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted"
        role="meter"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={`h-full rounded-full transition-all duration-700 ${tone}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function Farm() {
  const g = useGame();
  const { state } = g;
  const [confirm, setConfirm] = useState(false);
  const [waterPick, setWaterPick] = useState(false);
  const [liters, setLiters] = useState<WaterLiters>(4);
  const [method, setMethod] = useState<WaterMethod>("can");
  const [wateringOn, setWateringOn] = useState(false);
  const after = Math.min(100, state.moisture + waterGain(liters));
  const watering: WateringMode | null = wateringOn
    ? {
        onStroke: () => {
          setWateringOn(false);
          g.water(liters, method);
        },
        onShort: () => g.notify("Слишком коротко — проведите по грядке длинным движением.", "info"),
      }
    : null;
  const onTool = (id: ActionId) => {
    if (id !== "water") return g.act(id);
    // Unavailable watering still reports its reason via act().
    if (!canDo(state, "water").ok) return g.act("water");
    setWaterPick(true);
  };
  const rec = recommended(state);
  const band = moistureBand(state.moisture, state.crop);
  const left = daysLeft(state);
  const idx = stageIndex(state.stage);
  const toneCls = {
    success: "bg-leaf-soft text-primary",
    warning: "bg-honey-soft",
    error: "bg-terracotta-soft text-terracotta",
    info: "bg-sky-soft",
  };

  return (
    <AppShell>
      <div className="mb-4">
        <h1 className="text-3xl font-bold text-primary sm:text-4xl">Доброе утро, садовод!</h1>
        <p className="text-muted-foreground">
          {rec
            ? `Задача: ${TOOLS.find((t) => t.id === rec)!.label.toLowerCase()}.`
            : "Уход выполнен — переходите к следующему утру."}
        </p>
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-4">
          <section className="overflow-hidden rounded-3xl bg-scene shadow-lift" aria-label="Грядка">
            <GardenScene state={state} fx={g.fx} watering={watering} />
          </section>
          {wateringOn && (
            <div
              role="status"
              className="rise-in flex items-center justify-between gap-3 rounded-xl bg-sky-soft px-4 py-3 text-sm"
            >
              <span>
                <b>Проведите по грядке</b> — {WATER_METHODS[method].name.toLowerCase()}, {liters} л.
              </span>
              <button
                onClick={() => setWateringOn(false)}
                className="flex min-h-11 items-center gap-1 rounded-lg border bg-paper px-3 font-semibold"
              >
                <X className="size-4" aria-hidden />
                Отменить полив
              </button>
            </div>
          )}
          <div aria-live="polite" className="min-h-12">
            {g.feedback && (
              <p
                key={g.feedback.key}
                className={`rise-in rounded-xl px-4 py-3 text-sm ${toneCls[g.feedback.tone]}`}
              >
                {g.feedback.message}
              </p>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {TOOLS.map((t) => {
              const av = canDo(state, t.id);
              const I = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => onTool(t.id)}
                  aria-disabled={!av.ok}
                  title={av.ok ? t.tip : av.reason}
                  className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border p-2 text-center text-xs font-semibold transition active:scale-95 active:shadow-press ${rec === t.id ? "glow-ring border-leaf bg-primary text-primary-foreground" : av.ok ? "bg-paper hover:-translate-y-0.5 hover:shadow-lift" : "bg-muted text-muted-foreground opacity-70"}`}
                >
                  <I className="size-6" aria-hidden />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
        <aside className="space-y-4">
          <section className="panel space-y-4 p-5">
            <div>
              <h2 className="text-xl font-bold">{CROPS[state.crop].name} • грядка №1</h2>
              <p className="text-sm text-muted-foreground">
                {stageInfo(state.stage, state.crop).label} —{" "}
                {stageInfo(state.stage, state.crop).hint}
              </p>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold text-muted-foreground">
                Культура для посева
              </p>
              <div
                className="grid grid-cols-2 gap-2"
                role="radiogroup"
                aria-label="Культура для посева"
              >
                {(Object.keys(CROPS) as CropId[]).map((c) => (
                  <button
                    key={c}
                    role="radio"
                    aria-checked={state.crop === c}
                    aria-disabled={isGrowing(state.stage) && state.crop !== c}
                    onClick={() => g.chooseCrop(c)}
                    className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${state.crop === c ? "border-leaf bg-leaf-soft text-primary" : "bg-paper hover:shadow-lift"} ${isGrowing(state.stage) && state.crop !== c ? "opacity-50" : ""}`}
                  >
                    {CROPS[c].name}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">{CROPS[state.crop].care}</p>
            </div>
            <Meter
              label="Рост"
              value={Math.round(growthProgress(state) * 100)}
              tone="bg-leaf"
              hint={
                left === null
                  ? "Рост начнётся после посева."
                  : left === 0
                    ? "Готов к сбору!"
                    : `Осталось ~${left} игровых дн.`
              }
            />
            <Meter
              label="Здоровье"
              value={state.health}
              tone={state.health < 45 ? "bg-terracotta" : "bg-success"}
              hint={state.health < 45 ? "Растение ослаблено — наладьте полив." : "Растение бодрое."}
            />
            <Meter
              label="Влажность почвы"
              value={state.moisture}
              tone={band === "good" ? "bg-sky" : "bg-warning"}
              hint={MOISTURE_TEXT[band]}
            />
            <ol className="flex flex-wrap gap-1" aria-label="Стадии">
              {STAGES.slice(0, 9).map((s, i) => (
                <li
                  key={s.id}
                  title={s.label}
                  className={`h-1.5 flex-1 rounded-full ${i <= idx ? "bg-primary" : "bg-muted"}`}
                />
              ))}
            </ol>
          </section>
          <section className="panel p-5">
            <button
              onClick={g.advanceDay}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-grad py-3 font-semibold text-primary-foreground hover:opacity-95"
            >
              <Sunrise className="size-5" />
              Следующее утро
            </button>
            <label className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={state.testMode}
                onChange={(e) => g.setTestMode(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              Тестовый режим: каждая стадия за 1 день
            </label>
            <p className="mt-2 flex gap-1.5 text-xs text-muted-foreground">
              <Info className="size-4 shrink-0" />1 игровой день — условность; в реальности редис
              растёт ~3–5 недель.
            </p>
            <button
              onClick={() => setConfirm(true)}
              className="mt-3 flex items-center gap-1.5 text-xs font-medium text-terracotta hover:underline"
            >
              <RotateCcw className="size-3.5" />
              Начать заново
            </button>
          </section>
          <section className="panel p-5">
            <h2 className="mb-2 text-lg font-bold">Недавние действия</h2>
            <ul className="space-y-1.5 text-sm">
              {state.log.slice(0, 5).map((l) => (
                <li key={l.id}>
                  <span className="text-muted-foreground">Д{l.day} · </span>
                  {l.text}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
      <Modal
        open={!!g.daySummary}
        onClose={g.closeSummary}
        title={`Утро дня ${g.daySummary?.day ?? ""}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {g.daySummary?.lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <button
          onClick={g.closeSummary}
          className="mt-4 w-full rounded-xl bg-primary py-2.5 font-semibold text-primary-foreground"
        >
          К грядке
        </button>
      </Modal>
      <Modal open={waterPick} onClose={() => setWaterPick(false)} title="Полив">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Объём воды</legend>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Объём воды">
            {WATER_OPTIONS.map((o) => (
              <button
                key={o.liters}
                role="radio"
                aria-checked={liters === o.liters}
                onClick={() => setLiters(o.liters)}
                className={`min-h-14 rounded-xl border-2 px-2 py-2 font-semibold transition ${liters === o.liters ? "border-leaf bg-leaf-soft text-primary" : "border-border bg-paper"}`}
              >
                {o.liters} л
                <span className="block text-xs font-normal text-muted-foreground">
                  +{o.gain} п.п.
                </span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-4">
          <legend className="mb-2 text-sm font-semibold">Способ</legend>
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Способ полива">
            {(Object.keys(WATER_METHODS) as WaterMethod[]).map((m) => (
              <button
                key={m}
                role="radio"
                aria-checked={method === m}
                onClick={() => setMethod(m)}
                className={`min-h-14 rounded-xl border-2 px-3 py-2 text-left font-semibold transition ${method === m ? "border-leaf bg-leaf-soft text-primary" : "border-border bg-paper"}`}
              >
                {WATER_METHODS[m].name}
                <span className="block text-xs font-normal text-muted-foreground">
                  {WATER_METHODS[m].hint}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
        <p className="mt-4 rounded-xl bg-sky-soft px-3 py-2 text-sm">
          Влажность: <b className="tabular-nums">{state.moisture}%</b> →{" "}
          <b className="tabular-nums">{after}%</b>
          <span className="block text-xs text-muted-foreground">
            {MOISTURE_TEXT[moistureBand(after, state.crop)]}
          </span>
        </p>
        <div className="mt-4 flex gap-2">
          <button onClick={() => setWaterPick(false)} className="min-h-12 flex-1 rounded-xl border">
            Отмена
          </button>
          <button
            onClick={() => {
              setWaterPick(false);
              setWateringOn(true);
            }}
            className="min-h-12 flex-1 rounded-xl bg-primary font-semibold text-primary-foreground"
          >
            Начать полив
          </button>
        </div>
      </Modal>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Начать заново?">
        <p className="text-sm">Весь прогресс, урожай и дневник будут сброшены.</p>
        <div className="mt-4 flex gap-2">
          <button onClick={() => setConfirm(false)} className="flex-1 rounded-xl border py-2.5">
            Отмена
          </button>
          <button
            onClick={() => {
              g.reset();
              setConfirm(false);
            }}
            className="flex-1 rounded-xl bg-destructive py-2.5 font-semibold text-destructive-foreground"
          >
            Сбросить
          </button>
        </div>
      </Modal>
    </AppShell>
  );
}
