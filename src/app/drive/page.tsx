import type { Metadata } from "next";
import { Drive } from "@/components/Drive/Drive";
import { site } from "@/lib/content";

const title = "Drive mode";
const description =
  "Score is the distance you cover. Touch the wall and it's over.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/drive" },
  // This replaces the parent's openGraph, so the shared fields are repeated.
  openGraph: {
    type: "website",
    url: "/drive",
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

export default function DrivePage() {
  return (
    <main id="top">
      <Drive />
    </main>
  );
}
