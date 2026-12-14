import type { MetadataRoute } from "next";
import { visibility } from "@/content/visibility";
import { site } from "@/lib/site";
import { copyPages } from "@/lib/sitecopy";

// The sitemap: every page drafted in content/site-copy, plus the free search, which is a public tool
// with its own page and is linked from the footer and from the contact page (2026-12-09). PaperBrief
// keeps working for existing users but is not promoted, so it is not listed.
// Older routes are held back by middleware on this branch, so they are not listed. When a legacy
// section is brought back at launch, add its collection here again (git history has the old list).
// lastmod is the date the copy last changed, not the build time. Google ignores a lastmod that moves on
// every deploy, and ignores priority and changefreq entirely, so neither is emitted.

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(site.copyUpdated);
  return [
    ...copyPages().map((p) => ({ url: `${site.url}${p.path === "/" ? "" : p.path}`, lastModified })),
    ...(visibility.listed ? [{ url: `${site.url}${visibility.path}`, lastModified }] : []),
  ];
}
