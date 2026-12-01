import { automationGroups, builderCopy as c, builderGroups, type BuilderItem } from "@/content/price-builder";

// The arithmetic behind the price builder. The page uses it to show totals and the checkout uses it
// to charge, so a buyer is never charged a figure the page did not show.

export type ListName = "web" | "automation";
export type Qty = Record<string, number>;

export const listItems = (list: ListName): BuilderItem[] => (list === "web" ? builderGroups : automationGroups).flatMap((g) => g.items);

export function totals(list: ListName, qty: Qty) {
  const web = list === "web";
  const items = listItems(list);
  const pagePrice = items.find((i) => i.id === "pages")?.once ?? 0;
  const picked = items.filter((i) => qty[i.id]);
  const onceList = picked.reduce((s, i) => s + (i.once ?? 0) * qty[i.id], 0);
  const monthlyList = picked.reduce((s, i) => s + (i.monthly ?? 0) * qty[i.id], 0);
  const site = picked.find((i) => i.choice === "site");
  // Above the cap the difference comes off, up to the largest discount. Past that the bill is list less that discount.
  const discount = web ? Math.min(c.maxDiscount, Math.max(0, monthlyList - c.capFrom)) : 0;
  // At the cap the standard build is free. The audit credit is for buyers below it, so the two never stack.
  const buildCredit = web && site && monthlyList >= c.capFrom ? Math.min(c.freeBuildValue, site.once ?? 0) : 0;
  const credit = !buildCredit && qty.audit && site ? c.auditCredit : 0;
  // What is left of the website is paid half to start and half at launch. The audit credit comes off the launch half.
  const siteCost = (site?.once ?? 0) + (site ? (qty.pages ?? 0) * pagePrice : 0) - buildCredit;
  // An odd dollar goes on the first half, so both halves are whole dollars.
  const atLaunch = Math.max(0, siteCost - Math.ceil(siteCost / 2) - credit);
  const once = onceList - buildCredit - credit;
  const dueNow = once - atLaunch;
  const from = picked.some((i) => i.from);
  // One time items that are not part of the website are paid in full at checkout.
  const otherOnce = picked.filter((i) => !(site && (i.choice === "site" || i.id === "pages"))).reduce((s, i) => s + (i.once ?? 0) * qty[i.id], 0);
  return {
    picked,
    once,
    monthly: monthlyList - discount,
    monthlyList,
    discount,
    buildCredit,
    credit,
    atLaunch,
    dueNow,
    site: Boolean(site),
    gap: web && monthlyList > 0 && monthlyList < c.capFrom ? c.capFrom - monthlyList : 0,
    from,
    /** The part of the website paid at checkout. */
    siteNow: site ? dueNow - otherOnce : 0,
    /** Charged at checkout: what is due to start plus the first month. */
    payNow: dueNow + monthlyList - discount,
    /** A buyer can pay online when every price is fixed and no volume discount applies. Anything else is priced in writing first. */
    selfServe: picked.length > 0 && !from && discount === 0 && buildCredit === 0,
  };
}
