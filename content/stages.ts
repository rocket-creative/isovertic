// The seven research stages as rows: the big number, what is happening and who looks you up,
// and the one time price we suggest for that stage (George, 2026-12-14). Paths stay as they were.
export type StageRow = {
  n: number;
  title: string;
  where: string;
  who: string;
  href: string;
  price: string;
  build: string;
};

export const stageRowsLabel = "The seven research stages, who looks you up at each, and the one time price we suggest";

export const stageRows: readonly StageRow[] = [
  { n: 1, title: "Explain a new idea", where: "You are starting a project.", who: "Collaborators, grant reviewers and people who might join your lab.", href: "/stages/the-question", price: "$1,295", build: "Research Page" },
  { n: 2, title: "Show the work is active", where: "The project is running, but your public pages have not changed in a while.", who: "Funders and collaborators checking that it is still moving.", href: "/stages/work-underway", price: "$1,295", build: "Research Page" },
  { n: 3, title: "Share a first result", where: "You have a paper, a preprint or a poster.", who: "Other scientists, your tech transfer office and reporters.", href: "/stages/the-first-finding", price: "$1,295", build: "Research Page" },
  { n: 4, title: "Find a validation partner", where: "You need another lab, a hospital or a company to test the work.", who: "Possible partners looking for what you need and who to contact.", href: "/stages/outside-validation", price: "$5,995", build: "Findability Build" },
  { n: 5, title: "Prepare for investors", where: "You plan to raise money, or you just pitched.", who: "Investors checking the science, the team and the next milestone.", href: "/stages/funding", price: "$5,995", build: "Findability Build" },
  { n: 6, title: "Launch the company", where: "You have formed a company around the research.", who: "Investors, first hires and partners looking for the science behind the new name.", href: "/stages/becoming-a-company", price: "$5,995", build: "Findability Build" },
  { n: 7, title: "Help buyers find your product", where: "You sell a product or a service.", who: "Buyers and purchasing teams comparing options before they contact you.", href: "/stages/selling-a-real-product", price: "$9,995", build: "Full Build" },
];

export const stageRowsNote = "Suggested prices, paid once. No monthly retainer. If you are between stages, we will tell you which build fits.";
