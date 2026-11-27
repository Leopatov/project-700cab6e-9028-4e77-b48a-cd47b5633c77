import { CROPS, stageIndex, type CropId, type Stage } from "@/game/logic";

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

export function CropGuide({ crop, stage }: { crop: CropId; stage: Stage }) {
  const info = CROPS[crop];
  const gameDays = Object.values(info.stageDays).reduce((total, days) => total + (days ?? 0), 0);
  const beforeSowing = stageIndex(stage) < stageIndex("sown");
  const heading =
    stage === "harvested"
      ? "О культуре"
      : stageIndex(stage) < stageIndex("sown")
        ? "Перед посевом"
        : "Уход за культурой";

  return (
    <section
      aria-labelledby={`crop-guide-${crop}`}
      className="rounded-xl border border-leaf/25 bg-leaf-soft/45 p-3"
    >
      <h3 id={`crop-guide-${crop}`} className="text-sm font-semibold text-primary">
        {heading}
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{info.care}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">Цикл в игре</dt>
          <dd className="text-sm font-semibold">~{gameDays} игровых дней</dd>
        </div>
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
