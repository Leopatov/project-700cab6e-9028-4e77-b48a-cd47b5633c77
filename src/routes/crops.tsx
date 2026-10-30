import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/farm/AppShell";

export const Route = createFileRoute("/crops")({
  head: () => ({
    meta: [
      { title: "Культуры — Ферма на ладони" },
      { name: "description", content: "Каталог культур игры." },
      { property: "og:title", content: "Культуры — Ферма на ладони" },
      {
        property: "og:description",
        content: "Редис и морковь доступны, другие культуры в планах.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Crops,
});

const CROPS = [
  { name: "Редис", real: "~3–5 недель", color: "#D9474A", status: "Доступно" },
  { name: "Листовой салат", real: "~4–8 недель", color: "#8DBF4E", status: "Скоро в игре" },
  { name: "Зелёный лук", real: "~3–6 недель на перо", color: "#5E9B3A", status: "Скоро в игре" },
  { name: "Огурец", real: "~6–10 недель до плодов", color: "#3F7A34", status: "В планах" },
  { name: "Томат", real: "~2,5–4 месяца", color: "#E05A3A", status: "В планах" },
  { name: "Морковь", real: "~2–4 месяца", color: "#EB8A2F", status: "Доступно" },
];
const AVAILABLE = ["Редис", "Морковь"];

function Crops() {
  return (
    <AppShell>
      <h1 className="mb-1 text-3xl font-bold text-primary">Культуры</h1>
      <p className="mb-5 text-sm text-muted-foreground">
        Реальные сроки примерные и зависят от сорта и условий.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CROPS.map((c, i) => (
          <article key={c.name} className="panel flex gap-4 p-5">
            <svg viewBox="0 0 60 60" className="size-16 shrink-0" aria-hidden>
              <circle cx="30" cy="30" r="28" fill="var(--muted)" />
              <path d="M30 34 C 22 20, 26 10, 30 8 C 34 10, 38 20, 30 34 Z" fill="#6E9E3F" />
              <circle cx="30" cy={i === 0 ? 40 : 38} r={i === 2 ? 4 : 10} fill={c.color} />
            </svg>
            <div className="min-w-0">
              <h2 className="text-lg font-bold">{c.name}</h2>
              <p className="text-sm text-muted-foreground">Реально: {c.real}</p>
              <span
                className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${AVAILABLE.includes(c.name) ? "bg-leaf-soft text-primary" : "bg-honey-soft"}`}
              >
                {c.status}
              </span>
              {AVAILABLE.includes(c.name) && (
                <Link to="/" className="ml-2 text-sm font-semibold text-primary underline">
                  К грядке
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
