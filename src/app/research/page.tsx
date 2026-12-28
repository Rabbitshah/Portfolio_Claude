import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Research } from "@/components/Research/Research";
import { papers, site } from "@/lib/content";

const title = "Research, Test track";
// The first sentence of the page's lead.
const description =
  "A paper I co-authored uses NEAT, an evolutionary algorithm, to grow a small neural network that drives an autonomous car around a track.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/research" },
  // This replaces the parent's openGraph, so the shared fields are repeated.
  openGraph: {
    type: "website",
    url: "/research",
    siteName: site.name,
    title,
    description,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${site.name}, ${site.role}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/opengraph-image"],
  },
};

export default function ResearchPage() {
  const paper = papers.find((entry) => entry.slug === "neat-autonomous-car");
  if (!paper) notFound();
  return (
    <main id="top">
      <Research paper={paper} />
    </main>
  );
}
