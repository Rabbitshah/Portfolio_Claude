import { describe, expect, it, vi } from "vitest";
import { generateMetadata } from "@/app/projects/[slug]/page";
import { explodedBoards, site } from "@/lib/content";

// next/font only works inside the Next build.
vi.mock("@/lib/fonts", () => ({ explodedFontClasses: "" }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("notFound");
  },
}));

const metadataFor = (slug: string) =>
  generateMetadata({
    params: Promise.resolve({ slug }),
    searchParams: Promise.resolve({}),
  });

describe("/projects/[slug] metadata", () => {
  it("has its own description and Open Graph url for every board", async () => {
    for (const board of explodedBoards) {
      const metadata = await metadataFor(board.slug);
      const description = `${board.title}. ${board.chips.join(", ")}.`;
      expect(metadata.description).toBe(description);
      expect(metadata.openGraph).toMatchObject({
        type: "website",
        url: `/projects/${board.slug}`,
        siteName: site.name,
        description,
        images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
      });
    }
  });

  it("rejects an unknown slug", async () => {
    await expect(metadataFor("nope")).rejects.toThrow("notFound");
  });
});
