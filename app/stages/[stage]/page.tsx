import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CopyPageView } from "@/components/sections/CopyPage";
import { copyMetadata, copyPages } from "@/lib/sitecopy";

// The seven stage pages, drafted in content/site-copy with URLs under /stages/.
const PREFIX = "/stages/";
const find = (stage: string) => copyPages().find((p) => p.path === `${PREFIX}${stage}`);

export const dynamicParams = false;
export function generateStaticParams() {
  return copyPages().filter((p) => p.path.startsWith(PREFIX)).map((p) => ({ stage: p.path.slice(PREFIX.length) }));
}

export async function generateMetadata({ params }: { params: Promise<{ stage: string }> }): Promise<Metadata> {
  const page = find((await params).stage);
  if (!page) return {};
  return copyMetadata(page.path);
}

export default async function Page({ params }: { params: Promise<{ stage: string }> }) {
  const page = find((await params).stage);
  if (!page) notFound();
  return <CopyPageView path={page.path} />;
}
