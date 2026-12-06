import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { copyPages } from "@/lib/sitecopy";

// The sitemap: every page drafted in content/site-copy. PaperBrief and the snapshot keep working for existing
// users but are no longer promoted, so they are not listed (2026-12-06).
// Older routes are held back by middleware on this branch, so they are not listed. When a legacy
// section is brought back at launch, add its collection here again (git history has the old list).
// lastmod is the date the copy last changed, not the build time. Google ignores a lastmod that moves on
// every deploy, and ignores priority and changefreq entirely, so neither is emitted.

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(site.copyUpdated);
  return [
    ...copyPages().map((p) => ({ url: `${site.url}${p.path === "/" ? "" : p.path}`, lastModified })),
  ];
}
