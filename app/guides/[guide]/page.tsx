import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CopyPageView } from "@/components/sections/CopyPage";
import { copyMetadata, copyPages } from "@/lib/sitecopy";

// The guide pages, drafted in content/site-copy/08-guides.md with URLs under /guides/.
const PREFIX = "/guides/";
const find = (guide: string) => copyPages().find((p) => p.path === `${PREFIX}${guide}`);

export const dynamicParams = false;
export function generateStaticParams() {
  return copyPages().filter((p) => p.path.startsWith(PREFIX)).map((p) => ({ guide: p.path.slice(PREFIX.length) }));
}

export async function generateMetadata({ params }: { params: Promise<{ guide: string }> }): Promise<Metadata> {
  const page = find((await params).guide);
  if (!page) return {};
  return copyMetadata(page.path);
}

export default async function Page({ params }: { params: Promise<{ guide: string }> }) {
  const page = find((await params).guide);
  if (!page) notFound();
  return <CopyPageView path={page.path} />;
}
