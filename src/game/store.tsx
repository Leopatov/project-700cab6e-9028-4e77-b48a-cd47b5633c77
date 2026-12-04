import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  applyAction,
  applyWater,
  type WaterLiters,
  type WaterMethod,
  createInitialState,
  nextDay as nextDayRule,
  restore,
  setCrop,
  type CropId,
  type ActionId,
  type GameState,
  type Tone,
} from "./logic";
import { ACTION_FX_LIFETIME_MS, WATER_FX_LIFETIME_MS } from "./fx-timing";

const KEY = "ferma-na-ladoni:v1";

export interface Feedback {
  key: number;
  message: string;
  tone: Tone;
}
export interface Fx {
  type: ActionId | "loosenDust";
  key: number;
  /** Present for watering FX: chosen method and volume. */
  water?: { liters: WaterLiters; method: WaterMethod };
}

interface Ctx {
  state: GameState;
  hydrated: boolean;
  feedback: Feedback | null;
  fx: Fx | null;
  daySummary: { day: number; lines: string[] } | null;
  encyclopediaOpen: boolean;
  /** "error" when the last localStorage read or write threw; progress lives only in memory. */
  storageStatus: StorageStatus;
  act: (a: ActionId) => void;
  water: (liters: WaterLiters, method: WaterMethod) => void;
  chooseCrop: (c: CropId) => void;
  restoreProgress: (next: GameState) => void;
  advanceDay: () => void;
  closeSummary: () => void;
  reset: () => void;
  setTestMode: (v: boolean) => void;
  setEncyclopedia: (v: boolean) => void;
  notify: (message: string, tone: Tone) => void;
}

export type StorageStatus = "ok" | "error";

const GameCtx = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(createInitialState);
  const [hydrated, setHydrated] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [fx, setFx] = useState<Fx | null>(null);
  const [daySummary, setDaySummary] = useState<Ctx["daySummary"]>(null);
  const [encyclopediaOpen, setEncyclopedia] = useState(false);
  const [storageStatus, setStorageStatus] = useState<StorageStatus>("ok");
  const counter = useRef(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(KEY);
    } catch {
      // Storage itself is unavailable: keep playing in memory but warn the player.
      setStorageStatus("error");
    }
    try {
      const r = raw ? restore(JSON.parse(raw)) : null;
      if (r) setState(r);
    } catch {
      /* corrupted save: start fresh */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      setStorageStatus("ok");
    } catch {
      // Storage can be unavailable or full; keep the session usable in memory and warn.
      setStorageStatus("error");
    }
  }, [state, hydrated]);

  useEffect(() => {
    if (!fx) return;
    const lifetime = fx.type === "water" ? WATER_FX_LIFETIME_MS : ACTION_FX_LIFETIME_MS;
    const t = setTimeout(() => setFx(null), lifetime);
    return () => clearTimeout(t);
  }, [fx]);

  const notify = useCallback((message: string, tone: Tone) => {
    counter.current += 1;
    setFeedback({ key: counter.current, message, tone });
  }, []);

  const act = useCallback(
    (a: ActionId) => {
      const r = applyAction(stateRef.current, a);
      notify(r.message, r.tone);
      if (r.state !== stateRef.current) {
        setState(r.state);
        counter.current += 1;
        setFx({ type: a, key: counter.current });
      }
    },
    [notify],
  );

  const water = useCallback(
    (liters: WaterLiters, method: WaterMethod) => {
      const r = applyWater(stateRef.current, liters, method);
      notify(r.message, r.tone);
      if (r.state !== stateRef.current) {
        setState(r.state);
        counter.current += 1;
        setFx({ type: "water", key: counter.current, water: { liters, method } });
      }
    },
    [notify],
  );

  const chooseCrop = useCallback(
    (c: CropId) => {
      const r = setCrop(stateRef.current, c);
      notify(r.message, r.tone);
      if (r.state !== stateRef.current) setState(r.state);
    },
    [notify],
  );

  const restoreProgress = useCallback(
    (next: GameState) => {
      stateRef.current = next;
      setState(next);
      setFx(null);
      setDaySummary(null);
      notify("Резервная копия восстановлена.", "success");
    },
    [notify],
  );

  const advanceDay = useCallback(() => {
    const r = nextDayRule(stateRef.current);
    setState(r.state);
    setDaySummary({ day: r.state.day, lines: r.summary });
  }, []);

  const reset = useCallback(() => {
    setState(createInitialState());
    notify("Новый участок готов. Начните с прополки сорняков.", "info");
  }, [notify]);

  const setTestMode = useCallback((v: boolean) => setState((s) => ({ ...s, testMode: v })), []);

  return (
    <GameCtx.Provider
      value={{
        state,
        hydrated,
        feedback,
        fx,
        daySummary,
        encyclopediaOpen,
        storageStatus,
        act,
        water,
        chooseCrop,
        restoreProgress,
        advanceDay,
        closeSummary: () => setDaySummary(null),
        reset,
        setTestMode,
        setEncyclopedia,
        notify,
      }}
    >
      {children}
    </GameCtx.Provider>
  );
}

export function useGame() {
  const c = useContext(GameCtx);
  if (!c) throw new Error("useGame outside GameProvider");
  return c;
}
