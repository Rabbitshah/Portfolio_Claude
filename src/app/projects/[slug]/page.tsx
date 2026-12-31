import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExplodedBoard } from "@/components/Exploded/ExplodedBoard";
import { ShotGrid } from "@/components/Shots/ShotGrid";
import { ComingSoon } from "@/components/ComingSoon/ComingSoon";
import { explodedBoards, projects, site } from "@/lib/content";
import { explodedFontClasses } from "@/lib/fonts";

export const dynamicParams = false;

export function generateStaticParams() {
  const slugs = new Set([
    ...explodedBoards.map((board) => board.slug),
    ...projects.filter((p) => p.visible).map((p) => p.slug),
  ]);
  return [...slugs].map((slug) => ({ slug }));
}

async function findBoard(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  const board = explodedBoards.find((entry) => entry.slug === slug);
  if (board) return { board };
  const project = projects.find((p) => p.slug === slug && p.visible);
  if (!project) notFound();
  return { soon: project };
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { board, soon } = await findBoard(params);
  // A page with nothing on it yet stays out of search results.
  if (!board) return { title: `${soon.title}.`, robots: { index: false } };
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
  const { board, soon } = await findBoard(params);
  if (!board)
    return (
      <>
        <ComingSoon title={soon.title} />
        <ShotGrid slug={soon.slug} />
      </>
    );
  return (
    <div className={explodedFontClasses}>
      <ExplodedBoard board={board} />
      <ShotGrid slug={board.slug} />
    </div>
  );
}
