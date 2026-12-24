import type { ShapeName } from "./brain/control";

export const EMAIL = "vishwastiwari1901@gmail.com";
export const RESUME = "/Vishwas-Tiwari-Resume.pdf";
export const LINKS = {
  github: "https://github.com/Vishwas1345",
  linkedin: "https://www.linkedin.com/in/vishwas-tiwari-74893a300",
  whatsapp: "https://wa.me/917984527433",
};

/** How I work, in order. Shown in the About part of Home. */
export const HOW = [
  ["Plan first", "I write down what we’re building and why."],
  ["Build with AI", "Claude Code and Codex help me move faster."],
  ["Test and review", "Speed never lowers the quality."],
  ["No silent failures", "If something breaks, it says so."],
];

/** The social links. Each icon is drawn on a 24 by 24 square and floats over the galaxy on Home. */
export const SOCIALS = [
  { name: "GitHub", detail: "See my code", href: LINKS.github, icon: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" },
  { name: "LinkedIn", detail: "Connect with me", href: LINKS.linkedin, icon: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z" },
  { name: "WhatsApp", detail: "Send me a message", href: LINKS.whatsapp, icon: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" },
  { name: "Email", detail: EMAIL, href: `mailto:${EMAIL}`, icon: "M3 4h18a2 2 0 0 1 2 2v.6l-11 6.6L1 6.6V6a2 2 0 0 1 2-2zm20 5v9a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9l11 6.5z" },
];

export type Project = {
  id: string;
  name: string;
  shape: ShapeName;
  headline: string;
  text: string;
  builtWith: string;
  /** Missing for work that belongs to a company. */
  code?: string;
  live?: string;
  /** A public page that explains it. */
  about?: string;
  /** Free hosting falls asleep, so the first visit is slow. */
  sleepy?: boolean;
};

const repo = (name: string) => `${LINKS.github}/${name}`;

export const PROJECTS: Project[] = [
  {
    id: "digit-recognizer",
    name: "Digit Recognizer",
    shape: "net",
    headline: "A brain written from scratch.",
    text: "No AI libraries, just maths. Draw a number and see.",
    builtWith: "Python, NumPy",
    code: repo("Digit-Recognizer"),
  },
  {
    id: "labops-copilot",
    name: "LabOps Copilot",
    shape: "labs",
    headline: "Twelve alarms, one real problem.",
    text: "When cloud labs break together, it finds the shared cause and suggests a safe fix. A person always says yes first. (The labs are simulated.)",
    builtWith: "Fastify, Next.js, PostgreSQL, BullMQ",
    code: repo("LabOps-Copilot"),
    live: "https://labops.onrender.com",
    sleepy: true,
  },
  {
    id: "fuelmate",
    name: "FuelMate",
    shape: "pin",
    headline: "Fuel that comes to you.",
    text: "Order from where you are, and a nearby station sends a driver.",
    builtWith: "Node.js, React, MongoDB, Redis",
    code: repo("FuelMate"),
    live: "https://fuelmate-usct.onrender.com",
    sleepy: true,
  },
  {
    id: "test-triage",
    name: "Test Triage Assistant",
    shape: "triage",
    headline: "It reads failures so you don’t have to.",
    text: "A small AI says why a test failed. When it isn’t sure, it asks a bigger one.",
    builtWith: "Python, scikit-learn, RAG, ChromaDB",
    code: repo("Failure-classifier"),
  },
  {
    id: "commit-climb",
    name: "Commit Climb",
    shape: "mountain",
    headline: "Your year of coding, as a mountain.",
    text: "Type your GitHub name, climb your year in 3D, and get a funny title at the top.",
    builtWith: "Next.js, three.js, PostgreSQL",
    code: repo("commit-climb"),
    live: "https://commit-climb.vercel.app",
  },
  {
    id: "testdino-mcp",
    name: "TestDino MCP",
    shape: "plug",
    headline: "Plug your AI into your tests.",
    text: "Ask Claude or Cursor what failed last night. It looks inside TestDino and tells you.",
    builtWith: "Built with the team at TestDino",
    about: "https://docs.testdino.com/mcp/overview",
  },
  {
    id: "dino",
    name: "Dino",
    shape: "dino",
    headline: "Meet Dino. It knows your tests.",
    text: "The AI assistant inside TestDino. Ask in plain words. It can also make changes, but asks you first.",
    builtWith: "Built with the team at TestDino",
    about: "https://docs.testdino.com/ai/dino",
  },
  {
    id: "failure-classifier",
    name: "Failure Classifier",
    shape: "prism",
    headline: "It names what went wrong.",
    text: "The model in TestDino that reads a failed test and says what kind of problem it is.",
    builtWith: "Built with the team at TestDino",
    about: "https://docs.testdino.com/platform/playwright-ai-failure-analysis",
  },
  {
    id: "interview-compass",
    name: "Interview Compass",
    shape: "compass",
    headline: "Paste a job post. Get a plan.",
    text: "You get likely questions, flashcards, and what to study each day.",
    builtWith: "JavaScript, MongoDB, LLMs",
    code: repo("interview-compass"),
    live: "https://interview-compass.onrender.com",
    sleepy: true,
  },
];

// Each has its own little object in shapes.ts, in this order
export const SMALLER = [
  { name: "Transaction webhook service", text: "Never loses a payment.", code: repo("confluencr-assessment") },
  { name: "Test result backend", text: "Collects automated test results.", code: repo("Backend-Practice-Assignment") },
  { name: "Computer price estimator", text: "Pick parts, get a fair price.", code: repo("Computer-price-prediction") },
  { name: "Gold price prediction", text: "Learns from past markets.", code: repo("Gold-price-prediction") },
  { name: "Email Sender Pro", text: "Email campaigns, tracked live.", code: repo("Email-sender-pro") },
  { name: "Store analytics", text: "What shoppers really buy.", code: repo("Store-analytics") },
  { name: "Cafe bill analytics", text: "What sells, and when.", code: repo("Cafe-bill-analytics") },
  { name: "Titanic survival", text: "Who was likely to survive.", code: repo("Titanic-Survival-Prediction") },
  { name: "Flower species", text: "Knows flowers by their petals.", code: repo("Flower-species-classification") },
];

/** In the order of the brain regions in shapes.ts. */
export const SKILLS = [
  { name: "Languages", items: "Python, TypeScript, JavaScript" },
  { name: "Backend", items: "Node.js, FastAPI, Fastify, REST APIs, Celery, BullMQ, Prisma, Pino, Zod, JWT/OAuth, SSE, Microservices" },
  { name: "Databases", items: "PostgreSQL, MongoDB, Redis, ChromaDB" },
  { name: "AI engineering", items: "LLMs, RAG, MCP, Agentic systems, scikit-learn, LiteLLM" },
  { name: "Cloud", items: "Docker, CI/CD, Azure" },
  { name: "Developer tools", items: "Git, GitHub, Claude Code, Codex, Postman, n8n, DataGrip" },
];

/** The Experience page: newest job first, one screen each. */
export const EXPERIENCE: {
  id: string; company: string; site: string; role: string; when: string;
  did: { shape: ShapeName; title: string; text: string }[];
}[] = [
  {
    id: "testdino", company: "TestDino", site: "https://testdino.com", role: "AI/ML & Backend Engineer", when: "Aug 2025 to Jan 2027",
    did: [
      { shape: "hub", title: "Taught AI to read tests", text: "I built the link that lets Claude and Cursor look inside TestDino and answer questions. Most TestDino users now use it." },
      { shape: "split", title: "Helped split one big app", text: "It became many small services. They are easier to fix, and each can grow when it needs to." },
      { shape: "funnel", title: "Made sense of messy errors", text: "I built a model that sorts raw test errors into 5+ kinds, so people find the cause faster." },
    ],
  },
  {
    id: "dotsquare-ai", company: "DotSquare AI", site: "https://dotsquareai.com", role: "AI Engineer", when: "May 2024 to Jul 2025",
    did: [
      { shape: "chat", title: "Built chatbots that remember", text: "They answered customers for pharmacy brands, keeping track of what was said before." },
      { shape: "gears", title: "Automated office work", text: "I set up workflows that let AI take over slow, repetitive jobs." },
    ],
  },
];

/** The Blog page: the five most read posts, by visitors, checked on 24 December 2026. */
const BLOG = "https://testdino.com/blog";
export const ALL_POSTS = `${BLOG}/author/vishwas-tiwari`;
export const POSTS: { shape: ShapeName; title: string; text: string; link: string }[] = [
  { shape: "trophy", title: "The best AI tools for writing tests", text: "What each one really gives you, and how to check its work before you trust it.", link: `${BLOG}/ai-test-generation-tools` },
  { shape: "agent", title: "Build an AI agent that tests for you", text: "Made with Claude and Playwright. It writes tests, runs them and helps fix them.", link: `${BLOG}/ai-testing-agent` },
  { shape: "cloud", title: "Playwright tests in Azure DevOps", text: "How to run them, read the reports and spot the ones that fail at random.", link: `${BLOG}/playwright-tests-in-azure` },
  { shape: "lock", title: "3 checks before AI touches your tests", text: "Pick a safe tool, keep its jobs apart, and don’t just take the AI’s word for it.", link: `${BLOG}/mcp-checks` },
  { shape: "pencil", title: "5 ways to write tests with AI", text: "Each one with real code, and how to choose between them.", link: `${BLOG}/ai-write-playwright-tests` },
];
