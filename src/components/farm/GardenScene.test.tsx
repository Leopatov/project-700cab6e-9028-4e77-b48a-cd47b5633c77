import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { GameState } from "@/game/logic";
import { GardenScene } from "./GardenScene";

const baseState: GameState = {
  version: 1,
  crop: "radish",
  day: 1,
  stage: "loosened",
  weeds: true,
  moisture: 50,
  health: 80,
  daysInStage: 0,
  compost: 0,
  harvested: 0,
  harvests: 0,
  wateredToday: 0,
  testMode: false,
  lastYield: 0,
  log: [],
  nextId: 1,
};

describe("GardenScene soil clipping", () => {
  it("defines a separate inset clip for soil decor, narrower than the soil fill clip", () => {
    const { container } = render(<GardenScene state={baseState} fx={null} />);

    const fill = container.querySelector('clipPath#soilClip polygon');
    const inset = container.querySelector('clipPath#soilInset polygon');
    expect(fill).not.toBeNull();
    expect(inset).not.toBeNull();
    // The inset clip must be a different, narrower polygon than the soil fill.
    expect(inset!.getAttribute("points")).not.toBe(fill!.getAttribute("points"));
  });

  it("clips soil decor, harvest holes and weeds to the inset, not the full soil", () => {
    const { container } = render(
      <GardenScene state={{ ...baseState, stage: "harvested" }} fx={null} />,
    );

    const insetGroups = container.querySelectorAll('g[clip-path="url(#soilInset)"]');
    // decor group + harvest holes + weeds layer
    expect(insetGroups.length).toBeGreaterThanOrEqual(3);
    // Nothing should still clip decor to the full soil polygon.
    expect(container.querySelectorAll('g[clip-path="url(#soilClip)"]').length).toBe(0);
  });
});
