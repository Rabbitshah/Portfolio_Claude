export const NAV_ITEMS = [
  { id: "about", label: "ABOUT", href: "/#about" },
  { id: "experience", label: "EXPERIENCE", href: "/#experience" },
  { id: "projects", label: "PROJECTS", href: "/#projects" },
  { id: "research", label: "RESEARCH", href: "/research" },
  { id: "certifications", label: "CERTIFICATIONS", href: "/#certifications" },
  { id: "skills", label: "SKILLS", href: "/#skills" },
  { id: "contact", label: "CONTACT", href: "/#contact" },
] as const;

// Flip to true when the page exists (research in Run C, drive in Run D).
export const PAGES_LIVE = {
  research: true,
  drive: true,
  gallery: true,
} as const;

export type NavId = (typeof NAV_ITEMS)[number]["id"];

// The items both the desktop nav and the mobile menu show.
export const VISIBLE_NAV_ITEMS = NAV_ITEMS.filter(
  (item) =>
    (item.id !== "research" || PAGES_LIVE.research) &&
    (item.id !== "projects" || PAGES_LIVE.gallery),
);

export const GITHUB_URL = "https://github.com/Rabbitshah";
export const LINKEDIN_URL = "https://www.linkedin.com/in/maanav-shah-64217424a";

// No CV file yet: the button renders disabled until this is set to a URL.
export const CV_URL: string | null = null;
