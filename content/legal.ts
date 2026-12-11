// Privacy and terms copy. Plain language, no dashes. Have counsel read both before relying on them in a dispute.

export const legalUpdated = "2026-12-01";

export const privacy = {
  title: "Privacy Policy | ISOVERTIC",
  h1: "Privacy policy",
  lead: "What we collect on this site, why, where it goes, and how to get it removed. Written to be read, not skimmed.",
  sections: [
    { h2: "Who we are", body: [
      "ISOVERTIC is an assumed name of Rocket Creative LLC, 600 Johnson Ave, Suite D5, Bohemia, NY 11716. Questions about this policy go to sales@isovertic.com or 631 816 9577.",
    ]},
    { h2: "What we collect and why", body: [
      "Contact and checkout forms: your name, work email, company website, and the answers you type. We use them to reply, to run the engagement you asked about, and for nothing else. We do not sell or rent them.",
      "Payments: handled by Stripe. Card and bank details go to Stripe directly and never touch our servers. We receive the payment status, the plan you chose, your email, and the last four digits of the payment method. Stripe's own policy governs what Stripe holds.",
      "Email: notifications and receipts are sent through Resend from sales@isovertic.com. We do not use open or click tracking on those emails.",
      "Server logs: our host, Vercel, keeps standard request logs (IP address, user agent, pages requested) for security and debugging.",
    ]},
    { h2: "What we do not collect", body: [
      "This site runs no advertising pixels, no third party analytics, and no cookies for tracking. There is no Meta pixel and no Google Analytics tag. If that changes, this page will say so and a consent notice will appear first.",
    ]},
    { h2: "Where it is stored", body: [
      "Form and checkout records are stored in a Supabase database in the United States with row level security enabled and no public access. Payment records live in Stripe. Email delivery records live in Resend for 30 days.",
    ]},
    { h2: "Who sees it", body: [
      "The ISOVERTIC team, and the processors named above (Stripe, Supabase, Resend, Vercel) to the extent needed to run their service. No one else, unless the law requires it.",
    ]},
    { h2: "How long we keep it", body: [
      "Lead records: 24 months from last contact. Client records: the life of the engagement plus seven years for tax and accounting. Email delivery logs: 30 days.",
    ]},
    { h2: "Your choices", body: [
      "Email sales@isovertic.com to see what we hold about you, correct it, or have it deleted. We answer inside five business days. Deleting a record does not delete Stripe's record of a completed payment, which we are required to keep.",
    ]},
    { h2: "Healthcare clients", body: [
      "This site is not a covered entity and does not collect protected health information. For clients who are covered entities, the HIPAA form and call stack we build runs on infrastructure under a business associate agreement, documented in the client agreement.",
    ]},
    { h2: "Changes", body: [
      "The date at the top of this page moves when the policy changes. Material changes get an email to active clients.",
    ]},
  ],
};

export const terms = {
  title: "Terms of Service | ISOVERTIC",
  h1: "Terms of service",
  lead: "The terms that apply when you buy on this site. If you sign a separate client agreement with us, that agreement controls where the two differ.",
  sections: [
    { h2: "The parties", body: [
      "Services are provided by Rocket Creative LLC, doing business as ISOVERTIC, 600 Johnson Ave, Suite D5, Bohemia, NY 11716. You are the company named at checkout.",
    ]},
    { h2: "What you are buying", body: [
      "The services you selected at checkout, as the pricing page describes them on the date of purchase. Ad spend is not included in our fees. Ads run in accounts you own, and you pay the platforms directly.",
    ]},
    { h2: "Billing", body: [
      "A website is one fixed price, paid in two payments: half to start and half at launch. A Findability Build can also be paid in full at the start. Other one time services are paid in full at checkout. Monthly services are billed at the start of each month, by card or bank debit through Stripe.",
      "There is no 12 month contract. You can stop any monthly service with 30 days notice. A service with a stated minimum, such as the quarterly content plan, runs for that minimum first.",
      "Bank debits can take up to four business days to settle. Work starts when the first payment settles.",
    ]},
    { h2: "What you provide", body: [
      "Access to your domain and to any accounts the work needs, a point of contact who can approve work within 48 hours, and one expert on your team who approves the science before it is published. Delays on your side extend delivery dates by the same period.",
    ]},
    { h2: "Ownership", body: [
      "You own the website code, content, and ad accounts produced for you, from the day they are delivered and paid for. ISOVERTIC keeps its templates and internal tools.",
    ]},
    { h2: "Results", body: [
      "Each service carries the deliverables stated on the pricing page. We do not guarantee search rankings, recommendations by AI assistants, leads, or revenue. AI answers change every time someone asks, and no one controls them.",
    ]},
    { h2: "Refunds and disputes", body: [
      "Fees for work already delivered and months already served are not refunded. A payment disputed with your bank while services were delivered is treated as a breach; talk to us first, we answer the same business day. Disputes not resolved by conversation go to arbitration in Suffolk County, New York, under New York law.",
    ]},
    { h2: "Liability", body: [
      "Our total liability under any engagement is capped at the fees you paid in the three months before the claim. We are not liable for ad platform policy decisions, search engine ranking changes, or what AI assistants say.",
    ]},
    { h2: "Changes", body: [
      "The date at the top moves when these terms change. Changes apply to new purchases. Work already under way keeps the terms in place when it was bought.",
    ]},
  ],
};
