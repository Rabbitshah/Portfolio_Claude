import type { Metadata } from "next";
import { IdTag } from "@/components/IdTag/IdTag";

// A preview board: not indexed, and not linked from the nav or the sitemap.
export const metadata: Metadata = {
  title: "Hero with ID tag: smash the glass",
  robots: { index: false },
};

export default function IdTagPage() {
  return (
    <main id="top">
      <IdTag />
    </main>
  );
}
