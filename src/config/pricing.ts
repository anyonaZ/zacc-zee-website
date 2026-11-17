// Numbers the estimator and the brief form use.
//
// FOR ZACC TO DECIDE (open in docs/plans/DECISIONS.md):
// - `price` for each kind of project: a KES range [low, high] for the simplest version.
//   While it is null the estimator shows no price, only the timeline and the phases,
//   and says the price is agreed after a call.
// - `budgetBands`: the budget choices in the brief form. These are proposals.
// - `weeks`: proposed from the portfolio; adjust freely.

export type EstimateKind = "website" | "webapp" | "mobile" | "ai" | "data";

export interface KindRule {
  label: string;
  /** The brief form's project type this kind maps to */
  briefType: "website" | "app" | "ai" | "data";
  /** Build weeks for the simplest version: [fewest, most] */
  weeks: [number, number];
  /** KES for the simplest version, or null until Zacc sets it */
  price: [number, number] | null;
}

export const kinds: Record<EstimateKind, KindRule> = {
  website: { label: "A website with an enquiry form", briefType: "website", weeks: [2, 4], price: null },
  webapp: { label: "A web app or platform", briefType: "app", weeks: [6, 10], price: null },
  mobile: { label: "An Android app", briefType: "app", weeks: [8, 12], price: null },
  ai: { label: "An AI agent pilot", briefType: "ai", weeks: [3, 6], price: null },
  data: { label: "Data reports or dashboards", briefType: "data", weeks: [2, 5], price: null },
};

/** Each answer scales the work (`x`) or adds weeks (`add`). */
export const factors = {
  users: [
    { value: "one", label: "One kind of user", x: 1 },
    { value: "few", label: "Two or three kinds (for example customers and staff)", x: 1.3 },
    { value: "many", label: "Many roles, each with its own permissions", x: 1.6 },
  ],
  payments: [
    { value: "none", label: "No payments", add: [0, 0] },
    { value: "mpesa", label: "M-Pesa payments", add: [1, 2] },
    { value: "full", label: "M-Pesa and bank or card, with payouts or held funds", add: [3, 5] },
  ],
  connections: [
    { value: "none", label: "Nothing to connect", add: [0, 0] },
    { value: "some", label: "One or two (for example an SMS service or your accounting system)", add: [1, 2] },
    { value: "many", label: "Three or more", add: [3, 5] },
  ],
  stage: [
    { value: "idea", label: "An idea", x: 1 },
    { value: "designs", label: "Designs or a prototype", x: 0.9 },
    { value: "live", label: "A live system that needs work", x: 0.85 },
  ],
} as const;

/** Budget choices in the brief form (proposed; "Not sure yet" always stays). */
export const budgetBands = [
  "Under KES 100,000",
  "KES 100,000 to 300,000",
  "KES 300,000 to 750,000",
  "KES 750,000 to 2,000,000",
  "Over KES 2,000,000",
  "Not sure yet",
];

/** Weeks for the plan at the start and for launch and handover at the end. */
export const fixedWeeks = { plan: 1, launch: 1 };
/** Build phases last about this long, each ending with a preview link. */
export const phaseLength = 3;
