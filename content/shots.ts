// Real screens of each project, keyed by slug. All apps were run locally with made-up data,
// except Jarvis (from its repo) and the NexGen site (the live page). The first one is the cover.

export interface Shot {
  src: string;
  alt: string;
}

const shot = (name: string, alt: string): Shot => ({
  src: `/shots/${name}.webp`,
  alt,
});

const eco = [
  shot("eco-dashboard", "EcoTracker dashboard with totals and a 7-day trend"),
  shot("eco-reports", "EcoTracker reports by month and category"),
  shot("eco-logs", "EcoTracker form for logging an activity"),
];

export const shots: Record<string, Shot[]> = {
  jarvis: [shot("jarvis-chat", "Jarvis asking before it saves a memory")],
  ecotracker: eco,
  "sustainability-tracker": eco,
  "mafia-night": [
    shot(
      "mafia-phones",
      "Mafia Night on three phones: join, lobby and role card",
    ),
  ],
  "study-tracker": [
    shot("study-today", "Study Tracker list of today's subjects"),
    shot("study-weekly", "Study Tracker week view with hours per day"),
    shot("study-words", "Study Tracker GRE word list"),
    shot("study-courses", "Study Tracker course progress"),
  ],
  profolio: [
    shot("profolio-home", "ProFolio home page"),
    shot("profolio-login", "ProFolio sign-in page"),
  ],
  "ai-mental-health-chatbot": [
    shot("chatbot-home", "Chatbot home screen"),
    shot("chatbot-insights", "Chatbot mood insights"),
    shot("chatbot-safety-plan", "Chatbot safety plan form"),
  ],
  "nexgen-pharma-website": [shot("nexgen-home", "NexGen Pharma home page")],
};
