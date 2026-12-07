import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CopyPageView } from "@/components/sections/CopyPage";
import { copyMetadata, copyPages } from "@/lib/sitecopy";

// Pages drafted in content/site-copy that do not have a route folder of their own.
const OWN_ROUTE = new Set(["/", "/about", "/contact", "/pricing", "/website-check"]);
// Only single segment paths belong here. Nested paths such as /stages/funding have their own route folder.
const single = (path: string) => !path.slice(1).includes("/");
const find = (slug: string) => copyPages().find((p) => p.path === `/${slug}` && !OWN_ROUTE.has(p.path) && single(p.path));

export const dynamicParams = false;
export function generateStaticParams() {
  return copyPages().filter((p) => !OWN_ROUTE.has(p.path) && single(p.path)).map((p) => ({ slug: p.path.slice(1) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = find((await params).slug);
  if (!page) return {};
  return copyMetadata(page.path);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const page = find((await params).slug);
  if (!page) notFound();
  return <CopyPageView path={page.path} />;
}
