// Contact details come from contact.yml in the brand repo, through PUBLIC_CONTACT_*
// variables (.env.local locally, project settings on Cloudflare). Never type them here.
const env = import.meta.env;

function read(key: string): string {
  return ((env as Record<string, string | undefined>)[`PUBLIC_CONTACT_${key}`] ?? "").trim();
}

const phone = read("PHONE");
const whatsapp = read("WHATSAPP") || phone; // Zacc's decision: WhatsApp uses the phone number

if (!phone || !read("EMAIL")) {
  console.warn("[site] PUBLIC_CONTACT_PHONE or PUBLIC_CONTACT_EMAIL is empty: run `npm run brand`, or set them in Cloudflare.");
}

export const site = {
  name: "ZaccZee Tech",
  tagline: "The Tech you need is with us",
  description:
    "ZaccZee Tech builds AI agents, web and mobile apps and M-Pesa payment systems for Kenyan fintechs and growing businesses, in clear phases you can see.",
};

export const contact = {
  company: read("COMPANY") || "ZaccZee Tech",
  fullName: read("FULL_NAME"),
  title: read("TITLE"),
  phone: phone || "[PHONE]",
  email: read("EMAIL") || "[EMAIL]",
  website: read("WEBSITE"),
  address: read("ADDRESS"),
  whatsappUrl: whatsapp
    ? `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hello ZaccZee Tech, I'd like to talk about a project.")}`
    : "",
  phoneUrl: phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "",
  emailUrl: read("EMAIL") ? `mailto:${read("EMAIL")}` : "",
};

/** The one-line company details, in the order the brand's header guide sets. Empty values are left out. */
export const detailsLine = [contact.company, phone, read("EMAIL"), contact.website, contact.address].filter(Boolean).join("  |  ");
