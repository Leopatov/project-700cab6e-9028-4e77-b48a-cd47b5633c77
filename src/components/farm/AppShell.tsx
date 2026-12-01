import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  CalendarDays,
  NotebookPen,
  Sprout,
  Tractor,
  Sun,
  Cloud,
  CloudRain,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { useGame } from "@/game/store";
import { WEATHER, weatherFor } from "@/game/logic";

const NAV = [
  { to: "/", label: "Моя ферма", icon: Tractor },
  { to: "/crops", label: "Культуры", icon: Sprout },
  { to: "/calendar", label: "Календарь ухода", icon: CalendarDays },
  { to: "/journal", label: "Дневник", icon: NotebookPen },
] as const;

export function Emblem() {
  return (
    <svg viewBox="0 0 32 32" className="size-9" aria-hidden>
      <circle cx="16" cy="16" r="15" fill="var(--primary)" />
      <path d="M9 22 C 9 12, 16 8, 24 8 C 24 16, 20 23, 9 22 Z" fill="var(--leaf)" />
      <path
        d="M9 22 L 19 13"
        stroke="var(--primary-foreground)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { state, setEncyclopedia, storageStatus } = useGame();
  const w = weatherFor(state.day);
  const WIcon = w === "sun" ? Sun : w === "rain" ? CloudRain : Cloud;
  return (
    <div className="mx-auto min-h-screen max-w-[1440px] pb-24 lg:pb-0">
      <header className="flex items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 rounded-lg">
          <Emblem />
          <span className="font-display text-lg font-bold leading-none text-primary sm:text-xl">
            Ферма на ладони
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-2 text-sm">
          <span className="hidden items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 shadow-soft sm:flex">
            <WIcon className="size-4 text-honey" aria-hidden /> День {state.day} ·{" "}
            {WEATHER[w].label} {WEATHER[w].temp}°
          </span>
          <span
            className="rounded-full bg-terracotta-soft px-3 py-1.5 font-medium text-terracotta"
            aria-label={`Урожай: ${state.harvested} шт`}
          >
            {state.harvested} шт · {state.compost} компост
          </span>
          <button
            onClick={() => setEncyclopedia(true)}
            className="rounded-full p-2 hover:bg-muted"
            aria-label="Открыть энциклопедию"
          >
            <BookOpen className="size-5" />
          </button>
          <span
            className="grid size-9 place-items-center rounded-full bg-primary font-display font-bold text-primary-foreground"
            aria-label="Садовод (локальный профиль)"
          >
            С
          </span>
        </div>
      </header>
      {storageStatus === "error" && (
        <div
          role="status"
          data-testid="storage-warning"
          className="mx-4 mb-3 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2 rounded-xl bg-honey-soft px-3 py-2 text-sm sm:mx-6"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
          <p className="min-w-0">
            Сохранение недоступно: прогресс работает в этой вкладке, но может не сохраниться после
            её закрытия или перезагрузки.
          </p>
        </div>
      )}
      <div className="flex gap-6 px-4 sm:px-6">
        <nav
          className="sticky top-4 hidden h-fit w-56 shrink-0 flex-col gap-1 lg:flex"
          aria-label="Разделы"
        >
          {NAV.map(({ to, label, icon: I }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              activeProps={{ className: "!bg-primary !text-primary-foreground shadow-soft" }}
            >
              <I className="size-5" aria-hidden /> {label}
            </Link>
          ))}
        </nav>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
      <nav
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t bg-paper/95 backdrop-blur lg:hidden"
        aria-label="Разделы"
      >
        {NAV.map(({ to, label, icon: I }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: true }}
            className="flex flex-col items-center gap-0.5 py-2 text-[11px] text-muted-foreground"
            activeProps={{ className: "!text-primary font-semibold" }}
          >
            <I className="size-5" aria-hidden /> {label.split(" ")[0]}
          </Link>
        ))}
      </nav>
      <Encyclopedia />
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto w-[min(92vw,480px)] rounded-2xl bg-paper p-6 text-foreground shadow-lift"
      aria-label={title}
    >
      <h2 className="mb-3 text-2xl font-bold text-primary">{title}</h2>
      {children}
    </dialog>
  );
}

function Encyclopedia() {
  const { encyclopediaOpen, setEncyclopedia, state } = useGame();
  const carrot = state.crop === "carrot";
  return (
    <Modal
      open={encyclopediaOpen}
      onClose={() => setEncyclopedia(false)}
      title={`Энциклопедия: ${carrot ? "морковь" : "редис"}`}
    >
      {carrot ? (
        <ul className="space-y-2 text-sm">
          <li>Любит солнце и глубокую рыхлую почву без камней — иначе корень ветвится.</li>
          <li>Всходы медленные и тонкие, поэтому сорняки для них особенно опасны.</li>
          <li>Переносит лёгкое подсыхание, но от перелива корнеплоды трескаются и гниют.</li>
          <li>Реально до сбора обычно ~2–4 месяца, в зависимости от сорта.</li>
          <li>
            В игре цикл ~15 игровых дней. Влажность: &lt;18% сухо, 32–68% комфорт, &gt;80% перелив.
            Сорняки отнимают 9 здоровья в день.
          </li>
        </ul>
      ) : (
        <ul className="space-y-2 text-sm">
          <li>Любит прохладу (примерно 15–20°), солнце и рыхлую, умеренно влажную почву.</li>
          <li>Пересыхание делает корнеплод жёстким, перелив — водянистым.</li>
          <li>Реально от всходов до сбора обычно ~3–5 недель, в зависимости от сорта и погоды.</li>
          <li>
            В игре цикл занимает ~11 игровых дней. Влажность: &lt;25% сухо, 40–75% комфорт, &gt;88%
            перелив.
          </li>
        </ul>
      )}
      <p className="mt-4 rounded-xl bg-honey-soft p-3 text-sm">
        Игровые значения условны; реальные сроки зависят от сорта и погоды.
      </p>
      <button
        onClick={() => setEncyclopedia(false)}
        className="mt-4 w-full rounded-xl bg-primary py-2.5 font-semibold text-primary-foreground"
      >
        Понятно
      </button>
    </Modal>
  );
}
