import { stageInfo, type CropId, type Stage, type WaterMethod } from "./logic";

// Presentation guidance only: never used by cultivation or watering rules.
export const WATER_GUIDE: Record<WaterMethod, { stages: Stage[]; reason: string }> = {
  shower: {
    stages: ["sown", "sprout"],
    reason: "Мелкие мягкие капли не размывают бороздки и берегут нежные всходы.",
  },
  can: {
    stages: ["leaves", "root", "mature"],
    reason: "Направленная струя подаёт воду к основанию окрепшего растения.",
  },
};

export function recommendedWaterMethod(stage: Stage | null | undefined): WaterMethod | null {
  if (!stage) return null;
  if (WATER_GUIDE.shower.stages.includes(stage)) return "shower";
  if (WATER_GUIDE.can.stages.includes(stage)) return "can";
  return null;
}

export function waterMethodStages(method: WaterMethod, crop: CropId): string {
  return WATER_GUIDE[method].stages.map((stage) => stageInfo(stage, crop).label).join(", ");
}
