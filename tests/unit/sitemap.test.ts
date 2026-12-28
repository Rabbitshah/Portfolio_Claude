import { describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import { explodedBoards } from "@/lib/content";

const env = vi.hoisted(() => ({
  SITE_INDEXABLE: false,
  NEXT_PUBLIC_SITE_URL: "https://example.com",
}));
vi.mock("@/env", () => ({ env }));

const live = vi.hoisted(() => ({ gallery: false }));
vi.mock("@/components/SiteNav/navItems", () => ({ PAGES_LIVE: live }));

const projectUrls = explodedBoards.map(
  (board) => `https://example.com/projects/${board.slug}`,
);

describe("sitemap", () => {
  it("lists /drive when the site is indexable", () => {
    env.SITE_INDEXABLE = true;
    const urls = sitemap().map((entry) => entry.url);
    expect(urls.filter((url) => url === "https://example.com/drive")).toEqual([
      "https://example.com/drive",
    ]);
  });

  it.each([true, false])(
    "lists the project pages only while the gallery is live (%s)",
    (gallery) => {
      env.SITE_INDEXABLE = true;
      live.gallery = gallery;
      const urls = sitemap().map((entry) => entry.url);
      expect(urls.filter((url) => url.includes("/projects/"))).toEqual(
        gallery ? projectUrls : [],
      );
      expect(urls).toContain("https://example.com/research");
      expect(urls).toContain("https://example.com/drive");
    },
  );

  it("stays empty while the site is noindex", () => {
    env.SITE_INDEXABLE = false;
    expect(sitemap()).toEqual([]);
  });
});
