import type { MetadataRoute } from "next";
import { PAGES_LIVE } from "@/components/SiteNav/navItems";
import { env } from "@/env";
import { explodedBoards } from "@/lib/content";
import { buildSitemap, resolveSiteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = resolveSiteUrl(env);
  const home = buildSitemap(env.SITE_INDEXABLE, siteUrl);
  if (!env.SITE_INDEXABLE) return home;
  return [
    ...home,
    { url: `${siteUrl}/research` },
    { url: `${siteUrl}/drive` },
    ...(PAGES_LIVE.gallery ? explodedBoards : []).map((board) => ({
      url: `${siteUrl}/projects/${board.slug}`,
    })),
  ];
}
