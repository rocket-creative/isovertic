import { NextResponse, type NextRequest } from "next/server";
import { syncCatalog } from "@/lib/stripe";

// Creates or updates every published product and price in Stripe. Run after a price change.
// Needs the STRIPE_SYNC_SECRET header value, so nobody else can trigger it.
export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_SYNC_SECRET;
  if (!secret || request.headers.get("x-sync-secret") !== secret) return new NextResponse("Not found", { status: 404 });
  try {
    return NextResponse.json(await syncCatalog());
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
