interface Env {
  ASSETS: {
    fetch: (req: Request) => Promise<Response>;
  };
  VIBE_KV?: {
    get: (key: string) => Promise<string | null>;
    put: (key: string, value: string) => Promise<void>;
  };
  DISCORD_WEBHOOK_URL?: string;
}

type IdeaCategory = 'SaaS' | 'AI Tool' | 'Developer Utility';

interface IdeaTemplate {
  id: string;
  title: string;
  summary: string;
  stack: string[];
  difficulty: 'Low · 1d' | 'Medium · 3d' | 'High · 1w';
}

interface CheckinEntry {
  id: string;
  device: string;
  city: string;
  country: string;
  colo: string;
  note: string;
  timestamp: string;
}

interface VisitsData {
  totalCount: number;
  recent: CheckinEntry[];
}

const VISITS_KV_KEY = 'visits_data';

const ALLOWED_CATEGORIES: readonly IdeaCategory[] = [
  'SaaS',
  'AI Tool',
  'Developer Utility',
];

const IDEA_CATALOG: Record<IdeaCategory, IdeaTemplate[]> = {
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
    {
      id: 'saas-103',
      title: 'Zero-Bloat Uptime & Colo Probe',
      summary:
        'Multi-region HTTP latency checker tracking TTFB percentiles across edge PoPs with crisp Sparkline incident timelines.',
      stack: ['Workers Cron', 'Durable Objects', 'TypeScript', 'Chart Primitives'],
      difficulty: 'High · 1w',
    },
    {
      id: 'saas-104',
      title: 'Minimalist Invoice & Retainer Portal',
      summary:
        'Single-URL client billing workspace with instant PDF print layout, time-block ledger, and zero-login signed links.',
      stack: ['React', 'Web Crypto API', 'Workers', 'CSS Print'],
      difficulty: 'Low · 1d',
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
    {
      id: 'ai-203',
      title: 'Release Note Tone Normalizer',
      summary:
        'Transforms rough engineering commit messages into crisp, user-facing release notes aligned to a strict house style guide.',
      stack: ['Edge Inference', 'TypeScript', 'Clipboard API', 'Sonner'],
      difficulty: 'Low · 1d',
    },
    {
      id: 'ai-204',
      title: 'SQL Query Explainer & Index Advisor',
      summary:
        'Pastes EXPLAIN ANALYZE plans and highlights sequential scans with copyable composite index recommendations.',
      stack: ['Workers', 'AST Parser', 'React', 'Tailwind CSS'],
      difficulty: 'Medium · 3d',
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
    {
      id: 'dev-303',
      title: 'Webhook Payload Replay Tunnel',
      summary:
        'Captures incoming signed JSON webhooks at the edge and replays them cleanly against localhost with full header diffs.',
      stack: ['Workers', 'Durable Objects', 'WebSockets', 'TypeScript'],
      difficulty: 'High · 1w',
    },
    {
      id: 'dev-304',
      title: 'Cron Expression Visualizer & Next-Run Simulator',
      summary:
        'Parses 5-field Wrangler cron schedules and previews the next 20 UTC and local execution timestamps in tabular mono.',
      stack: ['TypeScript', 'Intl.DateTimeFormat', 'React', 'Framer Motion'],
      difficulty: 'Low · 1d',
    },
  ],
};

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function detectDevice(userAgent: string | null): string {
  const ua = userAgent ?? '';
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Android/i.test(ua)) {
    return /Mobile/i.test(ua) ? 'Android Phone' : 'Android Tablet';
  }
  if (/CrOS/i.test(ua)) return 'Chromebook';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac';
  if (/Windows/i.test(ua)) return 'Windows PC';
  if (/Linux/i.test(ua)) return 'Linux PC';
  return 'Web Device';
}

function parseVisitsData(raw: string | null): VisitsData {
  if (!raw) {
    return { totalCount: 0, recent: [] };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<VisitsData>;
    const totalCount =
      typeof parsed.totalCount === 'number' && Number.isFinite(parsed.totalCount)
        ? parsed.totalCount
        : 0;
    const recent = Array.isArray(parsed.recent) ? parsed.recent : [];
    return { totalCount, recent };
  } catch {
    return { totalCount: 0, recent: [] };
  }
}

function handleEdgeRequest(request: Request): Response {
  const cf = (request as any).cf as Record<string, unknown> | undefined;

  return jsonResponse({
    ok: true,
    colo: typeof cf?.colo === 'string' && cf.colo ? cf.colo : 'EDGE',
    city: typeof cf?.city === 'string' && cf.city ? cf.city : 'Cloudflare Edge',
    country: typeof cf?.country === 'string' && cf.country ? cf.country : 'Global',
    timezone: typeof cf?.timezone === 'string' && cf.timezone ? cf.timezone : 'UTC',
    protocol:
      typeof cf?.httpProtocol === 'string' && cf.httpProtocol ? cf.httpProtocol : 'HTTP/2',
    serverTime: new Date().toISOString(),
    runtime: 'Cloudflare Workers',
  });
}

async function handleIdeaRequest(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(
      { ok: false, error: 'Invalid JSON request body.' },
      400
    );
  }

  if (!body || typeof body !== 'object') {
    return jsonResponse(
      { ok: false, error: 'Request body must be a JSON object.' },
      400
    );
  }

  const rawCategory = (body as Record<string, unknown>).category;
  const excludeId = (body as Record<string, unknown>).excludeId;

  if (
    typeof rawCategory !== 'string' ||
    !ALLOWED_CATEGORIES.includes(rawCategory as IdeaCategory)
  ) {
    return jsonResponse(
      {
        ok: false,
        error: `Invalid category. Expected one of: ${ALLOWED_CATEGORIES.join(', ')}.`,
      },
      400
    );
  }

  const category = rawCategory as IdeaCategory;
  const pool = IDEA_CATALOG[category];
  const filtered =
    typeof excludeId === 'string'
      ? pool.filter((item) => item.id !== excludeId)
      : pool;
  const candidates = filtered.length > 0 ? filtered : pool;
  const selected = candidates[Math.floor(Math.random() * candidates.length)];

  return jsonResponse({
    ok: true,
    id: selected.id,
    category,
    title: selected.title,
    summary: selected.summary,
    stack: selected.stack,
    difficulty: selected.difficulty,
    generatedAt: new Date().toISOString(),
  });
}

async function handleGetCheckins(env: Env): Promise<Response> {
  if (!env.VIBE_KV) {
    return jsonResponse({
      ok: true,
      kvConnected: false,
      totalCount: 0,
      recent: [],
    });
  }

  const raw = await env.VIBE_KV.get(VISITS_KV_KEY);
  const data = parseVisitsData(raw);

  return jsonResponse({
    ok: true,
    kvConnected: true,
    totalCount: data.totalCount,
    recent: data.recent,
  });
}

async function handlePostCheckin(request: Request, env: Env): Promise<Response> {
  let note = '';
  try {
    const contentType = request.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const body = (await request.json()) as Record<string, unknown> | null;
      if (body && typeof body.note === 'string') {
        note = body.note.trim().slice(0, 120);
      }
    }
  } catch {
    note = '';
  }

  const cf = (request as any).cf as Record<string, unknown> | undefined;
  const device = detectDevice(request.headers.get('user-agent'));
  const city = typeof cf?.city === 'string' && cf.city ? cf.city : 'Cloudflare Edge';
  const country = typeof cf?.country === 'string' && cf.country ? cf.country : 'Global';
  const colo = typeof cf?.colo === 'string' && cf.colo ? cf.colo : 'EDGE';

  const entry: CheckinEntry = {
    id: crypto.randomUUID(),
    device,
    city,
    country,
    colo,
    note,
    timestamp: new Date().toISOString(),
  };

  let kvConnected = false;
  let totalCount = 1;
  let recent: CheckinEntry[] = [entry];

  if (env.VIBE_KV) {
    kvConnected = true;
    const raw = await env.VIBE_KV.get(VISITS_KV_KEY);
    const current = parseVisitsData(raw);
    const updated: VisitsData = {
      totalCount: current.totalCount + 1,
      recent: [entry, ...current.recent].slice(0, 12),
    };
    await env.VIBE_KV.put(VISITS_KV_KEY, JSON.stringify(updated));
    totalCount = updated.totalCount;
    recent = updated.recent;
  }

  let discordSent = false;
  if (env.DISCORD_WEBHOOK_URL) {
    try {
      const fields = [
        { name: 'Device', value: device, inline: true },
        { name: 'Location', value: `${city}, ${country} · ${colo}`, inline: true },
        { name: 'Total Check-Ins', value: String(totalCount), inline: true },
      ];
      if (note) {
        fields.push({ name: 'Visitor Note', value: note, inline: false });
      }

      const discordResponse = await fetch(env.DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          embeds: [
            {
              title: 'New Device Check-In',
              color: 0x6366f1,
              fields,
              timestamp: entry.timestamp,
            },
          ],
        }),
      });
      discordSent = discordResponse.ok;
    } catch {
      discordSent = false;
    }
  }

  console.log('CHECKIN_SAVED', { device, city, discordSent });

  return jsonResponse({
    ok: true,
    kvConnected,
    totalCount,
    recent,
    entry,
    discordNotified: discordSent,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/edge') {
      if (request.method === 'GET') {
        return handleEdgeRequest(request);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/idea') {
      if (request.method === 'POST') {
        return handleIdeaRequest(request);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/checkins') {
      if (request.method === 'GET') {
        return handleGetCheckins(env);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/checkin') {
      if (request.method === 'POST') {
        return handlePostCheckin(request, env);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ ok: false, error: 'API endpoint not found.' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
