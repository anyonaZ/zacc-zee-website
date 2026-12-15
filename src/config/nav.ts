// The public pages, top to bottom: each one is a course of stone in the cross-section menu.
export interface Course {
  href: string;
  label: string;
  note: string;
}

export const courses: Course[] = [
  { href: "/", label: "Home", note: "The capstone" },
  { href: "/work", label: "Work", note: "Case studies, in real use" },
  { href: "/services", label: "Services", note: "What you receive, and how long" },
  { href: "/ai", label: "AI for business", note: "Agents that save your team hours" },
  { href: "/lab", label: "AI Lab", note: "AI projects for Kenyan fintechs" },
  { href: "/writing", label: "Writing", note: "Practical articles" },
  { href: "/how-we-work", label: "How we work", note: "Five phases; you own everything" },
  { href: "/about", label: "About", note: "Who builds your system" },
  { href: "/start", label: "Start a project", note: "The entrance" },
];

/** Links shown in the header on wide screens (Home and Start a project have their own places). */
export const headerLinks = courses.filter((c) => !["/", "/start"].includes(c.href));
