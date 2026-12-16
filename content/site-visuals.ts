// Labels for the diagrams placed in content/site-copy with a "Diagram: name" line.
// Every figure here repeats a figure stated in the page copy beside it.
export const snapshotDiagram = {
  label: "How the free snapshot is run",
  steps: [
    { figure: "10", label: "buyer questions" },
    { figure: "4", label: "AI assistants", detail: ["ChatGPT", "Gemini", "Perplexity", "Claude"] },
    { figure: "3", label: "runs of every question" },
    { figure: "1", label: "report, within 24 hours" },
  ],
} as const;

export const priceDiagram = {
  label: "Published website prices compared",
  max: 40000,
  rows: [
    { name: "Life science specialist agencies", from: 15000, to: 40000, value: "$15,000 to $40,000" },
    { name: "Isovertic", from: 0, to: 5995, value: "$5,995", ours: true },
  ],
} as const;

// The ingenious case study, from the 62 searches recorded on December 7, 2026.
// Source: ITL_FINAL/exports/google-ai-check-2026-12-07/RESULTS.md. Every figure here is also
// stated in the page copy beside it. The counts add to 62.
export const searchBoardDiagram = {
  label: "Where ingenious appeared across 62 searches, recorded December 7, 2026",
  tiers: [
    { name: "First on Google", count: 13, tone: "first" },
    { name: "Second or third", count: 15, tone: "top" },
    { name: "Elsewhere on page one", count: 7, tone: "page" },
    { name: "Not on page one", count: 27, tone: "off" },
  ],
} as const;

// Plain questions and comparisons against every other search in the set. The nine are the searches
// phrased as a question or a comparison: how long does it take to make a knockout mouse, conditional
// knockout vs conventional knockout, in house vs outsourced mouse breeding, why do mouse models fail,
// difference between knockin and transgenic mice, C57BL/6J vs C57BL/6N, what is a floxed allele,
// who makes custom knockout mice, how to design a conditional knockout.
export const questionLiftDiagram = {
  label: "Plain questions and comparisons against every other search",
  groups: [
    { name: "Questions and comparisons", searches: 9 },
    { name: "Model names, genes and services", searches: 53 },
  ],
  rows: [
    { name: "On page one", values: [7, 28] },
    { name: "First on Google", values: [3, 10] },
    { name: "Mentioned or linked in an AI answer", values: [6, 27] },
  ],
} as const;

export const aiAnswerDiagram = {
  label: "How often Google's two AI answers mentioned or linked to ingenious, of 62 searches",
  max: 62,
  rows: [
    { name: "AI Overview", value: 29 },
    { name: "AI Mode", value: 24 },
    { name: "At least one of the two", value: 33, ours: true },
  ],
} as const;

// Empty photograph frames. The brief under the label tells the photographer what to shoot.
// "show: false" keeps every empty frame off the page. The briefs stay in content/site-copy for whoever makes the pictures.
export const imageSlot = { label: "Image placeholder", show: false } as const;
export const detailBrief =
  "Photorealistic documentary photograph, natural window light, 50mm lens. Close on hands and the work on the table: a printed page, a laptop edge, a pen. No faces, no logos, no readable text.";

// The moving line under the home hero. Each name matches a page in the footer.
export const industryReel = [
  "CROs",
  "Research models",
  "Reagents and antibodies",
  "Lab equipment",
  "Diagnostics",
  "Medical devices",
  "Biotech",
  "CDMOs",
  "Consulting firms",
] as const;
