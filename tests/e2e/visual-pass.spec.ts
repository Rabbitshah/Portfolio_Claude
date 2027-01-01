import { expect, test, type Page } from "@playwright/test";

const noSidewaysScroll = async (page: Page) =>
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);

test("research: the brain window stays clear of the track", async ({
  page,
}) => {
  for (const width of [1340, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/research");
    const brain = await page
      .getByText("brain.neat")
      .locator("xpath=ancestor::div[2]")
      .boundingBox();
    const track = await page
      .locator("[data-best-lap]")
      .locator("xpath=ancestor::div[1]")
      .boundingBox();
    expect(brain!.y + brain!.height, `at ${width}`).toBeLessThanOrEqual(
      track!.y,
    );
  }
});

for (const [width, height] of [
  [1512, 860],
  [1440, 760],
  [1920, 1080],
] as const) {
  for (const slug of ["jarvis", "ecotracker", "mafia-night"]) {
    test(`${slug} at ${width}x${height}: opens assembled, comes apart on scroll, stays on screen`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.goto(`/projects/${slug}`);
      // Every layer is fully on screen, closed and then open.
      const tiles = page.locator('[class$="__tile"]');
      const onScreen = async () => {
        await page.waitForTimeout(800);
        for (const tile of await tiles.all()) {
          await expect(tile).toBeInViewport({ ratio: 0.98 });
        }
      };
      const button = (name: string) => page.getByRole("button", { name });
      await expect(button("Explode it")).toBeVisible();
      await onScreen();
      await page.mouse.move(600, 450);
      for (let i = 0; i < 8; i++) await page.mouse.wheel(0, 100);
      await expect(button("Put it back together")).toBeInViewport();
      await expect(
        page.getByRole("tab", { name: "Architecture" }),
      ).toBeInViewport();
      await onScreen();
    });
  }
}

for (const width of [320, 390, 430, 768, 1024, 1180, 1440, 1920]) {
  test(`hero at ${width}: sentence, Say hi and card, no sideways scroll`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const hero = page.locator(".hero-snap");
    for (const item of [
      hero.locator("h1"),
      hero.getByRole("link", { name: "Say hi" }),
      hero.getByRole("button", { name: /Pull-cord ID tag/ }),
    ]) {
      const box = await item.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }
    await noSidewaysScroll(page);
  });
}

test("skills are pinned once the board is on screen", async ({ page }) => {
  await page.goto("/");
  const last = page.locator("#skills dd li").last();
  await expect(last).toHaveCSS("opacity", "0");
  await page.locator("#skills dl").scrollIntoViewIfNeeded();
  await expect(last).toHaveCSS("opacity", "1", { timeout: 10_000 });
});

for (const width of [320, 390, 430]) {
  test(`phone ${width}: a turned board and a picked long layer stay on screen`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.goto("/projects/jarvis");
    await page.evaluate(() => window.scrollTo(0, 320));
    const tiles = page.locator('[class$="__tile"]');
    const inside = async (which: typeof tiles) => {
      await page.waitForTimeout(1200);
      for (const tile of await which.all()) {
        const box = await tile.boundingBox();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      }
    };
    // The worst small turn: corners swing out furthest around here.
    const stage = page.getByRole("group", { name: /Arrow keys turn/ });
    await stage.focus();
    await page.keyboard.press("ArrowLeft");
    await inside(tiles);
    await page.getByRole("tab", { name: "Note memory" }).click();
    await inside(tiles.filter({ hasText: "Note memory" }));
  });
}

test("the ID card photos load and the home page leads to the research", async ({
  page,
  request,
}) => {
  for (const name of ["front-day", "front-night", "back-day", "back-night"]) {
    const res = await request.get(`/assets/id/${name}.jpg`);
    expect(res.status(), name).toBe(200);
  }
  await page.goto("/");
  await page.getByRole("link", { name: "See the replay" }).click();
  await expect(page).toHaveURL(/\/research$/);
});

// Which side of the card is towards the viewer: 1 is the front, -1 is the back.
const side = (page: Page) =>
  page
    .locator(".hero-snap [data-flip]")
    .evaluate((el) =>
      Math.round(new DOMMatrix(getComputedStyle(el).transform).m11),
    );

// Opacity of the four pictures: front day, front night, back day, back night.
const shots = (page: Page) =>
  page
    .locator('.hero-snap [data-flip] [class*="__shot"]')
    .evaluateAll((els) =>
      els.map((el) => Number(getComputedStyle(el).opacity)),
    );
const DAY = [1, 0, 1, 0];
const NIGHT = [0, 1, 0, 1];

// Puts the middle of the screen this far down the section after the hero.
const scrollInto = (page: Page, part: number) =>
  page.evaluate((part) => {
    const next = document.querySelector("main")!.children[1]!;
    const box = next.getBoundingClientRect();
    window.scrollTo({
      top:
        window.scrollY + box.top + box.height * part - window.innerHeight / 2,
      behavior: "instant",
    });
  }, part);

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test.describe(`ID card steps (motion: ${reducedMotion})`, () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test("front, back, front again, then gone", async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await page.goto("/");
      const card = page.locator(".hero-snap button").filter({
        has: page.locator("[data-flip]"),
      });
      const [front, back] = [
        page.locator(".hero-snap [data-flip] > span").nth(0),
        page.locator(".hero-snap [data-flip] > span").nth(1),
      ];
      await expect(page.locator(".hero-snap [data-flip]")).toHaveCSS(
        "transition-duration",
        reducedMotion === "reduce" ? "0s" : "0.9s",
      );
      for (const [part, faces] of [
        [-0.2, 1],
        [0.25, -1],
        [0.75, 1],
      ] as const) {
        if (part > 0) await scrollInto(page, part);
        await expect.poll(() => side(page), `at ${part}`).toBe(faces);
        await expect(front).toBeVisible({ visible: faces === 1 });
        await expect(back).toBeVisible({ visible: faces === -1 });
        await expect(card).toBeInViewport();
      }
      await scrollInto(page, 1.3);
      await expect(card).not.toBeInViewport();
      await expect(card).toHaveAttribute("inert", "");
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
      await expect(card).toBeInViewport();
      await expect.poll(() => side(page)).toBe(1);
    });

    for (const [theme, first, then] of [
      ["dark", NIGHT, DAY],
      ["light", DAY, NIGHT],
    ] as const) {
      test(`${theme}: right pictures on load, the theme cross-fades them, no flip`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion });
        await page.addInitScript(
          (t) => localStorage.setItem("theme", t),
          theme,
        );
        await page.goto("/");
        expect(await shots(page)).toEqual(first);
        await expect(
          page.locator('.hero-snap [class*="__shot"]').first(),
        ).toHaveCSS(
          "transition-duration",
          // Under reduced motion the site-wide rule makes every transition instant.
          reducedMotion === "reduce" ? "1e-06s" : "0.5s",
        );
        await page
          .getByRole("button", { name: "Toggle day and night theme" })
          .first()
          .click();
        await expect.poll(() => shots(page)).toEqual(then);
        expect(await side(page)).toBe(1);
      });
    }
  });
}

test("ID card: the pull cord switches the pictures", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const card = page.getByRole("button", { name: /Pull-cord ID tag/ });
  const box = (await card.boundingBox())!;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, box.y + 40);
  await page.mouse.down();
  await page.mouse.move(x, box.y + 260, { steps: 12 });
  await page.waitForTimeout(300);
  await page.mouse.up();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect.poll(() => shots(page)).toEqual(DAY);
  expect(await side(page)).toBe(1);
});

test("ID card: reduced motion offers the other line by button", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Show the other line" }).click();
  await expect(page.locator("h1")).toHaveAttribute(
    "aria-label",
    "I build software products that are fast, intelligent, and production-ready.",
  );
});

test.describe("phone menu", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("has a pull cord, and it changes the card's picture", async ({
    page,
  }) => {
    await page.goto("/");
    expect(await shots(page)).toEqual(NIGHT);
    const cord = page.getByRole("button", {
      name: "Pull down to switch day and night theme",
    });
    const box = (await cord.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height - 16);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height + 40);
    await page.mouse.up();
    await expect.poll(() => shots(page)).toEqual(DAY);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the cars are parked and there is no dead pause button", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("[data-traffic] > div").first()).toHaveCSS(
      "animation-name",
      "none",
    );
    await expect(page.getByText("Pause traffic")).toBeHidden();
  });
});

test("Drive mode is a section of the home page, with no link to it", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Drive mode", exact: true }),
  ).toHaveCount(0);
  await page.locator("#drive").scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("button", { name: "Start engine" }),
  ).toBeVisible();
});

test("the board caption stays above its buttons on wide screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const slug of ["jarvis", "ecotracker", "mafia-night"]) {
    await page.goto(`/projects/${slug}`);
    const caption = (await page.locator('[class*="__caption"]').boundingBox())!;
    const button = (await page
      .getByRole("button", { name: "Explode it" })
      .boundingBox())!;
    expect(caption.y + caption.height, slug).toBeLessThanOrEqual(button.y);
  }
});

for (const width of [1100, 1280, 1440, 1920]) {
  test(`ID card at ${width}: the name is one line and the photo is full height`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const size = await page.evaluate(() => {
      const card = document.querySelector(".hero-snap [data-flip]")!;
      const name = card.querySelector<HTMLElement>("[data-tag-name]")!;
      const photo = card.querySelector<HTMLElement>('[class$="__photo"]')!;
      return { name: name.offsetHeight, photo: photo.offsetHeight };
    });
    expect(size.name).toBeLessThan(24);
    expect(size.photo).toBeGreaterThanOrEqual(124);
  });
}

test.describe("ID card without JavaScript", () => {
  test.use({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 900 },
  });

  test("scrolls away with the hero instead of covering the page", async ({
    page,
  }) => {
    await page.goto("/");
    const card = page.getByRole("button", { name: /Pull-cord ID tag/ });
    await expect(card).toBeInViewport();
    await page.mouse.wheel(0, 2500);
    await expect(card).not.toBeInViewport();
  });
});

test("ID card: after a small scroll the glass still breaks around the card", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo({ top: 200, behavior: "instant" }));
  const card = page.getByRole("button", { name: /Pull-cord ID tag/ });
  const box = (await card.boundingBox())!;
  await page.mouse.move(box.x + 95, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x - 250, box.y + 150, { steps: 6 });
  await page.mouse.move(box.x - 600, box.y + 80, { steps: 6 });
  const impact = page.locator(".hero-snap [data-glass] circle");
  await expect(impact).toBeAttached();
  // Same layer as the card, so the two share one set of coordinates.
  expect(
    await card.evaluate(
      (el) => el.parentElement!.querySelector("[data-glass] circle") !== null,
    ),
  ).toBe(true);
  expect((await impact.boundingBox())!.y).toBeGreaterThan(76);
  await page.mouse.up();
});

// Scrolls from the top until the card has gone, looking for anything it sits on.
for (const width of [1100, 1280, 1440, 1920]) {
  for (const theme of ["dark", "light"]) {
    test(`ID card at ${width}, ${theme}: never covers text or the portrait slot`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 860 });
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      const hits: string[] = [];
      for (let y = 0; y <= 2200; y += 100) {
        await page.evaluate(
          (top) => window.scrollTo({ top, behavior: "instant" }),
          y,
        );
        // Long enough for a lift to finish.
        await page.waitForTimeout(700);
        const found = await page.evaluate(() => {
          const card = document
            .querySelector(".hero-snap button")!
            .getBoundingClientRect();
          if (card.bottom <= 76) return [];
          const covered = (r: DOMRect) =>
            r.width > 0 &&
            r.left < card.right &&
            r.right > card.left &&
            r.top < card.bottom &&
            r.bottom > card.top;
          const out: string[] = [];
          const walk = document.createTreeWalker(
            document.querySelector("main")!,
            NodeFilter.SHOW_TEXT,
          );
          for (let node = walk.nextNode(); node; node = walk.nextNode()) {
            const text = node.textContent!.trim();
            if (!text || node.parentElement!.closest(".hero-snap button, h1"))
              continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            if ([...range.getClientRects()].some(covered))
              out.push(text.slice(0, 40));
          }
          for (const el of document.querySelectorAll(
            "[data-picture-slot], h1 ",
          ))
            if (
              covered(
                el.querySelector("span")?.getBoundingClientRect() ??
                  el.getBoundingClientRect(),
              )
            )
              out.push(el.tagName);
          return out;
        });
        hits.push(...found.map((text) => `${y}px: ${text}`));
      }
      expect(hits).toEqual([]);
    });
  }
}
