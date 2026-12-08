import { CROPS, GROWING, stageIndex, stageInfo, type CropId, type Stage } from "@/game/logic";

const REAL_GROWTH_TIME: Record<CropId, string> = {
  radish: "~3–5 недель",
  carrot: "~2–4 месяца",
};

// Rounded home-garden guidance: sow 1/4–1/2 in deep and thin to about 2–3 in.
// Sources: Illinois Extension (radish), Utah State University Extension (carrot).
const SOWING_INFO: Record<CropId, { depth: string; spacing: string }> = {
  radish: { depth: "0,6–1,3 см", spacing: "5–7,5 см" },
  carrot: { depth: "0,6–1,3 см", spacing: "5–7,5 см" },
};

function formatGameDays(days: number) {
  if (days === 1) return "1 игровой день";
  if (days >= 2 && days <= 4) return `${days} игровых дня`;
  return `${days} игровых дней`;
}

export function CropGuide({ crop, stage }: { crop: CropId; stage: Stage }) {
  const info = CROPS[crop];
  const gameDays = GROWING.slice(0, -1).reduce(
    (total, growthStage) => total + (info.stageDays[growthStage] ?? 0),
    0,
  );
  const beforeSowing = stageIndex(stage) < stageIndex("sown");
  const heading =
    stage === "harvested" ? "О культуре" : beforeSowing ? "Перед посевом" : "Уход за культурой";

  return (
    <section
      aria-labelledby={`crop-guide-${crop}`}
      className="rounded-xl border border-leaf/25 bg-leaf-soft/45 p-3"
    >
      <h3 id={`crop-guide-${crop}`} className="text-sm font-semibold text-primary">
        {heading}
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{info.care}</p>
      {beforeSowing && (
        <div className="mt-3 rounded-lg border border-leaf/20 bg-background/55 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-primary">Игровая схема посева</span>
            <span className="text-[11px] text-muted-foreground">3 ряда · 6 мест</span>
          </div>
          <div
            className="mt-2 grid grid-cols-6 gap-x-2 gap-y-1.5 px-1"
            role="img"
            aria-label="18 игровых посадочных мест: 3 ряда по 6"
          >
            {Array.from({ length: 18 }, (_, index) => (
              <span
                key={index}
                aria-hidden="true"
                className="mx-auto size-2.5 rounded-full border border-leaf/35 bg-leaf/20 shadow-[inset_0_1px_1px_rgba(36,75,53,0.12)]"
              />
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            Точки показывают игровые места для семян. Реальные интервалы зависят от сорта и
            прореживания.
          </p>
        </div>
      )}
      <div className="mt-3 rounded-lg border border-leaf/20 bg-background/55 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-medium text-primary">Стадии роста</h4>
          {beforeSowing && (
            <span className="rounded-full bg-leaf-soft px-2 py-0.5 text-[10px] font-semibold text-primary">
              Прогноз
            </span>
          )}
        </div>
        <ol aria-label={`Стадии роста: ${info.name.toLowerCase()}`} className="mt-2 space-y-1">
          {GROWING.map((growthStage, index) => {
            const current = stage === growthStage;
            const duration = info.stageDays[growthStage];
            return (
              <li
                key={growthStage}
                aria-current={current ? "step" : undefined}
                className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-xs transition-colors ${
                  current
                    ? "border-leaf bg-leaf-soft/80 text-primary shadow-sm"
                    : "border-transparent text-foreground"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                    current ? "bg-primary text-primary-foreground" : "bg-leaf-soft text-primary"
                  }`}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 font-medium">
                  {stageInfo(growthStage, crop).label}
                  {current && (
                    <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                      Сейчас
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {duration === undefined ? "Урожай" : formatGameDays(duration)}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Весь цикл: {formatGameDays(gameDays)}. Зрелость наступает после стадии корнеплода.
        </p>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">В реальности</dt>
          <dd className="text-sm font-semibold">{REAL_GROWTH_TIME[crop]}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">Комфортная влажность</dt>
          <dd className="text-sm font-semibold">
            {info.bands.low}–{info.bands.good}%
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">Штраф от сорняков</dt>
          <dd className="text-sm font-semibold">−{info.weedPenalty} здоровья/день</dd>
        </div>
        {beforeSowing && (
          <>
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">Глубина посева</dt>
              <dd className="text-sm font-semibold">{SOWING_INFO[crop].depth}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">После прореживания</dt>
              <dd className="text-sm font-semibold">
                {SOWING_INFO[crop].spacing} между растениями
              </dd>
            </div>
          </>
        )}
      </dl>
    </section>
  );
}
