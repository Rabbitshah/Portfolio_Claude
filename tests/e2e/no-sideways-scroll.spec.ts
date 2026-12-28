import { test } from "@playwright/test";
import { expectNoSidewaysScroll } from "./helpers/noSidewaysScroll";

test("home has no sideways scroll at key widths", async ({ page }) => {
  await expectNoSidewaysScroll(page, [360, 390, 768, 1024, 1100, 1280, 1440]);
});
