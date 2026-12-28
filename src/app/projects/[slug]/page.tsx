import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExplodedBoard } from "@/components/Exploded/ExplodedBoard";
import { explodedBoards, site } from "@/lib/content";
import { explodedFontClasses } from "@/lib/fonts";

export const dynamicParams = false;

export function generateStaticParams() {
  return explodedBoards.map((board) => ({ slug: board.slug }));
}

async function findBoard(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  const board = explodedBoards.find((entry) => entry.slug === slug);
  if (!board) notFound();
  return board;
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const board = await findBoard(params);
  const title = `${board.title}.`;
  const description = `${title} ${board.chips.join(", ")}.`;
  const url = `/projects/${board.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    // This replaces the parent's openGraph, so the shared fields are repeated.
    openGraph: {
      type: "website",
      url,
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
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const board = await findBoard(params);
  return (
    <div className={explodedFontClasses}>
      <ExplodedBoard board={board} />
    </div>
  );
}
