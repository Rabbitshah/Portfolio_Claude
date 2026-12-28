import { describe, expect, it, vi } from "vitest";
import { generateMetadata } from "@/app/projects/[slug]/page";
import { metadata as research } from "@/app/research/page";
import { explodedBoards } from "@/lib/content";

// next/font only works inside the Next build.
vi.mock("@/lib/fonts", () => ({ explodedFontClasses: "" }));

const twitterFor = (title: unknown, description: unknown) => ({
  card: "summary_large_image",
  title,
  description,
  images: ["/opengraph-image"],
});

describe("Twitter metadata", () => {
  it("matches the Open Graph block on /research", () => {
    expect(research.twitter).toEqual(
      twitterFor(research.openGraph?.title, research.openGraph?.description),
    );
  });

  it("matches the Open Graph block on every /projects/[slug] page", async () => {
    for (const board of explodedBoards) {
      const metadata = await generateMetadata({
        params: Promise.resolve({ slug: board.slug }),
        searchParams: Promise.resolve({}),
      });
      expect(metadata.twitter).toEqual(
        twitterFor(metadata.openGraph?.title, metadata.openGraph?.description),
      );
    }
  });
});
