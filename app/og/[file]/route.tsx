import { ImageResponse } from "next/og";
import { copyPages, ogFile as fileFor } from "@/lib/sitecopy";

// One share image per page: the page's own headline, so a link pasted into LinkedIn or Slack says what it is.
// Served at /og/<path with slashes as double underscores>.png, built once at deploy.

export const dynamicParams = false;
export function generateStaticParams() {
  return copyPages().map((p) => ({ file: fileFor(p.path) }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const page = copyPages().find((p) => fileFor(p.path) === file);
  if (!page) return new Response("Not found", { status: 404 });
  const eyebrow = (page.eyebrow ?? "Isovertic").replace(/\s*·\s*/g, "  ·  ");
  const h1 = page.h1.length > 90 ? `${page.h1.slice(0, 88)}…` : page.h1;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#F5F4F0", color: "#14181B", padding: "64px 72px", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: "#0F2C3F" }} />
          <div style={{ fontSize: 26, letterSpacing: 6, textTransform: "uppercase", color: "#0F2C3F" }}>{eyebrow}</div>
        </div>
        <div style={{ display: "flex", fontSize: h1.length > 55 ? 60 : 72, lineHeight: 1.05, fontWeight: 600, letterSpacing: -1.5, maxWidth: 1000 }}>{h1}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: "3px solid #0F2C3F", paddingTop: 24 }}>
          <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: 4 }}>ISOVERTIC</div>
          <div style={{ fontSize: 24, color: "#4A5258" }}>One fee from $4,995. Your money belongs in the lab.</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
