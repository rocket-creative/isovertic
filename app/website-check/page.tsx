import type { Metadata } from "next";
import { CopyPageView } from "@/components/sections/CopyPage";
import { WebsiteCheck } from "@/components/sections/WebsiteCheck";
import { JsonLd } from "@/components/ui/JsonLd";
import { copyMetadata, copyPage } from "@/lib/sitecopy";
import { webApplicationLd } from "@/lib/schema";
import { checkSite } from "@/lib/sitecheck";

const PATH = "/website-check";
export const maxDuration = 30;

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ url?: string }> }): Promise<Metadata> {
  const base = copyMetadata(PATH);
  // A result page is one visitor's site, not something to index.
  return (await searchParams).url ? { ...base, robots: { index: false, follow: true } } : base;
}

export default async function Page({ searchParams }: { searchParams: Promise<{ url?: string }> }) {
  const url = (await searchParams).url?.slice(0, 300);
  const report = url ? await checkSite(url) : undefined;
  const page = copyPage(PATH)!;
  return (
    <>
      <JsonLd data={webApplicationLd({ name: "Isovertic Website Check", description: page.description, path: PATH })} />
      <CopyPageView path={PATH} tool={<WebsiteCheck value={url} report={report} />} />
    </>
  );
}
