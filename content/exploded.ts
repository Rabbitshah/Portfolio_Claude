// Exploded-view boards. Copied from docs/design/canvas/Exploded-*.dc.html, with the canvas mockup
// notes deleted.

export type ExplodedLayer = {
  name: string;
  short: string;
  what: string;
  tech: string[];
  paths: string[];
  /** Left out when the canvas only has a TODO(content) for it. */
  note?: string | undefined;
};

export type ExplodedGeo = {
  x: number;
  y: number;
  w: number;
  h: number;
  lvl: number;
  maxw?: string | undefined;
};

export type ExplodedBoardData = {
  slug: string;
  title: string;
  kicker: string;
  chips: string[];
  captions: { arch: string; screen: string };
  /** Name of the second view. */
  screenLabel: string;
  /** Text of the button that starts the step trace. */
  traceLabel: string;
  /** Height of one level, in px. */
  unit: { arch: number; screen: number };
  /** Top of the stage inside the 1440x900 board, in px. */
  stageTop: number;
  /** Contact shadow ink, in percent: [base, added when exploded]. */
  shadow: [number, number];
  arch: ExplodedLayer[];
  screen: ExplodedLayer[];
  /** [index into arch, step text] */
  steps: [number, string][];
  /** [from, to], indexes into arch */
  edges: [number, number][];
  archGeo: ExplodedGeo[];
  screenGeo: ExplodedGeo[];
};

export const explodedBoards: ExplodedBoardData[] = [
  {
    slug: "jarvis",
    title: "Jarvis, taken apart",
    kicker: "Project · exploded view",
    chips: [
      "runs on your own machine",
      "no login, no cloud",
      "MIT licence (wake-word model: non-commercial)",
    ],
    captions: {
      arch: "The layers stack into one solid block. Pull them apart to see the arrows. Drag or swipe sideways to turn, scroll to pull apart, click a tile to bring it face-on, click it again or press Back to overview to return.",
      screen:
        "Drawn from the web components in the repo. A schematic layout, not a screenshot. The text box and the Save buttons are live. The Empty state shows instead of Messages before the first message. Drag or swipe sideways to turn, scroll to pull apart.",
    },
    screenLabel: "Chat screen",
    traceLabel: "Trace a question",
    unit: { arch: 64, screen: 56 },
    stageTop: 236,
    shadow: [14, 16],
    arch: [
      {
        name: "Interfaces",
        short: "terminal, HTTP stream, web chat",
        what: "Three ways in. The terminal is typed chat. The HTTP API streams replies as events. The web chat page shows them. The API blocks requests that do not come from this machine.",
        tech: [
          "Web: React 19, Vite, Motion, TypeScript",
          "API: FastAPI, server-sent events",
          "Terminal: Python",
        ],
        paths: ["src/jarvis/cli.py", "src/jarvis/api.py", "web/src/App.tsx"],
        note: "There is no login. The browser guard only keeps other websites from talking to a local server.",
      },
      {
        name: "Voice",
        short: "wake word, speech in, speech out",
        what: "Listens for a wake word, turns speech to text, and speaks the reply.",
        tech: [
          "openWakeWord",
          "Whisper (mlx-whisper on Mac, faster-whisper elsewhere)",
          "Piper voice",
        ],
        paths: [
          "src/jarvis/voice/wake.py",
          "src/jarvis/voice/stt.py",
          "src/jarvis/voice/tts.py",
        ],
        note: "The wake-word model is licensed for non-commercial use only. Tested on one Apple Silicon Mac.",
      },
      {
        name: "Agent loop",
        short: "own code, no framework",
        what: 'Keeps chat history, runs tool rounds, and applies guard rails. Some rules live in code: text that starts with "remember" or "undo" is handled before the model sees it.',
        tech: [
          "Plain Python",
          "Tool rounds, capped",
          "Saves proposed by the model need approval",
        ],
        paths: ["src/jarvis/agent.py"],
        note: "Guard rails in code hold even if the model misbehaves.",
      },
      {
        name: "Tools and MCP",
        short: "time, notes, remember",
        what: "Gives the agent its tools: time, list, read and search notes, and remember. The same tools are offered over MCP.",
        tech: ["MCP SDK", "Tool registry"],
        paths: [
          "src/jarvis/tools/registry.py",
          "src/jarvis/tools/builtin.py",
          "src/jarvis/mcp_server.py",
        ],
        note: "One set of tools, two doors.",
      },
      {
        name: "Note memory",
        short: "search, privacy filter, fenced excerpts",
        what: "Indexes your notes and searches them by meaning. Private notes are hidden, and excerpts are wrapped as data before the model reads them.",
        tech: ["Notes: .md and .txt files", "Qdrant, embedded mode"],
        paths: [
          "src/jarvis/memory/search.py",
          "src/jarvis/memory/store.py",
          "src/jarvis/memory/context.py",
        ],
        note: "No database server to run. Chat history is kept in memory and lost on restart.",
      },
      {
        name: "Local model",
        short: "Ollama on this machine",
        what: "Chat model streams replies and picks tools. An embedding model turns text into vectors.",
        tech: [
          "Chat: qwen2.5:7b",
          "Embeddings: nomic-embed-text",
          "Served by Ollama on port 11500",
        ],
        paths: ["src/jarvis/llm.py", "config/jarvis.toml"],
        note: "Setup is about 5 GB: chat model 4.7 GB, embedding model 0.3 GB; voice adds about 480 MB for Whisper small plus voice and wake models. Models download once.",
      },
    ],
    screen: [
      {
        name: "Header",
        short: "J · Jarvis · model name · online · New chat",
        what: 'The top bar. It shows the title, the model name (or "local assistant" if it is not known), an online status, and a New chat button.',
        tech: [
          'Status reads "online", or "Ollama not reachable"',
          "New chat button clears the conversation",
        ],
        paths: ["web/src/components/Header.tsx"],
        note: "The status is a role=status element, so a screen reader announces it.",
      },
      {
        name: "Empty state",
        short: '"How can I help?" + examples',
        what: "Shown before the first message. It says everything runs on this computer and offers example questions you can click.",
        tech: [
          "Example: What did I write about my projects?",
          "Example: What time is it?",
        ],
        paths: ["web/src/components/EmptyState.tsx"],
        note: "Clicking an example hands its text to the page through onPick.",
      },
      {
        name: "Messages",
        short: "conversation, thinking dots, Undo",
        what: "The conversation itself. A thinking indicator shows while a reply streams, and an Undo button appears when a save can be reversed.",
        tech: [
          "Streamed text arrives as events",
          "Undo is shown only for a memory save",
        ],
        paths: [
          "web/src/components/MessageList.tsx",
          "web/src/components/Message.tsx",
        ],
        note: "The page state is a reducer in web/src/state.ts, with its own tests.",
      },
      {
        name: "Tool card",
        short: "tool name, arguments, result",
        what: "Shows each tool the model used: its name, arguments and result. A spinner shows while it runs and a check when it is done.",
        tech: [
          "Spinner while running, check when done",
          "A link switches between a short and the full result",
        ],
        paths: ["web/src/components/ToolCard.tsx"],
        note: "This is how you can see what the assistant did, not only what it said.",
      },
      {
        name: "Sources",
        short: "file names used for the answer",
        what: "A row of chips with the names of the note files used for the answer.",
        tech: ["One chip per file"],
        paths: ["web/src/components/SourceChips.tsx"],
        note: "Sources arrive as an event from the API, next to the reply tokens.",
      },
      {
        name: "Save to memory?",
        short: "Save / Don't save",
        what: "Appears when the model proposes saving a fact. Nothing is saved until you click a real button. If notes were in the model's context, it warns you to check the fact is really yours.",
        tech: ["Buttons: Save, Don't save", "Both are disabled while saving"],
        paths: ["web/src/components/ConfirmCard.tsx"],
        note: "The buttons on this board are live, but nothing is saved here.",
      },
      {
        name: "Error banner",
        short: "dismissible alert",
        what: "A dismissible alert for errors. It slides open and closed.",
        tech: ["role=alert", "Dismiss button"],
        paths: ["web/src/components/ErrorBanner.tsx"],
        note: "Animated with motion.",
      },
      {
        name: "Composer",
        short: "Ask Jarvis… · Send / Stop",
        what: "The text box. The Send button becomes Stop while a reply streams. A character counter appears near the limit.",
        tech: [
          "Placeholder: Ask Jarvis…",
          "Enter to send, Shift+Enter for a new line",
        ],
        paths: ["web/src/components/Composer.tsx"],
        note: "The text box on this board is live. Sending is not wired up.",
      },
    ],
    steps: [
      [
        0,
        "You press Send. The web page posts your question to /chat and reads the event stream.",
      ],
      [0, "The API picks your session's agent."],
      [
        2,
        'The agent checks, by rule, for "undo" or "remember". Those never reach the model.',
      ],
      [4, "The agent asks note memory for context."],
      [
        4,
        "The question is embedded and searched in Qdrant. Private hits are dropped.",
      ],
      [4, "The excerpts are wrapped as data."],
      [5, "Ollama streams the reply."],
      [
        3,
        "If the model asks for a tool, the registry runs it and the model gets another round.",
      ],
      [0, "Events go back and the page updates as they arrive."],
    ],
    // From the facts file, "Talks to": 1->3, 2->3, 3->4,5,6, 4->5, 5->6 (embeddings).
    edges: [
      [0, 2],
      [1, 2],
      [2, 3],
      [2, 4],
      [2, 5],
      [3, 4],
      [4, 5],
    ],
    archGeo: [
      { x: 12, y: 12, w: 362, h: 170, lvl: 4 },
      { x: 386, y: 12, w: 362, h: 170, lvl: 4 },
      { x: 204, y: 194, w: 352, h: 170, lvl: 3 },
      { x: 12, y: 194, w: 180, h: 170, lvl: 2 },
      { x: 12, y: 376, w: 736, h: 172, lvl: 1 },
      { x: 568, y: 194, w: 180, h: 170, lvl: 0 },
    ],
    screenGeo: [
      { x: 0, y: 0, w: 500, h: 64, lvl: 2 },
      { x: 520, y: 120, w: 240, h: 170, lvl: 1 },
      { x: 0, y: 120, w: 500, h: 300, lvl: 1, maxw: "160px" },
      { x: 190, y: 164, w: 290, h: 74, lvl: 2 },
      { x: 190, y: 246, w: 290, h: 50, lvl: 2 },
      { x: 190, y: 304, w: 290, h: 108, lvl: 3 },
      { x: 0, y: 72, w: 500, h: 40, lvl: 3 },
      { x: 0, y: 432, w: 500, h: 118, lvl: 2 },
    ],
  },
  {
    slug: "ecotracker",
    title: "EcoTracker, taken apart",
    kicker: "Project · exploded view",
    chips: [
      "personal portfolio project",
      "105 backend tests",
      "no AI: rule-based insight",
    ],
    captions: {
      arch: "The layers stack into one solid block. Pull them apart to see the arrows. Drag or swipe sideways to turn, scroll to pull apart, click a tile to bring it face-on, click it again or press Back to overview to return.",
      screen:
        "Four screens. A schematic layout, not a screenshot. Drag or swipe sideways to turn, scroll to pull apart.",
    },
    screenLabel: "Screens",
    traceLabel: "Trace a log entry",
    unit: { arch: 46, screen: 46 },
    stageTop: 262,
    shadow: [6, 8],
    arch: [
      {
        name: "Web UI",
        short: "log form, dashboard, reports",
        what: "The pages you use: a form to log activity, a dashboard, and reports.",
        tech: [
          "React 19.2.3, TypeScript 5.9.3, Vite 7.3.1",
          "Tailwind 4.1.18, React Router 7.12.0",
          "Recharts 3.7.0 for the charts",
        ],
        paths: [
          "sustainability-frontend/src/pages/Logs.tsx",
          "sustainability-frontend/src/pages/Dashboard.tsx",
        ],
      },
      {
        name: "API client",
        short: "HTTP calls, token attach and refresh",
        what: "Sends every request to the API. It adds the login token and refreshes it.",
        tech: ["axios 1.13.2"],
        paths: [
          "sustainability-frontend/src/services/api.ts",
          "sustainability-frontend/src/services/emissions.ts",
        ],
        note: "toRecord turns decimal strings from the API into numbers.",
      },
      {
        name: "REST API and auth",
        short: "JWT login, per-user filtering, validation",
        what: "Checks who you are, keeps each person to their own records, and validates what you send.",
        tech: [
          "Django 5.2.19",
          "djangorestframework 3.18.3",
          "simplejwt 5.5.1",
          "django-cors-headers 4.9.0",
        ],
        paths: [
          "backend/backend/urls.py",
          "backend/core/views.py",
          "backend/core/serializers.py",
        ],
        note: "IsAuthenticated is the default.",
      },
      {
        name: "Carbon logic",
        short: "factor table, CO2e maths",
        what: "Holds the emission factors, works out CO2e, and compares months.",
        tech: ["Plain Python"],
        paths: ["backend/core/conversions.py", "backend/core/utils.py"],
        note: "calculate_co2e is quantity times factor.",
      },
      {
        name: "Database",
        short: "Company, EmissionRecord, UploadedFile",
        what: "Stores companies, emission records and uploaded files.",
        tech: [
          "PostgreSQL 16, Django ORM",
          "psycopg2-binary 2.9.13",
          "Neon Postgres when hosted",
        ],
        paths: ["backend/core/models.py"],
        note: "The hosted demo runs on Neon. The demo account is rebuilt at every wake-up.",
      },
      {
        name: "CSV import",
        short: "local dev only, off in the demo",
        what: "A background import that either saves every row or none. It runs only on a local setup.",
        tech: ["Celery 5.6.3", "Redis 8.1.0 (client), Redis 7 server image"],
        paths: ["backend/core/tasks.py", "backend/core/services.py"],
        note: "It has no screen.",
      },
    ],
    screen: [
      {
        name: "Login",
        short: "demo box, password masked",
        what: "The sign-in page. It has a demo box.",
        tech: [
          "The password field is masked",
          "The example address uses example.com",
        ],
        paths: ["docs/img/login-demo-box.jpg"],
        // TODO(content): Source file for this page, it is not in the facts file.
      },
      {
        name: "Dashboard",
        short: "totals, trends, one insight",
        what: "Shows totals and trends. The insight is rule-based, there is no AI.",
        tech: ["Recharts charts"],
        paths: [
          "sustainability-frontend/src/pages/Dashboard.tsx",
          "docs/img/dashboard.png",
          "docs/img/dashboard-390.png",
        ],
      },
      {
        name: "Log form",
        short: "electricity, petrol, car, waste, water",
        what: "The form for one activity. It checks the quantity and the date before it sends anything.",
        tech: [
          "Categories: electricity, petrol, car travel, waste, water",
          'Shows "Saved ..." and reloads the recent logs',
        ],
        paths: [
          "sustainability-frontend/src/pages/Logs.tsx",
          "docs/img/logs.png",
        ],
        // TODO(content): The exact field names and wording, not in the facts file.
      },
      {
        name: "Reports",
        short: "reports page",
        what: "The reports page.",
        tech: ["Shown with demo data"],
        paths: ["docs/img/reports.png"],
        // TODO(content): Source file for this page, it is not in the facts file.
      },
    ],
    steps: [
      [
        0,
        "You submit the log form. Logs.tsx checks the quantity and the date.",
      ],
      [1, "emissionsApi.create posts to /emissions/."],
      [1, "The request interceptor adds the Bearer token."],
      [
        2,
        "The router sends it to EmissionRecordViewSet. IsAuthenticated is the default.",
      ],
      [
        2,
        "The serializer checks the value, the date and the category, and sets the unit.",
      ],
      [2, "perform_create runs."],
      [3, "calculate_co2e multiplies the quantity by the factor."],
      [4, "The record is saved to the user's company."],
      [
        0,
        'toRecord turns decimal strings into numbers. The page shows "Saved ..." and reloads recent logs.',
      ],
    ],
    // From the facts file, "Talks to" column.
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [3, 4],
      [5, 3],
      [5, 4],
    ],
    archGeo: [
      { x: 12, y: 12, w: 237, h: 262, lvl: 4 },
      { x: 261, y: 12, w: 237, h: 262, lvl: 4 },
      { x: 510, y: 12, w: 238, h: 262, lvl: 3 },
      { x: 510, y: 286, w: 238, h: 262, lvl: 2 },
      { x: 261, y: 286, w: 237, h: 262, lvl: 1 },
      { x: 12, y: 286, w: 237, h: 262, lvl: 0 },
    ],
    screenGeo: [
      { x: 12, y: 12, w: 362, h: 262, lvl: 0 },
      { x: 386, y: 12, w: 362, h: 262, lvl: 1 },
      { x: 12, y: 286, w: 362, h: 262, lvl: 2 },
      { x: 386, y: 286, w: 362, h: 262, lvl: 3 },
    ],
  },
  {
    slug: "mafia-night",
    title: "Mafia Night, taken apart",
    kicker: "Project · exploded view",
    chips: [
      "no database: rooms live in memory",
      "5 to 15 players",
      "128 tests",
    ],
    captions: {
      arch: "The layers stack into one solid block. Pull them apart to see the arrows. Drag or swipe sideways to turn, scroll to pull apart, click a tile to bring it face-on, click it again or press Back to overview to return.",
      screen:
        "The five screens. A schematic layout, not a screenshot. Drag or swipe sideways to turn, scroll to pull apart.",
    },
    screenLabel: "Game screens",
    traceLabel: "Trace a vote",
    unit: { arch: 46, screen: 46 },
    stageTop: 262,
    shadow: [6, 8],
    arch: [
      {
        name: "Game screens",
        short: "join, role card, night, vote, results",
        what: "What each player sees: joining, their role card, the night, the vote and the results.",
        tech: ["React 19.3.1, Vite 8.3.8, Tailwind 4.3.5", "TypeScript 7.0.2"],
        paths: [
          "apps/client/src/screens/Home.tsx",
          "apps/client/src/screens/Voting.tsx",
        ],
        note: "Built mobile-first for friends playing on phones.",
      },
      {
        name: "Client connection",
        short: "socket, saved seat, resync",
        what: "Holds the socket, remembers your seat, and catches up after a phone lock.",
        tech: ["socket.io-client 4.8.4", "react-qr-code 2.2.0"],
        paths: ["apps/client/src/useGame.ts", "apps/client/src/socket.ts"],
        note: "emitAck waits up to 6 seconds for the server to answer.",
      },
      {
        name: "Game server",
        short: "rooms in memory, checks, timers",
        what: "Keeps the rooms in memory, checks each event, runs the timers, and sends each player their own view.",
        tech: ["Express 5.3.0", "Socket.IO 4.8.4", "Rate limits and tokens"],
        paths: ["apps/server/src/server.ts", "apps/server/src/auth.ts"],
        note: "No database. A restart destroys every room. One server instance, 50 rooms.",
      },
      {
        name: "Game engine",
        short: "pure rules, private views",
        what: "The rules of the game. It also builds what each player is allowed to see.",
        tech: ["TypeScript, in the shared package"],
        paths: [
          "packages/shared/src/engine.ts",
          "packages/shared/src/types.ts",
        ],
        note: "It lives in the shared package.",
      },
      {
        name: "Voice",
        short: "optional, mute by phase",
        what: "Optional voice chat. The server decides who is muted in each phase.",
        tech: [
          "livekit-client 2.26.2",
          "livekit-server-sdk 2.20.1",
          "LiveKit Cloud",
        ],
        paths: ["apps/server/src/voice.ts", "apps/client/src/useVoice.ts"],
        note: "Talks to LiveKit Cloud, which is outside this repo.",
      },
    ],
    screen: [
      {
        name: "Join",
        short: "home screen, invite link",
        what: "Where a player joins a game.",
        tech: ["Invite link and room code"],
        paths: ["apps/client/src/screens/Home.tsx"],
        note: "A QR code for the lobby uses react-qr-code.",
      },
      {
        name: "Role card",
        short: "your role, privately",
        what: "The card that shows a player their own role.",
        tech: ["Each player is sent only their own view"],
        // TODO(content): file not in the facts file
        paths: [],
        note: "The server builds each private view in getStateFor.",
      },
      {
        name: "Night",
        short: "night phase",
        what: "The night phase of a round.",
        tech: ["A night can be paused"],
        // TODO(content): file not in the facts file
        paths: [],
        // TODO(content): The wording on this screen.
      },
      {
        name: "Vote",
        short: "pick who to vote out",
        what: "The vote. Tapping a player calls onVote(target).",
        tech: [
          "The engine checks the phase, the pause, that you are alive, and a valid target",
        ],
        paths: ["apps/client/src/screens/Voting.tsx"],
        note: "A tie can end with nobody out.",
      },
      {
        name: "Results",
        short: "elimination, game over",
        what: "Shows who was eliminated and, at the end, the game-over screen.",
        tech: ["An elimination screen and a game-over screen"],
        // TODO(content): file not in the facts file
        paths: [],
        // TODO(content): The wording on this screen.
      },
    ],
    steps: [
      [0, "Voting.tsx calls onVote(target), wired to castVote in App.tsx."],
      [1, "castVote emits vote:cast."],
      [1, "emitAck sends it and waits up to 6 seconds."],
      [2, "A per-socket rate limit runs first."],
      [2, "The vote:cast handler checks the room and the target type."],
      [
        3,
        "submitVote checks the phase, the pause, that you are alive, and a valid target.",
      ],
      [3, "allVotesIn runs. If it is true, advancePhase runs."],
      [2, "The server saves, schedules, then broadcasts."],
      [3, "getStateFor gives each player only their own view."],
      [1, "onSnapshot updates the screen."],
    ],
    // Arrows from the facts file, "Talks to" column.
    edges: [
      [0, 1],
      [1, 2],
      [1, 4],
      [2, 3],
      [2, 4],
    ],
    archGeo: [
      { x: 12, y: 12, w: 362, h: 170, lvl: 4 },
      { x: 386, y: 12, w: 362, h: 170, lvl: 3 },
      { x: 12, y: 194, w: 362, h: 170, lvl: 2 },
      { x: 12, y: 376, w: 736, h: 172, lvl: 1 },
      { x: 386, y: 194, w: 362, h: 170, lvl: 0 },
    ],
    screenGeo: [
      { x: 12, y: 12, w: 237, h: 262, lvl: 2 },
      { x: 261, y: 12, w: 237, h: 262, lvl: 1 },
      { x: 510, y: 12, w: 238, h: 262, lvl: 1 },
      { x: 12, y: 286, w: 362, h: 262, lvl: 2 },
      { x: 386, y: 286, w: 362, h: 262, lvl: 3 },
    ],
  },
  {
    slug: "study-tracker",
    title: "Study Tracker, taken apart",
    kicker: "Project · exploded view",
    chips: [
      "missed minutes carry over",
      "carry capped at 2× a day",
      "React, Express, PostgreSQL",
    ],
    captions: {
      arch: "The layers stack into one solid block. Pull them apart to see the arrows. Drag or swipe sideways to turn, scroll to pull apart, click a tile to bring it face-on, click it again or press Back to overview to return.",
      screen:
        "Drawn from the web code in the repo. A schematic layout, not a screenshot. Drag or swipe sideways to turn, scroll to pull apart.",
    },
    screenLabel: "Today screen",
    traceLabel: "Trace an end of day",
    unit: {
      arch: 64,
      screen: 56,
    },
    stageTop: 236,
    shadow: [14, 16],
    arch: [
      {
        name: "Web app",
        short: "React pages",
        what: "Pages for today, the week, backlog, courses, GRE words and settings.",
        tech: ["React", "React Router", "TanStack Query"],
        paths: ["client/src/App.jsx", "client/src/pages/Today.jsx"],
      },
      {
        name: "API client",
        short: "token added, retried once",
        what: "Adds the access token to every request. On a 401 it gets a new token and sends that request again.",
        tech: ["Axios interceptors"],
        paths: ["client/src/services/api.js"],
      },
      {
        name: "REST API",
        short: "Express routes",
        what: "Routes for sign-in, subjects, logs, backlog, progress and courses. Sign-in routes are rate limited.",
        tech: [
          "Node.js",
          "Express",
          "express-rate-limit",
          "JWT: 15 min access, 7 day refresh",
        ],
        paths: [
          "server/src/app.js",
          "server/src/middleware/auth.middleware.js",
        ],
      },
      {
        name: "Backlog rules",
        short: "carry over, capped",
        what: "Adds missed minutes to the backlog and takes extra minutes off it. The next day carries at most twice the base target.",
        tech: ["Plain JavaScript", "One database transaction per end of day"],
        paths: ["server/src/services/backlogService.js"],
      },
      {
        name: "Database",
        short: "PostgreSQL",
        what: "Stores users, subjects, daily logs, backlog, course progress and learned words.",
        tech: ["PostgreSQL"],
        paths: ["server/src/config/schema.sql"],
      },
      {
        name: "Nightly job",
        short: "00:01 UTC",
        what: "Ends yesterday for anyone who logged time but did not press End Day.",
        tech: ["node-cron"],
        paths: ["server/src/jobs/midnightEndDay.js"],
        note: "A day with no log rows at all is skipped.",
      },
    ],
    screen: [
      {
        name: "Date and day type",
        short: "today, weekday or weekend",
        what: "The date with a Weekday or Weekend badge.",
        tech: ["Targets differ by day type"],
        paths: ["client/src/pages/Today.jsx"],
      },
      {
        name: "Streak banner",
        short: "current streak",
        what: "Shows the current study streak.",
        tech: ["GET /progress/streak"],
        paths: ["client/src/components/StreakBanner.jsx"],
      },
      {
        name: "Subject cards",
        short: "planned and done",
        what: "One card per active subject. The list reloads every minute.",
        tech: ["TanStack Query"],
        paths: ["client/src/components/SubjectCard.jsx"],
      },
      {
        name: "Total and End Day",
        short: "percent done",
        what: "Totals the day and opens the End Day window.",
        tech: ["Percent of planned minutes"],
        paths: [
          "client/src/components/EndDayModal.jsx",
          "client/src/pages/Today.jsx",
        ],
      },
    ],
    steps: [
      [0, "You press End Day on the Today screen."],
      [1, "The API client adds your access token."],
      [2, "Express checks the token."],
      [3, "Each subject's missed or extra minutes update the backlog."],
      [4, "All changes are saved in one transaction."],
      [0, "The screen shows the new totals."],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [3, 4],
      [5, 3],
      [5, 4],
    ],
    archGeo: [
      {
        x: 12,
        y: 12,
        w: 237,
        h: 262,
        lvl: 4,
      },
      {
        x: 261,
        y: 12,
        w: 237,
        h: 262,
        lvl: 4,
      },
      {
        x: 510,
        y: 12,
        w: 238,
        h: 262,
        lvl: 3,
      },
      {
        x: 510,
        y: 286,
        w: 238,
        h: 262,
        lvl: 2,
      },
      {
        x: 261,
        y: 286,
        w: 237,
        h: 262,
        lvl: 1,
      },
      {
        x: 12,
        y: 286,
        w: 237,
        h: 262,
        lvl: 0,
      },
    ],
    screenGeo: [
      {
        x: 12,
        y: 12,
        w: 362,
        h: 262,
        lvl: 0,
      },
      {
        x: 386,
        y: 12,
        w: 362,
        h: 262,
        lvl: 1,
      },
      {
        x: 12,
        y: 286,
        w: 362,
        h: 262,
        lvl: 2,
      },
      {
        x: 386,
        y: 286,
        w: 362,
        h: 262,
        lvl: 3,
      },
    ],
  },
  {
    slug: "ai-mental-health-chatbot",
    title: "AI Mental Health Chatbot, taken apart",
    kicker: "Project · exploded view",
    chips: [
      "replies from Gemini",
      "fixed reply for crisis messages",
      "not a therapist",
    ],
    captions: {
      arch: "The layers stack into one solid block. Pull them apart to see the arrows. Drag or swipe sideways to turn, scroll to pull apart, click a tile to bring it face-on, click it again or press Back to overview to return.",
      screen:
        "Drawn from the web code in the repo. A schematic layout, not a screenshot. Drag or swipe sideways to turn, scroll to pull apart.",
    },
    screenLabel: "Features",
    traceLabel: "Trace a message",
    unit: {
      arch: 64,
      screen: 56,
    },
    stageTop: 236,
    shadow: [14, 16],
    arch: [
      {
        name: "Web app",
        short: "React pages",
        what: "Chat, history, insights, journal and safety plan screens.",
        tech: ["React", "Vite"],
        paths: ["frontend/src/App.jsx", "frontend/src/components/Chatbot.jsx"],
      },
      {
        name: "API",
        short: "FastAPI",
        what: "Sign-in, chat, history, insights, search, export and wellness routes, with rate limits and security headers.",
        tech: [
          "FastAPI",
          "slowapi",
          "JWT in httpOnly cookies",
          "Google sign-in",
        ],
        paths: ["backend/main.py", "backend/routes/auth.py"],
      },
      {
        name: "Safety check",
        short: "before the model",
        what: "Scans each message for crisis wording. A match gets a fixed reply with helplines and the model is not called.",
        tech: ["Keyword match plus simple intent rules"],
        paths: ["backend/crisis_service.py"],
        note: "Word matching can miss things. It is not a clinical tool.",
      },
      {
        name: "Model",
        short: "Google Gemini",
        what: "Writes the reply using the last 50 messages of the chat.",
        tech: ["gemini-2.5-flash", "System prompt: no diagnosis"],
        paths: ["backend/routes/chat.py"],
      },
      {
        name: "Database",
        short: "PostgreSQL",
        what: "Stores users, chats, moods, journals, safety plans and crisis events.",
        tech: ["PostgreSQL", "SQLAlchemy"],
        paths: ["backend/models.py", "backend/database.py"],
      },
      {
        name: "Cache",
        short: "Redis, optional",
        what: "Caches profiles, chat lists and mood stats. The app still works if Redis is down.",
        tech: ["Redis"],
        paths: ["backend/redis_client.py"],
      },
    ],
    screen: [
      {
        name: "Chat",
        short: "send and read",
        what: "The conversation screen.",
        tech: ["POST /chat"],
        paths: ["frontend/src/components/Chatbot.jsx"],
      },
      {
        name: "History",
        short: "past chats",
        what: "Lists, opens and deletes past chats.",
        tech: ["Pages of results"],
        paths: ["frontend/src/pages/History.jsx", "backend/routes/history.py"],
      },
      {
        name: "Insights",
        short: "mood over time",
        what: "Shows mood entries and patterns.",
        tech: ["Mood log"],
        paths: [
          "frontend/src/pages/Insights.jsx",
          "backend/routes/insights.py",
        ],
      },
      {
        name: "Safety plan and journal",
        short: "your own notes",
        what: "A personal safety plan and journal entries.",
        tech: ["Saved per user"],
        paths: [
          "frontend/src/pages/SafetyPlan.jsx",
          "frontend/src/pages/Journal.jsx",
        ],
      },
    ],
    steps: [
      [0, "You send a message."],
      [1, "The API checks your sign-in and the rate limit."],
      [4, "The message is saved."],
      [2, "The safety check reads it."],
      [3, "If it is not a crisis, Gemini writes the reply."],
      [0, "The reply appears in the chat."],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [1, 5],
      [4, 5],
    ],
    archGeo: [
      {
        x: 12,
        y: 12,
        w: 237,
        h: 262,
        lvl: 4,
      },
      {
        x: 261,
        y: 12,
        w: 237,
        h: 262,
        lvl: 4,
      },
      {
        x: 510,
        y: 12,
        w: 238,
        h: 262,
        lvl: 3,
      },
      {
        x: 510,
        y: 286,
        w: 238,
        h: 262,
        lvl: 2,
      },
      {
        x: 261,
        y: 286,
        w: 237,
        h: 262,
        lvl: 1,
      },
      {
        x: 12,
        y: 286,
        w: 237,
        h: 262,
        lvl: 0,
      },
    ],
    screenGeo: [
      {
        x: 12,
        y: 12,
        w: 362,
        h: 262,
        lvl: 0,
      },
      {
        x: 386,
        y: 12,
        w: 362,
        h: 262,
        lvl: 1,
      },
      {
        x: 12,
        y: 286,
        w: 362,
        h: 262,
        lvl: 2,
      },
      {
        x: 386,
        y: 286,
        w: 362,
        h: 262,
        lvl: 3,
      },
    ],
  },
  {
    slug: "profolio",
    title: "ProFolio, taken apart",
    kicker: "Project · exploded view",
    chips: [
      "built by a team of four",
      "three roles: user, recruiter, admin",
      "MIT licence",
    ],
    captions: {
      arch: "The layers stack into one solid block. Pull them apart to see the arrows. Drag or swipe sideways to turn, scroll to pull apart, click a tile to bring it face-on, click it again or press Back to overview to return.",
      screen:
        "Drawn from the web code in the repo. A schematic layout, not a screenshot. Drag or swipe sideways to turn, scroll to pull apart.",
    },
    screenLabel: "Who uses it",
    traceLabel: "Trace a sign-in",
    unit: {
      arch: 64,
      screen: 56,
    },
    stageTop: 236,
    shadow: [14, 16],
    arch: [
      {
        name: "Web app",
        short: "React screens",
        what: "Separate areas for job seekers, recruiters and admins.",
        tech: ["React", "Vite", "React Router"],
        paths: ["client/src/AppRoutes.jsx"],
      },
      {
        name: "API",
        short: "Express",
        what: "Routes for resumes, portfolios, candidates, bookmarks, invitations and analytics.",
        tech: ["Node.js", "Express"],
        paths: ["backend/index.js"],
      },
      {
        name: "Sign-in",
        short: "Passport.js",
        what: "Email or username, Google or GitHub. Sessions are kept in a cookie.",
        tech: ["passport-local", "Google OAuth", "GitHub OAuth"],
        paths: ["backend/config/passportConfig.js"],
      },
      {
        name: "Database",
        short: "MongoDB",
        what: "Stores users, resumes, portfolios and templates.",
        tech: ["MongoDB", "Mongoose"],
        paths: [
          "backend/models/user.js",
          "backend/models/resume.js",
          "backend/models/portfolio.js",
        ],
      },
      {
        name: "Media",
        short: "Cloudinary",
        what: "Holds uploaded files.",
        tech: ["Cloudinary", "Multer"],
        paths: ["backend/config/cloudinary.js", "backend/middleware/multer.js"],
      },
    ],
    screen: [
      {
        name: "Resume builder",
        short: "for job seekers",
        what: "Build a resume or fill a template.",
        tech: ["Templates"],
        paths: [
          "client/src/Screens/dashboard/ResumeBuilder.jsx",
          "client/src/Screens/dashboard/TemplatesList.jsx",
        ],
      },
      {
        name: "Portfolio builder",
        short: "for job seekers",
        what: "Build a portfolio from a template.",
        tech: ["Templates"],
        paths: ["client/src/Screens/dashboard/PortfolioBuilder.jsx"],
      },
      {
        name: "Candidate directory",
        short: "for recruiters",
        what: "Search, bookmark and invite candidates.",
        tech: ["Bookmarks and invitations"],
        paths: ["client/src/Screens/recruiter/CandidateDirectory.jsx"],
      },
      {
        name: "Admin",
        short: "for admins",
        what: "Manage users, recruiters and templates, and see analytics.",
        tech: ["Admin only routes"],
        paths: ["client/src/Screens/admin/AdminAnalytics.jsx"],
      },
    ],
    steps: [
      [0, "You choose a way to sign in."],
      [1, "The request reaches the API."],
      [2, "Passport checks who you are."],
      [3, "Your account is read from MongoDB."],
      [0, "You land on your dashboard."],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 4],
      [1, 3],
    ],
    archGeo: [
      {
        x: 12,
        y: 12,
        w: 362,
        h: 170,
        lvl: 4,
      },
      {
        x: 386,
        y: 12,
        w: 362,
        h: 170,
        lvl: 3,
      },
      {
        x: 12,
        y: 194,
        w: 362,
        h: 170,
        lvl: 2,
      },
      {
        x: 12,
        y: 376,
        w: 736,
        h: 172,
        lvl: 1,
      },
      {
        x: 386,
        y: 194,
        w: 362,
        h: 170,
        lvl: 0,
      },
    ],
    screenGeo: [
      {
        x: 12,
        y: 12,
        w: 362,
        h: 262,
        lvl: 0,
      },
      {
        x: 386,
        y: 12,
        w: 362,
        h: 262,
        lvl: 1,
      },
      {
        x: 12,
        y: 286,
        w: 362,
        h: 262,
        lvl: 2,
      },
      {
        x: 386,
        y: 286,
        w: 362,
        h: 262,
        lvl: 3,
      },
    ],
  },
];
