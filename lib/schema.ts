import { site } from "./site";
import { people, type Person } from "@/content/people";

const orgId = `${site.url}/#org`;
const personId = `${site.url}/#george`;
// The date the current prices took effect ($1,295, $5,995 and $9,995 one time, care plans from $95 a month; George, 2026-12-14).
const PRICE_CURRENT = "2026-12-14";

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

export function serviceLd(name: string, description: string, path: string, areaServed?: { "@type": string; name: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: `${site.url}${path}`,
    provider: { "@id": orgId },
    areaServed: areaServed ?? { "@type": "Country", name: "United States" },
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
  return slug === "george-stoff" ? { "@id": personId } : { "@id": `${site.url}/#${slug}` };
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

// A named person at the firm. The @id is the one the organization's founder and employee fields point at.
export function personLd(p: Person) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    ...personRef(p.slug),
    name: p.name,
    jobTitle: p.title,
    description: p.short,
    url: `${site.url}/about`,
    worksFor: { "@id": orgId },
    knowsAbout: p.knowsAbout,
    ...(p.alumniOf ? { alumniOf: p.alumniOf.map((name) => ({ "@type": "CollegeOrUniversity", name })) } : {}),
    ...(p.sameAs ? { sameAs: p.sameAs } : {}),
  };
}

// The site itself, so search engines show the right site name.
export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: "Isovertic",
    alternateName: "ISOVERTIC",
    url: site.url,
    publisher: { "@id": orgId },
    inLanguage: "en-US",
  };
}

// One page: what it is, who publishes it, and when its copy last changed.
export function webPageLd(a: { name: string; description: string; path: string; dateModified: string }) {
  const url = `${site.url}${a.path === "/" ? "" : a.path}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: a.name,
    description: a.description,
    dateModified: a.dateModified,
    isPartOf: { "@id": `${site.url}/#website` },
    about: { "@id": orgId },
    author: { "@id": orgId },
    publisher: { "@id": orgId },
    inLanguage: "en-US",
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

// Only an offer with a unit (the care plans) is priced per month. The builds are one time fees, and
// marking them monthly would tell search engines and AI tools the opposite of what the page says.
export function offersLd(name: string, offers: { name: string; price: number; unit?: string }[], path: string) {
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
      ...(o.unit
        ? {
            description: `$${o.price.toLocaleString("en-US")} ${o.unit}`,
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: o.price,
              priceCurrency: "USD",
              unitCode: "MON",
              unitText: "month",
              validFrom: PRICE_CURRENT,
            },
          }
        : {}),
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
    alternateName: "ISOVERTIC",
    legalName: site.legalName,
    url: site.url,
    sameAs: [site.linkedin],
    logo: imageLd("logo"),
    image: imageLd("og"),
    description: a.description,
    slogan: "We get you found. Your money belongs in the lab.",
    telephone: site.phone,
    email: site.email,
    founder: { "@id": personId },
    employee: people.filter((p) => p.slug === "george-stoff" || p.slug === "kristen-coughlin").map((p) => personRef(p.slug)),
    knowsAbout: a.knowsAbout,
    areaServed: { "@type": "Country", name: "United States" },
    priceRange: "$1,295, $5,995 or $9,995, one time. Care plans from $95 a month.",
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
