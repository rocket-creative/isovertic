import Stripe from "stripe";
import { automationGroups, builderGroups, type BuilderItem } from "@/content/price-builder";

// Online checkout for the price builder. Products and prices are created in Stripe from
// content/price-builder.ts, so the Stripe catalog always matches the published prices.
// Server only.

let client: Stripe | null = null;
export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  if (!client) client = new Stripe(key);
  return client;
}

export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "https://isovertic.com";
}

export const allItems = (): BuilderItem[] => [...builderGroups, ...automationGroups].flatMap((g) => g.items);

const productId = (id: string) => `isv_${id.replace(/-/g, "_")}`;
/** The first website payment varies with the page count, so it is its own product with the amount set at checkout. */
export const SITE_START = { id: "isv_website_start", name: "Website, first payment to start", description: "The first half of the website price. The second half is due at launch." };

const productCache = new Map<string, string>();
const priceCache = new Map<string, string>();

export async function ensureProduct(p: { id: string; name: string; description: string }): Promise<string> {
  const cached = productCache.get(p.id);
  if (cached) return cached;
  const s = stripe();
  try {
    const found = await s.products.retrieve(p.id);
    if (found.name !== p.name || found.description !== p.description || !found.active) {
      await s.products.update(p.id, { name: p.name, description: p.description, active: true });
    }
  } catch (e) {
    if ((e as { code?: string }).code !== "resource_missing") throw e;
    await s.products.create({ id: p.id, name: p.name, description: p.description, url: `${siteUrl()}/pricing`, metadata: { source: "isovertic price builder" } });
  }
  productCache.set(p.id, p.id);
  return p.id;
}

// A Stripe price cannot be changed. When the published amount changes, a new price takes the lookup key
// and the old one is retired, so nobody is charged an old number.
async function ensurePrice(product: string, lookupKey: string, dollars: number, monthly: boolean, nickname: string): Promise<string> {
  const cached = priceCache.get(lookupKey);
  if (cached) return cached;
  const s = stripe();
  const unit = dollars * 100;
  const found = (await s.prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 })).data[0];
  const same = found && found.unit_amount === unit && Boolean(found.recurring) === monthly && found.product === product;
  let id = same ? found.id : undefined;
  if (!id) {
    const created = await s.prices.create({
      product,
      currency: "usd",
      unit_amount: unit,
      ...(monthly ? { recurring: { interval: "month" as const } } : {}),
      lookup_key: lookupKey,
      transfer_lookup_key: true,
      nickname,
    });
    id = created.id;
    if (found) await s.prices.update(found.id, { active: false });
  }
  priceCache.set(lookupKey, id);
  return id;
}

/** The Stripe prices for one builder item: its one time price, its monthly price, or both. */
export async function itemPrices(item: BuilderItem): Promise<{ once?: string; monthly?: string }> {
  const name = item.from ? `${item.name}, starting price` : item.name;
  const product = await ensureProduct({ id: productId(item.id), name, description: item.detail });
  const out: { once?: string; monthly?: string } = {};
  if (item.once !== undefined) out.once = await ensurePrice(product, `${productId(item.id)}_once`, item.once, false, `${item.name}, one time`);
  if (item.monthly !== undefined) out.monthly = await ensurePrice(product, `${productId(item.id)}_monthly`, item.monthly, true, `${item.name}, monthly`);
  return out;
}

/** Creates or updates every product and price. Safe to run again: it only changes what differs. */
export async function syncCatalog() {
  const items = allItems();
  const done: { id: string; once?: string; monthly?: string }[] = [];
  for (let i = 0; i < items.length; i += 4) {
    const batch = await Promise.all(items.slice(i, i + 4).map(async (item) => ({ id: item.id, ...(await itemPrices(item)) })));
    done.push(...batch);
  }
  await ensureProduct(SITE_START);
  const account = await stripe().products.retrieve(SITE_START.id);
  return { livemode: account.livemode, products: done.length + 1, items: done };
}
