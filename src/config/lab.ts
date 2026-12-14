// The AI Lab: five working projects for Kenyan fintechs, built in the open.
// Change a project's `status` as it moves; add `demo` or `writeup` links only once they exist.
// Nothing here may claim a result that has not been measured.

export type LabStatus = "building" | "planned";

export interface LabProject {
  id: string;
  name: string;
  status: LabStatus;
  /** One line under the name */
  tagline: string;
  /** The problem, as a fintech team would describe it */
  problem: string;
  /** What it will do, in plain words */
  does: string[];
  /** The skills it proves, for a technical reader */
  shows: string[];
  /** An optional note in a highlighted box (privacy, licence) */
  note?: string;
  /** Links, added only once they work */
  demo?: string;
  writeup?: string;
}

export const statusLabel: Record<LabStatus, string> = {
  building: "Being built now",
  planned: "Planned",
};

export const labProjects: LabProject[] = [
  {
    id: "statement-analyst",
    name: "M-Pesa statement analyst",
    status: "building",
    tagline: "A statement PDF in, a clear picture of someone’s cash flow out.",
    problem:
      "Lenders, SACCOs and landlords read M-Pesa statements line by line to judge whether someone can pay. It takes time, and a pattern buried in hundreds of lines is easy to miss.",
    does: [
      "Upload a statement PDF and see money in and money out sorted into categories, month by month",
      "Red flags called out plainly, such as heavy betting, repeated Fuliza use or income that stops",
      "A short credit-readiness summary that a loan officer can read in a minute",
    ],
    shows: ["Reading PDF documents", "Structured output a system can use", "Careful prompt design"],
    note:
      "The statement is unlocked, read and stripped of names and phone numbers inside your own browser. Only the anonymised lines are analysed, and nothing is stored. The public demo will use sample statements.",
  },
  {
    id: "compliance-copilot",
    name: "Compliance copilot",
    status: "planned",
    tagline: "Questions about Kenyan financial rules, answered with the clause to prove it.",
    problem:
      "Compliance teams search long documents by hand: the CBK prudential guidelines, the Data Protection Act 2019 and the anti-money-laundering rules. A wrong answer is costly, and an answer without a source cannot be trusted.",
    does: [
      "Ask a question in plain English and get a plain answer",
      "Every answer quotes and cites the exact clause it relies on",
      "Says so when the documents do not answer the question, instead of guessing",
    ],
    shows: ["Answers grounded in your own documents (retrieval)", "Citations", "Prompt caching to keep running costs low"],
  },
  {
    id: "support-agent",
    name: "Support agent in Swahili, Sheng and English",
    status: "planned",
    tagline: "The everyday tickets handled in the language your customers write in.",
    problem:
      "Most support tickets are the same few: an STK push that failed, a reversal that has not arrived, a balance that looks wrong. Customers write in Swahili, Sheng and English, often in one message.",
    does: [
      "Understands the message and replies in the customer’s own language",
      "Checks a balance or opens a reversal request through test tools, never real accounts",
      "Passes hard or sensitive cases to a person, with a summary so the customer does not repeat themselves",
    ],
    shows: ["Tool use", "Agent loops", "Guardrails and hand-over to people"],
  },
  {
    id: "loan-reviewer",
    name: "Loan application reviewer",
    status: "planned",
    tagline: "A drafted risk memo, checked by a second AI, decided by a person.",
    problem:
      "Credit officers spend hours turning an application and its documents into a risk memo, and the quality depends on who wrote it and how busy they were.",
    does: [
      "Reads the application and its documents and drafts a risk memo",
      "A second AI reviews the memo and flags weak reasoning or missing evidence",
      "Tested against a set of example applications, so its quality is measured rather than assumed. A person always makes the decision",
    ],
    shows: ["Two AI agents working together", "AI checking AI (LLM-as-judge)", "Evaluations"],
  },
  {
    id: "daraja-mcp",
    name: "M-Pesa (Daraja) MCP server",
    status: "planned",
    tagline: "An open-source way to connect AI assistants to M-Pesa, safely.",
    problem:
      "Developers who want an AI assistant to work with M-Pesa have to wire up Safaricom’s Daraja API themselves, and get the safety right on their own.",
    does: [
      "An open-source server that connects AI assistants such as Claude to Daraja through MCP, the open standard for giving AI tools",
      "Read-only by default, with the sandbox as the starting point",
      "Free for any developer to use, read and improve",
    ],
    shows: ["Model Context Protocol (MCP)", "Safe access to payment systems", "Open source"],
    note: "The code will be published openly once the first version works.",
  },
];

/** What every project's write-up will cover */
export const writeupParts = [
  { t: "The problem", d: "Who has it, and how it is handled today." },
  { t: "Hours saved", d: "Measured against doing the work by hand, not guessed." },
  { t: "Cost to run", d: "What 1,000 runs cost, in Kenyan shillings." },
  { t: "What went wrong", d: "The mistakes, the dead ends, and what we changed." },
];
