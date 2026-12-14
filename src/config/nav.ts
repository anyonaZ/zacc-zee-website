// The public pages, top to bottom: each one is a course of stone in the cross-section menu.
export interface Course {
  href: string;
  label: string;
  note: string;
}

export const courses: Course[] = [
  { href: "/", label: "Home", note: "The capstone" },
  { href: "/work", label: "Work", note: "Case studies" },
  { href: "/services", label: "Services", note: "What you can hire us for" },
  { href: "/ai", label: "AI for business", note: "Agents and automation" },
  { href: "/lab", label: "AI Lab", note: "Projects we are building" },
  { href: "/writing", label: "Writing", note: "Articles and notes" },
  { href: "/how-we-work", label: "How we work", note: "Phases and handover" },
  { href: "/about", label: "About", note: "The founder" },
  { href: "/start", label: "Start a project", note: "The entrance" },
];

/** Links shown in the header on wide screens (Home and Start a project have their own places). */
export const headerLinks = courses.filter((c) => !["/", "/start"].includes(c.href));
