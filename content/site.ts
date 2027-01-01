// content/site.ts  (replaces personalInfo.ts)
// Identity, links, navigation and hero copy. Plain typed data; Zod schemas arrive in Phase 2.
// Rules: never put the phone number in this file. An unknown fact is a TODO(content) comment, never a placeholder value.

export interface NavItem {
  label: string;
  href: string;
}

export interface Education {
  degree: string;
  school: string;
  city: string;
  start: string; // YYYY
  end: string; // YYYY
  cgpa: string;
}

export interface Site {
  name: string;
  role: string;
  eyebrow: string;
  headline: string;
  intro: string;
  heroIntro: string; // hero paragraph on the home page (owner kept this sentence 2026-12-26)
  about: string[];
  avatar?: string;
  location: {
    city: string;
    region: string;
    country: string;
    timezone: string; // IANA name, for code only. Never show it to visitors.
    timezoneLabel: string; // what visitors see, e.g. "IST"
    utcOffset: string;
  };
  contact: { email: string };
  links: { github: string; linkedin: string; resume?: string };
  availability: { open: boolean; label: string };
  nav: NavItem[];
  menu: NavItem[];
  nowPlaying: string;
  education: Education[];
}

export const site: Site = {
  name: "Maanav Shah",
  role: "Software Development Engineer",
  eyebrow: "Software Development Engineer · AI-integrated products",
  headline:
    "I build software products that are fast, intelligent, and production-ready.",
  intro:
    "Recent CS graduate from Vadodara. I work across Django, FastAPI and Next.js, from background jobs to the UI, and I've co-authored research on neuroevolution.",

  // Hero paragraph. Owner confirmed 2026-12-26: keep the "cars, sports and technology" sentence.
  heroIntro:
    "Software Development Engineer from Vadodara, working on backend and integrations at Praverse Tech. I like cars, sports and technology because they all reward the same thing: systems that run clean at speed.",

  about: [
    "I finished my B.Tech in Computer Science at Parul University in 2026. I like owning a feature from the API and background jobs to the UI and the Docker setup. Most of my work sits where a normal web app meets AI: document pipelines, LLM chat, and evolutionary algorithms.",
  ],

  // Optional. Copy Icon.jpeg from the old site's public/assets if you want an avatar.
  avatar: "/assets/Icon.jpeg",

  location: {
    city: "Vadodara",
    region: "Gujarat",
    country: "India",
    timezone: "Asia/Kolkata",
    timezoneLabel: "IST",
    utcOffset: "UTC+5:30",
  },

  // Confirmed public contact email (matches the resume and the old site).
  contact: { email: "maanavshah09@gmail.com" },

  links: {
    github: "https://github.com/Rabbitshah",
    linkedin: "https://www.linkedin.com/in/maanav-shah-64217424a/",
    // TODO(content): add `resume: "/resume.pdf"` once the new PDF is in public/.
  },

  availability: {
    open: true,
    label: "Say hi",
  },

  // Bar navigation (inline at 760px and up).
  nav: [
    { label: "About", href: "/#about" },
    { label: "Work", href: "/#work" },
    { label: "Research", href: "/#research" },
    { label: "Log", href: "/#log" },
    { label: "Contact", href: "/#contact" },
  ],

  // Full-screen mobile menu (below 760px). Numbered in the UI.
  menu: [
    { label: "About", href: "/#about" },
    { label: "Work", href: "/#work" },
    { label: "Research", href: "/#research" },
    { label: "Experience", href: "/#experience" },
    { label: "Log", href: "/#log" },
    { label: "FAQ", href: "/#faq" },
    { label: "Contact", href: "/#contact" },
  ],

  // The one fixed fact in the bar chip (desktop, 1320px and up). Keep it true.
  nowPlaying: "published: ieee icscds-2025",

  education: [
    {
      degree: "B.Tech, Computer Science & Engineering",
      school: "Parul University",
      city: "Vadodara",
      start: "2022",
      end: "2026",
      cgpa: "7.62 / 10",
    },
  ],
};
