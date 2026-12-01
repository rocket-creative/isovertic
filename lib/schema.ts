import { site } from "./site";
import { people } from "@/content/people";

const orgId = `${site.url}/#org`;
const personId = `${site.url}/#george`;
const PRICE_CURRENT = "2026-09-14";

function imageLd(which: "og" | "logo") {
  const img = site.images[which];
  const url = `${site.url}${img.url}`;
  return {
    "@type": "ImageObject",
    "@id": `${url}#image`,
    url,
    contentUrl: url,
    width: img.width,
    height: img.height,
    caption: img.alt,
    encodingFormat: "image/png",
  };
}

export function serviceLd(name: string, description: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: `${site.url}${path}`,
    provider: { "@id": orgId },
    areaServed: "United States",
  };
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

function personRef(slug: string) {
  return slug === "george-stoff" ? { "@id": personId } : { "@id": `${site.url}/people/${slug}#person` };
}

export function articleLd(a: { title: string; description: string; slug: string; datePublished: string; dateModified: string; author: string; reviewedBy?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    datePublished: a.datePublished,
    dateModified: a.dateModified,
    author: personRef(a.author),
    ...(a.reviewedBy ? { reviewedBy: personRef(a.reviewedBy) } : {}),
    publisher: { "@id": orgId },
    image: imageLd("og"),
    articleSection: "Field notes",
    mainEntityOfPage: `${site.url}/field-notes/${a.slug}`,
  };
}

// Standards, decision guides, and compliance pages: Article with the founder as author and the firm as publisher.
export function resourceLd(r: { headline: string; description: string; path: string; datePublished: string; dateModified: string; section?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: r.headline,
    description: r.description,
    datePublished: r.datePublished,
    dateModified: r.dateModified,
    author: { "@id": personId },
    publisher: { "@id": orgId },
    image: imageLd("og"),
    mainEntityOfPage: `${site.url}${r.path}`,
    articleSection: r.section ?? "Resources",
  };
}

// The free tools: PaperBrief and the AI visibility snapshot.
export function webApplicationLd(a: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: a.name,
    description: a.description,
    url: `${site.url}${a.path}`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    provider: { "@id": orgId },
    author: { "@id": personId },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${site.url}${it.path}`,
    })),
  };
}

export function offersLd(name: string, offers: { name: string; price: number }[], path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    url: `${site.url}${path}`,
    provider: { "@id": orgId },
    offers: offers.map((o) => ({
      "@type": "Offer",
      name: o.name,
      price: o.price,
      priceCurrency: "USD",
      url: `${site.url}${path}`,
      validFrom: PRICE_CURRENT,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: o.price,
        priceCurrency: "USD",
        unitCode: "MON",
        unitText: "month",
        validFrom: PRICE_CURRENT,
      },
    })),
  };
}

// The organization as the rewritten site describes it: a life science marketing agency with published,
// itemized prices.
export function agencyLd(a: { description: string; knowsAbout: readonly string[]; offers: readonly { name: string; price: number; unit?: string }[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": orgId,
    name: "Isovertic",
    alternateName: site.name,
    legalName: site.legalName,
    url: site.url,
    sameAs: [site.linkedin],
    logo: imageLd("logo"),
    image: imageLd("og"),
    description: a.description,
    slogan: "Websites and AI visibility for life science companies.",
    telephone: site.phone,
    email: site.email,
    founder: { "@id": personId },
    employee: people.map((p) => personRef(p.slug)),
    knowsAbout: a.knowsAbout,
    areaServed: { "@type": "Country", name: "United States" },
    priceRange: "$4,999 for a website. Monthly services from $49.",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Published prices",
      itemListElement: a.offers.map((o) => ({
        "@type": "Offer",
        name: o.name,
        price: o.price,
        priceCurrency: "USD",
        ...(o.unit ? { description: `$${o.price.toLocaleString("en-US")} ${o.unit}` } : {}),
        url: `${site.url}/pricing`,
      })),
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    contactPoint: { "@type": "ContactPoint", telephone: site.phone, email: site.email, contactType: "sales", url: `${site.url}/contact` },
  };
}
