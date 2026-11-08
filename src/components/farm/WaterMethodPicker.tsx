import { Check, Droplets, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { stageInfo, WATER_METHODS, type CropId, type Stage, type WaterMethod } from "@/game/logic";
import { recommendedWaterMethod, WATER_GUIDE, waterMethodStages } from "@/game/watering-guide";

export function WaterMethodPicker({
  stage,
  crop,
  method,
  onChange,
}: {
  stage: Stage;
  crop: CropId;
  method: WaterMethod;
  onChange: (method: WaterMethod) => void;
}) {
  const recommended = recommendedWaterMethod(stage);
  return (
    <fieldset className="mt-4">
      <legend className="mb-2 text-sm font-semibold">Способ</legend>
      {recommended && (
        <p className="mb-2 flex items-center gap-1.5 text-xs text-primary">
          <Sprout className="size-4 shrink-0" aria-hidden />
          Сейчас: {stageInfo(stage, crop).label} — лучше{" "}
          {WATER_METHODS[recommended].name.toLowerCase()}.
        </p>
      )}
      <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Способ полива">
        {(["can", "shower"] as const).map((m) => (
          <Button
            key={m}
            variant="outline"
            role="radio"
            aria-checked={method === m}
            onClick={() => onChange(m)}
            className={`h-auto min-h-14 items-stretch justify-start whitespace-normal rounded-lg border-2 p-3 text-left shadow-none ${method === m ? "border-leaf bg-leaf-soft text-primary hover:bg-leaf-soft" : "border-border bg-paper hover:bg-muted"}`}
          >
            <span className="flex w-full flex-col gap-1.5">
              <span className="flex items-start justify-between gap-2 font-semibold">
                <span>{WATER_METHODS[m].name}</span>
                <span
                  className="flex size-4 shrink-0 items-center justify-center rounded-full border border-current"
                  aria-hidden
                >
                  {method === m && <Check className="size-3" />}
                </span>
              </span>
              <span className="min-h-4 text-xs font-semibold text-primary">
                {recommended === m ? "Рекомендуется сейчас" : "\u00a0"}
              </span>
              <span className="text-xs font-medium">Лучше для: {waterMethodStages(m, crop)}.</span>
              <span className="text-xs font-normal text-muted-foreground">
                {WATER_GUIDE[m].reason}
              </span>
              <span className="mt-auto flex items-start gap-1 pt-1 text-xs font-normal text-muted-foreground">
                <Droplets className="size-3 shrink-0" aria-hidden />
                На влажность и урожай пока не влияет
              </span>
            </span>
          </Button>
        ))}
      </div>
    </fieldset>
  );
}
