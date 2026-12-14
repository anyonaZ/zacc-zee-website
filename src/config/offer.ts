// What ZaccZee Tech sells, in one place: the home page cards, the Services page,
// the brief form and the estimator all read from here.
//
// FOR ZACC TO CONFIRM: the typical lengths (`weeks`) are proposals written from the
// projects in the portfolio, not promises. Change them here and every page follows.

export type ServiceId = "app" | "ai" | "data";

export interface Service {
  id: ServiceId;
  n: string;
  title: string;
  /** One sentence, used on the home page and the Services page */
  text: string;
  /** Three short items for the home page card */
  items: string[];
  /** Who it is for, in one sentence */
  for: string;
  /** What the client receives */
  deliverables: string[];
  /** Typical length, plain words */
  weeks: string;
  /** Case studies that show this service (slugs in src/content/work) */
  proof: string[];
}

export const services: Service[] = [
  {
    id: "ai",
    n: "01",
    title: "AI agents and automation",
    text: "AI that takes repetitive work off your team, such as reading documents, answering customers and drafting reports, with a person approving what matters.",
    items: ["Reading statements and KYC documents", "Customer support on WhatsApp and web", "Reports and research drafted for you"],
    for: "Fintechs, lenders and other companies that want AI to save real hours, and want to know where to start and how to keep it safe.",
    deliverables: [
      "A readiness session: where time and money go, and a ranked list of tasks worth automating",
      "One pilot agent on one process, using your real data, measured against how the work is done today",
      "Access rules, human review steps and a log of everything the agent does",
      "Training for the staff who will work with it",
      "A monthly report on time and money saved",
    ],
    weeks: "A readiness session in about a week; a pilot in 3 to 6 weeks",
    proof: ["research-ai-agents", "field-sales-crm"],
  },
  {
    id: "app",
    n: "02",
    title: "Apps and payment platforms",
    text: "Web apps, Android apps and back-office systems with M-Pesa built in, from first sketch to launch.",
    items: ["Marketplaces and booking", "M-Pesa and bank payments", "CRMs and internal tools"],
    for: "Businesses that need their own app, marketplace, booking system or internal tool, rather than another spreadsheet.",
    deliverables: [
      "A working web app, Android app or both, with screens for your customers and your staff",
      "Payments through M-Pesa or your bank, with a ledger you can check line by line",
      "Roles and permissions, so each person sees only what they should",
      "Hosting set up in your name, with backups",
      "The code in your own repository, and a short handbook",
    ],
    weeks: "A first release in 6 to 12 weeks, delivered in phases",
    proof: ["i12farm", "field-sales-crm", "point-of-sale"],
  },
  {
    id: "data",
    n: "03",
    title: "Data and analytics",
    text: "We go through your sales, stock and payment records and show you where money is leaking, in a report you can act on.",
    items: ["Profit leaks and fraud signals", "Health scores and forecasts", "Branded client reports"],
    for: "Shops, restaurants, lenders and other businesses with records they never have time to study.",
    deliverables: [
      "A review of your sales, stock and payment records, cleaned and joined",
      "Profit leaks, unusual transactions and slow stock, found and explained",
      "Health scores and simple forecasts for each branch, product or customer",
      "Reports in your brand, ready to share, that can run every month",
    ],
    weeks: "A first report in 2 to 4 weeks",
    proof: ["biz-metrics"],
  },
];

/** Smaller things we also do, shown under the three services */
export const alsoOffer = [
  { title: "Websites that bring enquiries", text: "Fast sites with protected quote forms and email alerts.", proof: "advisor-websites" },
  { title: "Care after launch", text: "Updates, fixes and monitoring for systems we built, or ones you already have." },
  { title: "A second opinion", text: "A review of an existing system or a supplier's proposal, in plain words." },
];

/** The kinds of project a visitor can choose in the brief form */
export const projectTypes = [
  { value: "app", label: "An app or platform" },
  { value: "website", label: "A website" },
  { value: "ai", label: "AI agents and automation" },
  { value: "data", label: "Data and analytics" },
  { value: "unsure", label: "Not sure yet" },
] as const;
