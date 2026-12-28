import { afterEach, expect, it, vi } from "vitest";
import { createTag } from "@/components/IdTag/engine";

afterEach(() => vi.unstubAllGlobals());

it("smashes once per grab, however long the card keeps swinging", () => {
  let next: FrameRequestCallback = () => {};
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => {
    next = fn;
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  const onCrash = vi.fn();
  const tag = createTag(
    {
      stage: document.createElement("div"),
      card: document.createElement("div"),
      rope: document.createElementNS("http://www.w3.org/2000/svg", "path"),
      glass: document.createElement("div"),
    },
    { onCrash, onPull: () => {}, isStill: () => false },
  );
  let t = performance.now();
  // Throws the card left and right inside the headline area.
  const swing = () => {
    for (let i = 0; i < 240; i++) {
      if (i % 30 === 0) tag.move(i % 60 === 0 ? 860 : 1060, 300);
      next((t += 17));
    }
  };

  tag.down(1120, 170);
  swing();
  expect(onCrash).toHaveBeenCalledTimes(1);
  tag.endCrash();
  swing();
  expect(onCrash).toHaveBeenCalledTimes(1);

  tag.up();
  tag.down(1120, 170);
  swing();
  expect(onCrash).toHaveBeenCalledTimes(2);
});

it("is already gone after a reset that follows a lift, with no slide", () => {
  vi.stubGlobal("requestAnimationFrame", () => 1);
  vi.stubGlobal("cancelAnimationFrame", () => {});
  const card = document.createElement("div");
  const tag = createTag(
    {
      stage: document.createElement("div"),
      card,
      rope: document.createElementNS("http://www.w3.org/2000/svg", "path"),
      glass: document.createElement("div"),
    },
    { onCrash: () => {}, onPull: () => {}, isStill: () => false },
  );
  tag.setLift(true);
  tag.reset();
  const y = Number(card.style.transform.match(/,(-?[\d.]+)px\)/)![1]);
  expect(y).toBeLessThan(-600);
});
