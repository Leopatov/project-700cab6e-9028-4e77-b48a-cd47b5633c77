import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/farm/AppShell";
import { CropIllustration, type CropIllustrationId } from "@/components/farm/CropIllustration";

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

const CROPS: {
  id: CropIllustrationId;
  name: string;
  real: string;
  status: string;
}[] = [
  { id: "radish", name: "Редис", real: "~3–5 недель", status: "Доступно" },
  { id: "lettuce", name: "Листовой салат", real: "~4–8 недель", status: "Скоро в игре" },
  { id: "green-onion", name: "Зелёный лук", real: "~3–6 недель на перо", status: "Скоро в игре" },
  { id: "cucumber", name: "Огурец", real: "~6–10 недель до плодов", status: "В планах" },
  { id: "tomato", name: "Томат", real: "~2,5–4 месяца", status: "В планах" },
  { id: "carrot", name: "Морковь", real: "~2–4 месяца", status: "Доступно" },
];
const AVAILABLE = new Set<CropIllustrationId>(["radish", "carrot"]);

function Crops() {
  return (
    <AppShell>
      <h1 className="mb-1 text-3xl font-bold text-primary">Культуры</h1>
      <p className="mb-5 text-sm text-muted-foreground">
        Реальные сроки примерные и зависят от сорта и условий.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CROPS.map((crop) => (
          <article
            key={crop.id}
            data-testid={"crop-card-" + crop.id}
            className="panel group flex min-h-36 items-center gap-4 p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-lift sm:gap-5 sm:p-5"
          >
            <div className="grid size-24 shrink-0 place-items-center sm:size-28">
              <CropIllustration crop={crop.id} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-foreground">{crop.name}</h2>
              <p className="text-sm text-muted-foreground">Реально: {crop.real}</p>
              <span
                className={
                  "mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold " +
                  (AVAILABLE.has(crop.id) ? "bg-leaf-soft text-primary" : "bg-honey-soft")
                }
              >
                {crop.status}
              </span>
              {AVAILABLE.has(crop.id) && (
                <Link
                  to="/"
                  className="ml-2 text-sm font-semibold text-primary underline underline-offset-2"
                >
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
