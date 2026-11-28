export type AccentPreference = 'zinc' | 'indigo' | 'emerald';
export type IdeaCategory = 'SaaS' | 'AI Tool' | 'Developer Utility';

export interface FeaturedExperiment {
  id: string;
  key: string;
  title: string;
  tag: string;
  year: string;
  summary: string;
  stack: string[];
  notes: string;
}

export interface StackEntry {
  name: string;
  detail: string;
}

export interface SocialLinkEntry {
  label: string;
  handle: string;
  href?: string;
  copyValue?: string;
}

export const PROFILE = {
  monogram: 'SV',
  name: 'Sipiliano Vahai',
  role: 'Systems & Interface Engineer',
  email: 'hello@sipilianovahai.dev',
  handle: '@sipilianovahai',
};

export const ACCENT_OPTIONS: {
  id: AccentPreference;
  label: string;
  swatch: string;
}[] = [
  { id: 'zinc', label: 'Zinc', swatch: '#fafafa' },
  { id: 'indigo', label: 'Indigo', swatch: '#818cf8' },
  { id: 'emerald', label: 'Emerald', swatch: '#34d399' },
];

export const IDEA_CATEGORIES: IdeaCategory[] = [
  'SaaS',
  'AI Tool',
  'Developer Utility',
];

export const FEATURED_EXPERIMENTS: FeaturedExperiment[] = [
  {
    id: 'edge-ledger',
    key: 'SV-14',
    title: 'Workers Edge Telemetry Mesh',
    tag: 'Infrastructure',
    year: '2026',
    summary:
      'Zero-cold-start Cloudflare Workers endpoint probing PoP colo, HTTP protocol, and round-trip latency.',
    stack: ['Cloudflare Workers', 'Web Fetch API', 'TypeScript'],
    notes:
      'Routes /api/* through run_worker_first while serving immutable Vite bundles directly from Workers Static Assets.',
  },
  {
    id: 'audiolys-pad',
    key: 'SV-11',
    title: 'Audiolys Spatial Pad & WebMIDI',
    tag: 'Audio DSP',
    year: '2026',
    summary:
      'CNC-milled optical encoder surface paired with a sub-8ms browser spatial delay engine.',
    stack: ['WebMIDI', 'Web Audio API', 'TypeScript'],
    notes:
      'Encodes patch snapshots directly into compact URL fragments with zero server persistence required.',
  },
  {
    id: 'flux-type',
    key: 'SV-09',
    title: 'Geometric Flux Variable Type Lab',
    tag: 'Typography',
    year: '2026',
    summary:
      'Precision editorial layout engine interpolating optical weight and slant along calibrated pointer vectors.',
    stack: ['React 19', 'Variable Fonts', 'Framer Motion'],
    notes:
      'GPU-composited transforms preserve 120Hz frame budgets with automatic reduced-motion fallback.',
  },
  {
    id: 'era-eink',
    key: 'SV-06',
    title: 'Era Solar E-Ink Focus Companion',
    tag: 'Hardware',
    year: '2025',
    summary:
      'Pocket 4.2-inch matte e-paper agenda and weather companion sustained by indoor window solar harvesting.',
    stack: ['Embedded Rust', '1-Bit UI', 'Solar PMIC'],
    notes:
      'Achieved 4 months of continuous desk autonomy using custom partial-refresh look-up tables.',
  },
];

export const STACK_ITEMS: StackEntry[] = [
  { name: 'Cloudflare Workers', detail: 'Edge Fetch & Static Assets' },
  { name: 'React 19 + TypeScript', detail: 'Strict UI Architecture' },
  { name: 'Tailwind CSS v4', detail: 'Hairline Token System' },
  { name: 'Framer Motion + cmdk', detail: 'Keyboard & Spring UX' },
];

export const PROFILE_LINKS: SocialLinkEntry[] = [
  {
    label: 'GitHub',
    handle: 'github.com/sipilianovahai',
    href: 'https://github.com',
  },
  {
    label: 'X / Twitter',
    handle: '@sipilianovahai',
    href: 'https://x.com',
  },
  {
    label: 'Email',
    handle: PROFILE.email,
    copyValue: PROFILE.email,
  },
];

export const PREVIEW_FALLBACK_IDEAS: Record<
  IdeaCategory,
  {
    id: string;
    title: string;
    summary: string;
    stack: string[];
    difficulty: 'Low · 1d' | 'Medium · 3d' | 'High · 1w';
  }[]
> = {
  SaaS: [
    {
      id: 'saas-101',
      title: 'Edge Feature Flag & Rollout Ledger',
      summary:
        'Sub-millisecond flag evaluator served from Workers KV with deterministic percentage rollouts and immutable audit diffs.',
      stack: ['Cloudflare Workers', 'Workers KV', 'React 19', 'TypeScript'],
      difficulty: 'Medium · 3d',
    },
    {
      id: 'saas-102',
      title: 'Changelog-to-Release Digest Studio',
      summary:
        'Ingests merged pull request titles and ships a clean Linear-style public changelog with RSS and Slack webhook dispatch.',
      stack: ['Workers', 'D1 SQLite', 'Tailwind CSS', 'Webhooks'],
      difficulty: 'Medium · 3d',
    },
  ],
  'AI Tool': [
    {
      id: 'ai-201',
      title: 'Structured Prompt Diff & Eval Bench',
      summary:
        'Side-by-side schema validator comparing JSON outputs across prompt revisions with latency and token-cost tracking.',
      stack: ['Workers AI', 'JSON Schema', 'React', 'JetBrains Mono'],
      difficulty: 'Medium · 3d',
    },
    {
      id: 'ai-202',
      title: 'Semantic Docs Command Search',
      summary:
        'Cmd+K vector retrieval bar that indexes markdown repositories into compact embeddings for instant inline answers.',
      stack: ['Vectorize', 'cmdk', 'Cloudflare Workers', 'MDX'],
      difficulty: 'High · 1w',
    },
  ],
  'Developer Utility': [
    {
      id: 'dev-301',
      title: 'HTTP Header & TLS Inspector',
      summary:
        'Inspects live CORS, CSP, and Cache-Control directives from the nearest Cloudflare PoP with one-click fix snippets.',
      stack: ['Cloudflare Workers', 'Fetch API', 'TypeScript', 'cmdk'],
      difficulty: 'Low · 1d',
    },
    {
      id: 'dev-302',
      title: 'OKLCH Dark Surface Token Generator',
      summary:
        'Generates accessible obsidian and zinc surface steps with hairline border opacities and copyable Tailwind v4 CSS variables.',
      stack: ['OKLCH Color Math', 'React', 'Tailwind v4', 'LocalStorage'],
      difficulty: 'Low · 1d',
    },
  ],
};
