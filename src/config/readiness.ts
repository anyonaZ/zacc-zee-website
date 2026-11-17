// The AI readiness check on /ai/readiness.
// Each answer can add readiness points (`r`, 0 to 3) and point to tasks worth automating
// (`o`, weights for the opportunities below). Scored in the visitor's browser; nothing
// is sent unless they choose to send it.

export interface Opportunity { id: string; title: string; why: string; pilot: string }

export const opportunities: Opportunity[] = [
  { id: "chat", title: "Answering customer questions on WhatsApp and the web", why: "Many of your customers ask the same questions, and answering them takes staff time every day.", pilot: "An assistant that answers the common questions at any hour and hands the rest to a person." },
  { id: "docs", title: "Reading documents into your system", why: "Staff type information from paper, PDFs or statements by hand.", pilot: "An agent that reads each document, fills in the record and flags anything unclear for a person to check." },
  { id: "reports", title: "Daily sales, stock and cash summaries", why: "Seeing yesterday’s numbers depends on someone putting them together.", pilot: "A short summary in plain words every morning, on WhatsApp or by email, with anything unusual pointed out." },
  { id: "followup", title: "Following up payments and leads", why: "Reminders depend on memory and phone calls, so some are missed.", pilot: "Polite reminders sent on schedule, replies recorded, and anything difficult handed to a person." },
  { id: "knowledge", title: "Answering staff questions from your own documents", why: "Staff ask a manager for prices, policies and procedures.", pilot: "An assistant that answers from your handbook and documents, and shows where each answer came from." },
  { id: "research", title: "Research and summaries", why: "Hours go into reading reports, tenders and news.", pilot: "An agent that gathers the week’s sources and writes a short summary with links, for a person to review." },
];

export interface Option { label: string; r?: number; o?: Record<string, number> }
export interface Question { id: string; text: string; options: Option[] }

export const questions: Question[] = [
  { id: "messages", text: "How many customer messages and calls do you get on a typical day?", options: [
    { label: "Fewer than 10", o: { chat: 0 } }, { label: "10 to 50", o: { chat: 1 } },
    { label: "50 to 200", o: { chat: 2 } }, { label: "More than 200", o: { chat: 3 } },
  ] },
  { id: "repeat", text: "How many of them ask the same few questions?", options: [
    { label: "Few", o: { chat: 0 } }, { label: "Some", o: { chat: 1 } },
    { label: "Most", o: { chat: 2 } }, { label: "Almost all", o: { chat: 3 } },
  ] },
  { id: "typing", text: "How often do staff type information from paper, PDFs or statements into a system?", options: [
    { label: "Never", o: { docs: 0 } }, { label: "About once a month", o: { docs: 1 } },
    { label: "Every week", o: { docs: 2 } }, { label: "Every day", o: { docs: 3 } },
  ] },
  { id: "numbers", text: "How do you see yesterday’s sales, stock or cash?", options: [
    { label: "We can’t, easily", r: 0, o: { reports: 3 } }, { label: "Someone puts it together by hand", r: 1, o: { reports: 3 } },
    { label: "A report from our system", r: 2, o: { reports: 1 } }, { label: "A live dashboard", r: 3, o: { reports: 0 } },
  ] },
  { id: "records", text: "Where are most of your records kept?", options: [
    { label: "On paper", r: 0 }, { label: "In spreadsheets", r: 1 },
    { label: "In a business system (till, accounting, M-Pesa statements)", r: 2 }, { label: "In several systems that share data", r: 3 },
  ] },
  { id: "followup", text: "How are unpaid invoices, repayments or new leads followed up?", options: [
    { label: "Often they are not", r: 0, o: { followup: 3 } }, { label: "From memory and phone calls", r: 1, o: { followup: 3 } },
    { label: "From a list or spreadsheet", r: 2, o: { followup: 2 } }, { label: "With automatic reminders", r: 3, o: { followup: 0 } },
  ] },
  { id: "knowledge", text: "When staff need a price, policy or procedure, they…", options: [
    { label: "Ask a manager", r: 0, o: { knowledge: 3 } }, { label: "Search shared folders or chats", r: 1, o: { knowledge: 2 } },
    { label: "Check a written handbook", r: 2, o: { knowledge: 1 } }, { label: "Search a knowledge base", r: 3, o: { knowledge: 0 } },
  ] },
  { id: "research", text: "How many hours a week go into reading and summarising reports, tenders or news?", options: [
    { label: "None", o: { research: 0 } }, { label: "Under 2 hours", o: { research: 1 } },
    { label: "2 to 8 hours", o: { research: 2 } }, { label: "More than 8 hours", o: { research: 3 } },
  ] },
  { id: "owner", text: "Who would look after an AI project?", options: [
    { label: "No one yet", r: 0 }, { label: "Me, alongside everything else", r: 1 },
    { label: "A manager with some time for it", r: 2 }, { label: "A small team", r: 3 },
  ] },
  { id: "data", text: "How do you feel about customer data being processed by an outside AI service?", options: [
    { label: "We have not thought about it", r: 0 }, { label: "It must never leave our premises", r: 1 },
    { label: "Only with strict controls", r: 2 }, { label: "Fine with known, trusted providers", r: 3 },
  ] },
];

export const levels = [
  { min: 70, name: "Ready to roll out", text: "Your records and ownership are in good shape. A pilot can move quickly, and a rollout can follow once it proves its value." },
  { min: 40, name: "Ready for a pilot", text: "You have enough in place to test one agent on one process. The pilot will also show what to tidy up before a wider rollout." },
  { min: 0, name: "Start with the basics", text: "The quickest win may be getting your records into one place first. A small, well-chosen pilot can still work, and pays for that groundwork." },
];

/** Shown when the visitor says customer data must never leave their premises */
export const privateNote = "You said customer data must stay on your premises. That is possible: the agent can run on an open model on your own server, at a higher set-up cost.";
