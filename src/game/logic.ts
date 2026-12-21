// Pure game rules for "Ферма на ладони". No React, no DOM.
// All moisture/health values are conventional game units, not agronomy.

export type Stage =
  | "overgrown"
  | "cleared"
  | "loosened"
  | "composted"
  | "sown"
  | "sprout"
  | "leaves"
  | "root"
  | "mature"
  | "harvested";

export type CropId = "radish" | "carrot";

export interface CropInfo {
  id: CropId;
  name: string;
  /** "редисок" / "морковок" */
  many: string;
  stageDays: Partial<Record<Stage, number>>;
  /** Upper bounds: dry < dry, low < low, good <= good, wet <= wet, else over. */
  bands: { dry: number; low: number; good: number; wet: number };
  healthDelta: Record<MoistureBand, number>;
  weedPenalty: number;
  yieldBase: number;
  yieldBonus: number;
  stages: Partial<Record<Stage, { label: string; hint: string }>>;
  care: string;
}

export const CROPS: Record<CropId, CropInfo> = {
  radish: {
    id: "radish",
    name: "Редис",
    many: "редисок",
    stageDays: { sown: 2, sprout: 3, leaves: 3, root: 3 },
    bands: { dry: 25, low: 40, good: 75, wet: 88 },
    healthDelta: { dry: -12, low: -4, good: 6, wet: -2, over: -10 },
    weedPenalty: 5,
    yieldBase: 6,
    yieldBonus: 6,
    stages: {},
    care: "Быстрый и влаголюбивый: держите почву 40–75%.",
  },
  carrot: {
    id: "carrot",
    name: "Морковь",
    many: "морковок",
    stageDays: { sown: 3, sprout: 4, leaves: 4, root: 4 },
    bands: { dry: 18, low: 32, good: 68, wet: 80 },
    healthDelta: { dry: -8, low: -1, good: 5, wet: -5, over: -14 },
    weedPenalty: 9,
    yieldBase: 5,
    yieldBonus: 5,
    stages: {
      sown: { label: "Посев", hint: "Семена находятся в бороздах, ждём всходов." },
      sprout: { label: "Нитевидные всходы", hint: "Тонкие травинки — очень боятся сорняков." },
      leaves: { label: "Перистая ботва", hint: "Растёт резная ботва, корень вытягивается вглубь." },
      root: { label: "Оранжевые плечики", hint: "Из земли показались верхушки корнеплодов." },
      mature: { label: "Зрелая морковь", hint: "Можно выдёргивать урожай." },
    },
    care: "Медленная и выносливая к засухе, но не терпит перелива (>80%) и сорняков.",
  },
};

export type ActionId = "weed" | "loosen" | "compost" | "sow" | "water" | "harvest";
export type Tone = "success" | "warning" | "error" | "info";
export type LogKind = "action" | "stage" | "harvest" | "warning" | "tip" | "day";

export interface LogEntry {
  id: number;
  day: number;
  kind: LogKind;
  text: string;
}

export interface GameState {
  version: 1;
  crop: CropId;
  day: number;
  stage: Stage;
  weeds: boolean;
  moisture: number;
  health: number;
  daysInStage: number;
  compost: number;
  harvested: number;
  harvests: number;
  wateredToday: number;
  testMode: boolean;
  lastYield: number;
  log: LogEntry[];
  nextId: number;
}

export const STAGES: { id: Stage; label: string; hint: string }[] = [
  { id: "overgrown", label: "Заросшая грядка", hint: "Сорняки забирают воду и свет." },
  { id: "cleared", label: "Очищена", hint: "Сорняков нет, земля плотная." },
  { id: "loosened", label: "Разрыхлена", hint: "Рыхлая почва дышит, видны борозды." },
  { id: "composted", label: "Удобрена", hint: "Компост внесён, можно сеять." },
  { id: "sown", label: "Посев", hint: "Семена находятся в бороздах, ждём всходов." },
  { id: "sprout", label: "Росток", hint: "Появились семядольные листочки." },
  { id: "leaves", label: "Листья", hint: "Растут настоящие листья." },
  { id: "root", label: "Корнеплод", hint: "Под землёй наливается редис." },
  { id: "mature", label: "Зрелый редис", hint: "Можно собирать урожай." },
  { id: "harvested", label: "Урожай собран", hint: "Грядку можно подготовить заново." },
];

export const GROWING: Stage[] = ["sown", "sprout", "leaves", "root", "mature"];
/** Game days a plant needs to spend in a stage before moving on. */
export const STAGE_DAYS: Partial<Record<Stage, number>> = {
  sown: 2,
  sprout: 3,
  leaves: 3,
  root: 3,
};
export const WATER_AMOUNT = 28;

export type WaterMethod = "can" | "shower";
export type WaterLiters = 2 | 4 | 6;
export const WATER_OPTIONS: { liters: WaterLiters; gain: number }[] = [
  { liters: 2, gain: 14 },
  { liters: 4, gain: 28 },
  { liters: 6, gain: 42 },
];
export const WATER_METHODS: Record<WaterMethod, { name: string; hint: string }> = {
  can: { name: "Лейка", hint: "Узкая направленная струя" },
  shower: { name: "Душ-рассеиватель", hint: "Широкое мягкое орошение" },
};
export const DEFAULT_WATER_LITERS: WaterLiters = 4;
export const waterGain = (liters: WaterLiters) =>
  WATER_OPTIONS.find((o) => o.liters === liters)?.gain ?? WATER_AMOUNT;

export const WEATHER = {
  sun: { label: "Солнечно", temp: 21, dry: 20 },
  cloud: { label: "Облачно", temp: 16, dry: 12 },
  rain: { label: "Дождь", temp: 13, dry: -14 },
} as const;
export type WeatherId = keyof typeof WEATHER;
const WEATHER_CYCLE: WeatherId[] = ["sun", "sun", "cloud", "sun", "rain", "cloud", "sun"];
export const weatherFor = (day: number): WeatherId =>
  WEATHER_CYCLE[(day - 1) % WEATHER_CYCLE.length]!;

export type MoistureBand = "dry" | "low" | "good" | "wet" | "over";
export function moistureBand(m: number, crop: CropId = "radish"): MoistureBand {
  const b = CROPS[crop].bands;
  if (m < b.dry) return "dry";
  if (m < b.low) return "low";
  if (m <= b.good) return "good";
  if (m <= b.wet) return "wet";
  return "over";
}
export const MOISTURE_TEXT: Record<MoistureBand, string> = {
  dry: "Пересохла — листья никнут",
  low: "Суховато — скоро полив",
  good: "Комфортная влажность",
  wet: "Влажно — полив не нужен",
  over: "Перелив — корни задыхаются",
};

export const isGrowing = (s: Stage) => GROWING.includes(s);
export const stageIndex = (s: Stage) => STAGES.findIndex((x) => x.id === s);
export const stageInfo = (s: Stage, crop: CropId = "radish") =>
  CROPS[crop].stages[s] ?? STAGES[stageIndex(s)]!;
export const stageLabel = (s: Stage, crop: CropId = "radish") => stageInfo(s, crop).label;
const days = (s: GameState, st: Stage) => (s.testMode ? 1 : CROPS[s.crop].stageDays[st]!);

/** Choose what to sow next. Only possible while nothing is growing. */
export function setCrop(s: GameState, crop: CropId): ActionResult {
  if (s.crop === crop)
    return { state: s, message: `Уже выбрано: ${CROPS[crop].name.toLowerCase()}.`, tone: "info" };
  if (isGrowing(s.stage))
    return { state: s, message: "Сменить культуру можно только после сбора урожая.", tone: "info" };
  const message = `Следующий посев: ${CROPS[crop].name.toLowerCase()}. ${CROPS[crop].care}`;
  return { state: addLog({ ...s, crop }, "tip", message), message, tone: "success" };
}

export function createInitialState(): GameState {
  return {
    version: 1,
    crop: "radish",
    day: 1,
    stage: "overgrown",
    weeds: true,
    moisture: 46,
    health: 100,
    daysInStage: 0,
    compost: 2,
    harvested: 0,
    harvests: 0,
    wateredToday: 0,
    testMode: false,
    lastYield: 0,
    log: [
      { id: 1, day: 1, kind: "tip", text: "Новая грядка заросла. Первая задача — убрать сорняки." },
    ],
    nextId: 2,
  };
}

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(v)));

function addLog(s: GameState, kind: LogKind, text: string): GameState {
  const entry = { id: s.nextId, day: s.day, kind, text };
  return { ...s, nextId: s.nextId + 1, log: [entry, ...s.log].slice(0, 80) };
}

export interface Availability {
  ok: boolean;
  reason: string;
}

export function canDo(s: GameState, a: ActionId): Availability {
  const ok = { ok: true, reason: "" };
  const growing = isGrowing(s.stage);
  switch (a) {
    case "weed":
      return s.weeds ? ok : { ok: false, reason: "Сорняков нет — грядка чистая." };
    case "loosen":
      if (s.weeds) return { ok: false, reason: "Сначала уберите сорняки." };
      if (s.stage === "cleared" || s.stage === "harvested") return ok;
      if (growing) return { ok: false, reason: "Рядом с посевами рыхлить рано — повредим корни." };
      return { ok: false, reason: "Земля уже рыхлая." };
    case "compost":
      if (s.stage === "overgrown" || s.stage === "cleared" || s.stage === "harvested")
        return { ok: false, reason: "Сначала очистите и разрыхлите грядку." };
      if (s.stage !== "loosened") return { ok: false, reason: "Компост уже внесён в этом цикле." };
      if (s.compost <= 0)
        return { ok: false, reason: "Компост закончился — он пополнится после урожая." };
      return ok;
    case "sow":
      if (growing) return { ok: false, reason: "Грядка уже засеяна." };
      if (s.stage !== "composted") {
        const need =
          s.stage === "loosened" ? "внесите компост" : "очистите, разрыхлите и удобрите грядку";
        return { ok: false, reason: `Сеять пока рано: ${need}.` };
      }
      if (s.weeds) return { ok: false, reason: "Сначала уберите сорняки." };
      return ok;
    case "water": {
      if (!growing) return { ok: false, reason: "Поливать нечего: сначала посейте семена." };
      const band = moistureBand(s.moisture, s.crop);
      if (band === "wet" || band === "over")
        return {
          ok: false,
          reason: "Почва уже достаточно влажная — дайте ей подсохнуть до следующего дня.",
        };
      return ok;
    }
    case "harvest":
      if (s.stage === "mature") return ok;
      if (growing) return { ok: false, reason: "Урожай ещё не созрел — дождитесь зрелой стадии." };
      return { ok: false, reason: "Собирать пока нечего." };
  }
}

export function recommended(s: GameState): ActionId | null {
  if (s.weeds) return "weed";
  if (s.stage === "cleared" || s.stage === "harvested") return "loosen";
  if (s.stage === "loosened") return s.compost > 0 ? "compost" : null;
  if (s.stage === "composted") return "sow";
  if (s.stage === "mature") return "harvest";
  if (isGrowing(s.stage) && ["dry", "low"].includes(moistureBand(s.moisture, s.crop)))
    return "water";
  return null;
}

export interface ActionResult {
  state: GameState;
  message: string;
  tone: Tone;
}

export function applyWater(s: GameState, liters: WaterLiters, method: WaterMethod): ActionResult {
  const av = canDo(s, "water");
  if (!av.ok) return { state: s, message: av.reason, tone: "info" };
  const n: GameState = {
    ...s,
    moisture: clamp(s.moisture + waterGain(liters)),
    wateredToday: s.wateredToday + 1,
  };
  const band = moistureBand(n.moisture, n.crop);
  const how = `${WATER_METHODS[method].name}, ${liters} л`;
  let tone: Tone = "success";
  let message = `${how}. Полито. Влажность почвы в норме.`;
  if (band === "over") {
    tone = "warning";
    message = `${how}. Осторожно, перелив! Завтра здоровье может снизиться — пропустите полив.`;
  } else if (band === "wet") {
    tone = "warning";
    message = `${how}. Почва влажная — этого достаточно, больше не поливайте сегодня.`;
  }
  return { state: addLog(n, tone === "warning" ? "warning" : "action", message), message, tone };
}

export function applyAction(s: GameState, a: ActionId): ActionResult {
  const av = canDo(s, a);
  if (!av.ok) return { state: s, message: av.reason, tone: "info" };
  let n: GameState = { ...s };
  let message = "";
  const tone: Tone = "success";
  switch (a) {
    case "weed":
      n.weeds = false;
      if (n.stage === "overgrown") n.stage = "cleared";
      message = isGrowing(s.stage)
        ? "Сорняки прополоты — всходам снова хватает света."
        : "Грядка очищена от сорняков.";
      break;
    case "loosen":
      n.stage = "loosened";
      message = "Земля разрыхлена: появились ровные борозды.";
      break;
    case "compost":
      n.stage = "composted";
      n.compost -= 1;
      message = "Компост внесён — почва стала темнее и питательнее.";
      break;
    case "sow":
      n = { ...n, stage: "sown", daysInStage: 0, health: 100 };
      message =
        n.crop === "carrot"
          ? "Семена моркови посеяны в бороздки. Всходы появятся не сразу — держите почву умеренно влажной."
          : "Семена редиса посеяны в три ряда. Не забудьте полить.";
      break;
    case "water":
      return applyWater(s, DEFAULT_WATER_LITERS, "can");
    case "harvest": {
      const c = CROPS[s.crop];
      const y = c.yieldBase + Math.round((s.health / 100) * c.yieldBonus);
      n = {
        ...n,
        stage: "harvested",
        harvested: n.harvested + y,
        harvests: n.harvests + 1,
        lastYield: y,
        compost: n.compost + 1,
        daysInStage: 0,
      };
      message = `Собрано ${y} ${c.many}! Ботва ушла в компост (+1 мешок).`;
      n = addLog(n, "harvest", message);
      return { state: n, message, tone };
    }
  }
  n = addLog(n, "action", message);
  return { state: n, message, tone };
}

export function daysLeft(s: GameState): number | null {
  if (!isGrowing(s.stage)) return null;
  if (s.stage === "mature") return 0;
  let total = 0;
  const from = GROWING.indexOf(s.stage);
  for (let i = from; i < GROWING.length - 1; i++) {
    const need = days(s, GROWING[i]!);
    total += i === from ? Math.max(1, need - s.daysInStage) : need;
  }
  return total;
}

export function growthProgress(s: GameState): number {
  if (!isGrowing(s.stage)) return s.stage === "harvested" ? 1 : 0;
  const all = GROWING.slice(0, -1).reduce((t, st) => t + days(s, st), 0);
  const left = daysLeft(s) ?? 0;
  return Math.min(1, (all - left) / all);
}

const HEALTH_WHY: Record<MoistureBand, string> = {
  dry: "почва пересохла",
  low: "воды было маловато",
  good: "влажность была комфортной",
  wet: "почва была слишком влажной",
  over: "корни страдали от перелива",
};

export interface DayResult {
  state: GameState;
  summary: string[];
}

export function nextDay(s: GameState): DayResult {
  const summary: string[] = [];
  const band = moistureBand(s.moisture, s.crop);
  let n: GameState = { ...s, day: s.day + 1, wateredToday: 0 };
  const w = WEATHER[weatherFor(n.day)];

  if (isGrowing(s.stage)) {
    let delta = CROPS[s.crop].healthDelta[band];
    let why = HEALTH_WHY[band];
    if (s.weeds) {
      delta -= CROPS[s.crop].weedPenalty;
      why += ", сорняки отнимали силы";
    }
    const before = n.health;
    n.health = clamp(n.health + delta);
    const diff = n.health - before;
    summary.push(
      diff === 0
        ? `Здоровье без изменений: ${why}.`
        : `Здоровье ${diff > 0 ? "+" : ""}${diff}: ${why}.`,
    );

    if (s.stage !== "mature") {
      const grows = band !== "dry" && band !== "over" && n.health >= 35;
      if (grows) {
        n.daysInStage += 1;
        const need = days(n, s.stage);
        if (n.daysInStage >= need) {
          const next = GROWING[GROWING.indexOf(s.stage) + 1]!;
          n.stage = next;
          n.daysInStage = 0;
          const t = `Новая стадия: «${stageLabel(next, n.crop)}».`;
          summary.push(t);
          n = addLog(n, "stage", t);
        } else summary.push(`${CROPS[n.crop].name} спокойно растёт.`);
      } else {
        summary.push(
          n.health < 35
            ? "Рост приостановлен: растение ослаблено, нужен уход."
            : "Рост приостановлен из-за неподходящей влажности.",
        );
      }
    } else {
      n.daysInStage += 1;
      if (n.daysInStage >= 3) summary.push("Урожай ждёт сбора — не передержите его на грядке.");
    }

    if (!n.weeds && n.day % 4 === 0 && n.stage !== "mature") {
      n.weeds = true;
      summary.push("Пробились новые сорняки — прополите грядку.");
      n = addLog(n, "warning", "Пробились новые сорняки.");
    }
  }

  n.moisture = clamp(n.moisture - w.dry);
  summary.unshift(`${w.label}, ${w.temp}°. Влажность почвы: ${s.moisture}% → ${n.moisture}%.`);
  if (isGrowing(n.stage) && ["dry", "low"].includes(moistureBand(n.moisture, n.crop)))
    summary.push("Почва подсыхает — утром стоит полить.");
  n = addLog(n, "day", `Наступил день ${n.day}. ${w.label}, ${w.temp}°.`);
  return { state: n, summary };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isSafeIntegerInRange(
  value: unknown,
  min: number,
  max = Number.MAX_SAFE_INTEGER,
): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= min && value <= max;
}

/** Restore only known, validated v1 fields; malformed saves fall back to a fresh game. */
export function restore(raw: unknown): GameState | null {
  if (!isRecord(raw) || raw["version"] !== 1) return null;

  const initial = createInitialState();
  const crop = raw["crop"] === undefined ? initial.crop : raw["crop"];
  const stage = raw["stage"];
  const day = raw["day"];

  if (crop !== "radish" && crop !== "carrot") return null;
  if (typeof stage !== "string" || !STAGES.some((entry) => entry["id"] === stage)) return null;
  if (!isSafeIntegerInRange(day, 1)) return null;

  const weeds = raw["weeds"] === undefined ? initial.weeds : raw["weeds"];
  const testMode = raw["testMode"] === undefined ? initial.testMode : raw["testMode"];
  if (typeof weeds !== "boolean" || typeof testMode !== "boolean") return null;

  const readInteger = (
    key: keyof GameState,
    fallback: number,
    min: number,
    max = Number.MAX_SAFE_INTEGER,
  ): number | null => {
    const value = raw[key] === undefined ? fallback : raw[key];
    return isSafeIntegerInRange(value, min, max) ? value : null;
  };

  const moisture = readInteger("moisture", initial.moisture, 0, 100);
  const health = readInteger("health", initial.health, 0, 100);
  const daysInStage = readInteger("daysInStage", initial.daysInStage, 0);
  const compost = readInteger("compost", initial.compost, 0, 2);
  const harvested = readInteger("harvested", initial.harvested, 0);
  const harvests = readInteger("harvests", initial.harvests, 0);
  const wateredToday = readInteger("wateredToday", initial.wateredToday, 0);
  const lastYield = readInteger("lastYield", initial.lastYield, 0);
  const suppliedNextId = readInteger("nextId", initial.nextId, 1);

  if (
    moisture === null ||
    health === null ||
    daysInStage === null ||
    compost === null ||
    harvested === null ||
    harvests === null ||
    wateredToday === null ||
    lastYield === null ||
    suppliedNextId === null
  ) {
    return null;
  }

  const rawLog = raw["log"] === undefined ? initial.log : raw["log"];
  if (!Array.isArray(rawLog)) return null;

  const validKinds: LogKind[] = ["action", "stage", "harvest", "warning", "tip", "day"];
  const seenIds = new Set<number>();
  const log = rawLog
    .filter((entry): entry is Record<string, unknown> => isRecord(entry))
    .filter((entry) => {
      const valid =
        isSafeIntegerInRange(entry["id"], 1) &&
        isSafeIntegerInRange(entry["day"], 1, day) &&
        typeof entry["kind"] === "string" &&
        validKinds.includes(entry["kind"] as LogKind) &&
        typeof entry["text"] === "string" &&
        entry["text"].trim().length > 0 &&
        entry["text"].length <= 500;
      if (!valid || seenIds.has(entry["id"] as number)) return false;
      seenIds.add(entry["id"] as number);
      return true;
    })
    .slice(0, 80)
    .map((entry): LogEntry => ({
      id: entry["id"] as number,
      day: entry["day"] as number,
      kind: entry["kind"] as LogKind,
      text: entry["text"] as string,
    }));

  const nextId = Math.max(suppliedNextId, ...log.map((entry) => entry.id + 1), initial.nextId);

  return {
    version: 1,
    crop,
    day,
    stage: stage as Stage,
    weeds,
    moisture,
    health,
    daysInStage,
    compost,
    harvested,
    harvests,
    wateredToday,
    testMode,
    lastYield,
    log,
    nextId,
  };
}
