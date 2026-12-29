export const PROFILE = {
  name: "Rahul Sharma",
  shortMark: "RS // ORBIT",
  role: "Software Engineer — GenAI",
  tagline:
    "Engineering GenAI-powered developer workflows, multi-agent systems, and fun cosmic builds while constantly exploring new tools and AI trends.",
  location: "Noida, Uttar Pradesh, India",
  timezone: "IST (UTC+5:30)",
  email: "rahul.sharma62400@gmail.com",
  phone: "+91 7254878700",
  phoneHref: "tel:+917254878700",
  linkedin: "https://www.linkedin.com/in/rahul-sharma-722842200/",
  github: "https://github.com/xblade20",
  githubHandle: "@xblade20",
  resumeUrl: "/Rahul_Sharma_Resume.pdf",
  availability: "Open to GenAI & AI Engineering opportunities",
  summaryParagraphs: [
    "I'm a Software Engineer with 2.5+ years of experience at my organisation building GenAI-powered software engineering tools in Python. My focus is turning complex, unstructured inputs into reliable technical outputs, streamlined automation, and scalable cloud-backed services.",
    "Outside work, I love experimenting with emerging AI frameworks, agentic coding tools, and shipping fun, useful side projects — from knowledge assistants and QA automation suites to neon-themed web apps and retro arcade games.",
  ],
} as const;

export const NAV_ITEMS = [
  { id: "home", label: "Launch" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "showcase", label: "Highlights" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "credentials", label: "Credentials" },
  { id: "contact", label: "Contact" },
] as const;

export const MARQUEE_ROW_1 = [
  "Python 3.12+",
  "FastAPI",
  "OpenAI API",
  "Gemini API",
  "GitHub Copilot CLI",
  "Tree-sitter",
  "LangGraph",
  "LangChain",
  "RAG Systems",
  "Multi-Agent AI",
] as const;

export const MARQUEE_ROW_2 = [
  "Azure AI Foundry",
  "Azure App Service",
  "AWS EC2",
  "Nginx",
  "Docker",
  "Azure Pipelines",
  "GitHub Actions",
  "MongoDB",
  "Pandas",
  "Robot Framework",
] as const;

export interface MetricItem {
  value: number;
  prefix?: string;
  suffix: string;
  label: string;
  detail: string;
  accent: "cyan" | "violet" | "mint" | "sky";
}

export const IMPACT_METRICS: MetricItem[] = [
  {
    value: 2.5,
    suffix: "+",
    label: "Years Building GenAI",
    detail: "Python-first LLM workflows, REST APIs, automation pipelines, and cloud deployments",
    accent: "cyan",
  },
  {
    value: 2,
    suffix: "",
    label: "Google Cloud Certs",
    detail: "Partner Specialist credentials in Gemini Agent Development & Deployment (2026)",
    accent: "violet",
  },
  {
    value: 8,
    suffix: "+",
    label: "Open-Source Builds",
    detail: "GenAI apps, automated QA suites, neon web experiments, and playable arcade games",
    accent: "mint",
  },
  {
    value: 6,
    suffix: "",
    label: "Core Tech Domains",
    detail: "Spanning GenAI & agents, APIs, cloud platforms, CI/CD, data, and test automation",
    accent: "sky",
  },
];

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  focusTitle: string;
  focusSubtitle: string;
  badge: string;
  highlights: string[];
  stack: string[];
  accent: "cyan" | "violet";
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "organisation",
    period: "June 2024 — Present",
    role: "Project Engineer",
    organization: "Organisation",
    location: "Noida, India",
    focusTitle: "GenAI Software Engineering & Cloud Automation",
    focusSubtitle:
      "Contributing as part of a lean engineering team focused on building AI-assisted software development tools, automated documentation pipelines, and reliable cloud deployments.",
    badge: "Current Role",
    accent: "cyan",
    highlights: [
      "Significantly improved the quality, structure, and completeness of LLM-generated technical documentation by designing cleaner prompt workflows and filtering out noisy or redundant output.",
      "Optimized multi-step AI code-generation pipelines to substantially cut execution time, strengthen first-pass correctness, and minimize costly retry loops.",
      "Built and debugged AST-powered repository analysis and validation logic (using Tree-sitter) to generate more accurate, functional software artifacts.",
      "Enhanced reliability across prompt-driven maintenance and modernization workflows for existing applications.",
      "Upgraded UI readability and data visualization, integrated modern AI coding assistants, and deployed Python backend services on cloud infrastructure behind Nginx.",
      "Strengthened software quality through automated end-to-end test suites built with Robot Framework.",
    ],
    stack: [
      "Python 3.12+",
      "FastAPI",
      "Tree-sitter",
      "OpenAI & Gemini APIs",
      "GitHub Copilot CLI",
      "Azure",
      "AWS EC2",
      "Nginx",
      "CI/CD",
      "Robot Framework",
    ],
  },
  {
    id: "genai-training",
    period: "2024",
    role: "GenAI Specialist Training",
    organization: "Organisation Learning Track",
    location: "Remote / India",
    focusTitle: "Multi-Agent Systems, RAG & LLM Orchestration",
    focusSubtitle:
      "Recognized by leadership for strong technical performance and assessment scores across hands-on GenAI engineering modules.",
    badge: "Leader Recognized",
    accent: "violet",
    highlights: [
      "Built a business analysis and market research assistant powered by a collaborative multi-agent architecture.",
      "Hands-on practice with Retrieval-Augmented Generation (RAG), LangChain, and LangGraph across applied demos and labs.",
    ],
    stack: ["Python", "Multi-Agent Systems", "RAG", "LangChain", "LangGraph"],
  },
];

export interface ShowcaseSlide {
  id: string;
  index: string;
  tag: string;
  title: string;
  description: string;
  highlights: string[];
  accent: "cyan" | "violet" | "mint" | "sky";
}

export const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: "agentic",
    index: "01",
    tag: "AI Architecture",
    title: "Agentic & Multi-Agent Workflows",
    description:
      "Designing coordinated LLM agents that decompose research, planning, analysis, and code tasks into reliable, observable steps.",
    highlights: ["LangGraph", "LangChain", "Tool Calling", "Prompt Systems"],
    accent: "violet",
  },
  {
    id: "doc-code",
    index: "02",
    tag: "Developer Tooling",
    title: "AST Analysis & Code-Gen Pipelines",
    description:
      "Pairing Tree-sitter code parsing with structured LLM prompting to understand repositories, draft technical specs, and accelerate builds.",
    highlights: ["Tree-sitter", "Output Validation", "First-Pass Quality", "Modernization"],
    accent: "cyan",
  },
  {
    id: "cloud-ops",
    index: "03",
    tag: "Production Ops",
    title: "APIs, Cloud & Automated Delivery",
    description:
      "Wrapping GenAI capabilities in clean FastAPI services, container-ready setups, reverse proxies, and repeatable CI/CD pipelines.",
    highlights: ["FastAPI", "Azure AI Foundry", "AWS EC2 + Nginx", "CI/CD"],
    accent: "sky",
  },
  {
    id: "playful-builds",
    index: "04",
    tag: "Curiosity Lab",
    title: "Fun Experiments & Creative Builds",
    description:
      "Keeping engineering joyful by shipping neon web utilities, arcade games, visual challenges, and weekend explorations of new AI trends.",
    highlights: ["NeoCalc", "Pygame", "Interactive UI", "Trend Exploration"],
    accent: "mint",
  },
];

export interface SkillGroup {
  id: string;
  category: string;
  code: string;
  accent: "cyan" | "violet" | "mint" | "sky";
  skills: string[];
  description: string;
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "genai",
    category: "GenAI & LLMs",
    code: "MOD-01",
    accent: "violet",
    description: "LLM orchestration, agent workflows, code parsing, and prompt engineering.",
    skills: [
      "OpenAI API",
      "Gemini API",
      "GitHub Copilot CLI",
      "Prompt Engineering",
      "Tree-sitter Parsing",
      "RAG",
      "LangChain",
      "LangGraph",
      "Multi-Agent Systems",
    ],
  },
  {
    id: "backend",
    category: "Languages, APIs & Data",
    code: "MOD-02",
    accent: "cyan",
    description: "Python-first backend architecture, REST services, and structured data.",
    skills: ["Python (3.12+)", "FastAPI", "REST API Design", "Postman", "Pandas", "MongoDB"],
  },
  {
    id: "cloud",
    category: "Cloud Platforms",
    code: "MOD-03",
    accent: "sky",
    description: "Deploying, securing, and scaling AI services across Azure and AWS.",
    skills: [
      "Azure App Service",
      "Azure Blob Storage",
      "Azure AI Foundry",
      "Azure Key Vault",
      "Azure VMs",
      "AWS EC2",
    ],
  },
  {
    id: "devops",
    category: "CI/CD & DevOps",
    code: "MOD-04",
    accent: "mint",
    description: "Automated delivery pipelines, reverse proxies, and containerization.",
    skills: [
      "Azure Pipelines",
      "GitHub Actions",
      "GitLab CI",
      "Jenkins",
      "Docker",
      "Nginx",
      "Git",
    ],
  },
  {
    id: "testing",
    category: "Testing & Workflow",
    code: "MOD-05",
    accent: "cyan",
    description: "Reliable QA automation and agile delivery tooling.",
    skills: ["Robot Framework", "SeleniumLibrary", "Azure DevOps", "Jira"],
  },
  {
    id: "exploration",
    category: "Exploring & Side Builds",
    code: "MOD-06",
    accent: "violet",
    description: "Always tinkering with new AI dev workflows, creative UI, and game dev.",
    skills: ["Agentic Coding", "Next.js & GSAP", "Motion Design", "Pygame", "UI Experimentation"],
  },
];

export type ProjectCategory = "All" | "GenAI & AI" | "Games & Fun" | "Automation & Web";

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: Exclude<ProjectCategory, "All">;
  tags: string[];
  accent: "cyan" | "violet" | "mint" | "sky";
  badge: string;
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "multi-agent-research",
    title: "Multi-Agent Market Research Assistant",
    subtitle: "Applied GenAI Build · Leader Recognized",
    description:
      "A collaborative multi-agent business analysis and market research tool combining RAG pipelines, LangChain, and LangGraph workflows to turn raw information into structured insights.",
    category: "GenAI & AI",
    badge: "Featured",
    accent: "violet",
    featured: true,
    tags: ["Multi-Agent", "RAG", "LangChain", "LangGraph", "Python"],
  },
  {
    id: "genai-flask-assistant",
    title: "GenAI Flask Knowledge Assistant",
    subtitle: "Personal Build · Open Source",
    description:
      "A Python-powered knowledge assistant built with Flask to explore conversational retrieval and lightweight GenAI web deployment.",
    category: "GenAI & AI",
    badge: "GitHub",
    accent: "cyan",
    featured: true,
    githubUrl: "https://github.com/xblade20/genai-flask-knowledge-assistant",
    tags: ["Python", "Flask", "GenAI", "Knowledge Retrieval"],
  },
  {
    id: "agentic-ai-day2",
    title: "Agentic AI Experiments",
    subtitle: "Personal Lab · Notebooks",
    description:
      "Hands-on notebooks exploring agentic AI patterns, tool-calling flows, and emerging LLM orchestration techniques.",
    category: "GenAI & AI",
    badge: "GitHub",
    accent: "violet",
    githubUrl: "https://github.com/xblade20/AgenticAiDay2",
    tags: ["Jupyter Notebook", "Agentic AI", "LLM Workflows"],
  },
  {
    id: "saucedemo-tests",
    title: "SauceDemo Test Automation Suite",
    subtitle: "QA Engineering · Open Source",
    description:
      "Automated end-to-end test suite for the SauceDemo web application, engineered with Robot Framework and SeleniumLibrary.",
    category: "Automation & Web",
    badge: "GitHub",
    accent: "mint",
    githubUrl: "https://github.com/xblade20/saucedemo_tests",
    tags: ["Robot Framework", "SeleniumLibrary", "QA Automation"],
  },
  {
    id: "neocalc",
    title: "NeoCalc",
    subtitle: "Neon Web App · Open Source",
    description:
      "A sleek web-based calculator wrapped in a neon aesthetic and paired with soothing background music — proof that utility tools can be fun too.",
    category: "Games & Fun",
    badge: "Live Demo",
    accent: "cyan",
    githubUrl: "https://github.com/xblade20/NeoCalc",
    liveUrl: "https://xblade20.github.io/NeoCalc/",
    tags: ["JavaScript", "Neon UI", "Web Audio"],
  },
  {
    id: "brickgame",
    title: "BrickGame (+ Android Port)",
    subtitle: "Arcade Game · Open Source",
    description:
      "A fun brick-breaker arcade game featuring multiple difficulty levels and powerups built in Python with Pygame — also ported to Android.",
    category: "Games & Fun",
    badge: "GitHub",
    accent: "sky",
    githubUrl: "https://github.com/xblade20/BrickGame",
    tags: ["Python", "Pygame", "Powerups", "Android Port"],
  },
  {
    id: "memorygame",
    title: "Visual Memory Game",
    subtitle: "Browser Game · Open Source",
    description:
      "A crisp, lightweight JavaScript browser game designed to challenge and sharpen visual memory.",
    category: "Games & Fun",
    badge: "Live Demo",
    accent: "violet",
    githubUrl: "https://github.com/xblade20/MemoryGame",
    liveUrl: "https://xblade20.github.io/MemoryGame/",
    tags: ["JavaScript", "Interactive", "Browser Game"],
  },
  {
    id: "indian-restaurant-menu",
    title: "Indian Restaurant Menu UI",
    subtitle: "Web Design · Open Source",
    description:
      "A visually crafted restaurant menu layout built with clean HTML and styling.",
    category: "Automation & Web",
    badge: "Live Demo",
    accent: "mint",
    githubUrl: "https://github.com/xblade20/IndianRestaurantMenu",
    liveUrl: "https://xblade20.github.io/IndianRestaurantMenu/",
    tags: ["HTML", "CSS", "UI Design"],
  },
];

export const CERTIFICATIONS = [
  {
    id: "gemini-agent-dev",
    title: "Certified Partner Specialist — Gemini Agent Development",
    issuer: "Google Cloud",
    year: "2026",
    code: "GCP-GAD-2026",
    accent: "cyan" as const,
  },
  {
    id: "gemini-deployment",
    title: "Certified Partner Specialist — Gemini Deployment",
    issuer: "Google Cloud",
    year: "2026",
    code: "GCP-GDEP-2026",
    accent: "violet" as const,
  },
];

export const EDUCATION = {
  degree: "B.Tech, Computer Science and Engineering",
  institution: "Techno India University",
  year: "2022",
  code: "EDU-2022",
} as const;
