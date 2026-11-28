interface DurableObjectCtx {
  acceptWebSocket: (ws: WebSocket, tags?: string[]) => void;
  getWebSockets: (tag?: string) => WebSocket[];
}

declare const WebSocketPair: {
  new (): { 0: WebSocket; 1: WebSocket };
};

interface Env {
  ASSETS: {
    fetch: (req: Request) => Promise<Response>;
  };
  VIBE_KV?: {
    get: (key: string) => Promise<string | null>;
    put: (key: string, value: string) => Promise<void>;
  };
  DISCORD_WEBHOOK_URL?: string;
  ADMIN_PIN?: string;
  LIVE_ROOM?: any;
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

interface SiteStatusData {
  text: string;
  updatedAt: string | null;
}

interface ShortLink {
  slug: string;
  url: string;
  clicks: number;
  createdAt: string;
}

const VISITS_KV_KEY = 'visits_data';
const STATUS_KV_KEY = 'site_status';
const LINKS_KV_KEY = 'short_links';
const DEFAULT_STATUS_TEXT = 'Available / Building';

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

export class LiveRoom {
  private ctx: DurableObjectCtx;
  private env: Env;

  constructor(ctx: DurableObjectCtx, env: Env) {
    this.ctx = ctx;
    this.env = env;
  }

  private broadcast(payload: unknown, exclude?: WebSocket): void {
    const message = JSON.stringify(payload);
    const sockets = this.ctx.getWebSockets();
    for (const socket of sockets) {
      if (exclude && socket === exclude) continue;
      try {
        socket.send(message);
      } catch {
        // Ignore broken sockets during broadcast
      }
    }
  }

  async fetch(request: Request): Promise<Response> {
    const upgradeHeader = request.headers.get('Upgrade');
    if (!upgradeHeader || upgradeHeader.toLowerCase() !== 'websocket') {
      return new Response('Expected Upgrade: websocket', { status: 426 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    this.ctx.acceptWebSocket(server);

    const activeCount = this.ctx.getWebSockets().length;
    this.broadcast({ type: 'presence', count: activeCount });

    return new Response(null, { status: 101, webSocket: client } as any);
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== 'string') return;
    try {
      const data = JSON.parse(message) as { type?: string; device?: string };
      if (data?.type === 'pulse') {
        const device =
          typeof data.device === 'string' && data.device.trim()
            ? data.device.trim().slice(0, 48)
            : 'Web Device';
        this.broadcast({
          type: 'pulse',
          device,
          at: new Date().toISOString(),
        });
      } else if (data?.type === 'ping') {
        ws.send(
          JSON.stringify({
            type: 'presence',
            count: this.ctx.getWebSockets().length,
          })
        );
      }
    } catch {
      // Ignore malformed WebSocket payloads
    }
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    try {
      ws.close();
    } catch {
      // Already closed
    }
    const remaining = this.ctx.getWebSockets().filter((s) => s !== ws);
    this.broadcast({ type: 'presence', count: remaining.length }, ws);
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    try {
      ws.close();
    } catch {
      // Already closed
    }
    const remaining = this.ctx.getWebSockets().filter((s) => s !== ws);
    this.broadcast({ type: 'presence', count: remaining.length }, ws);
  }
}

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

function parseStatusData(raw: string | null): SiteStatusData {
  if (!raw) {
    return { text: DEFAULT_STATUS_TEXT, updatedAt: null };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<SiteStatusData>;
    const text =
      typeof parsed.text === 'string' && parsed.text.trim()
        ? parsed.text.trim()
        : DEFAULT_STATUS_TEXT;
    const updatedAt =
      typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null;
    return { text, updatedAt };
  } catch {
    return { text: DEFAULT_STATUS_TEXT, updatedAt: null };
  }
}

function parseLinksData(raw: string | null): ShortLink[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ShortLink =>
        Boolean(item) &&
        typeof item.slug === 'string' &&
        typeof item.url === 'string' &&
        typeof item.clicks === 'number'
    );
  } catch {
    return [];
  }
}

function isAdminAuthorized(request: Request, env: Env): boolean {
  if (!env.ADMIN_PIN || !env.ADMIN_PIN.trim()) return false;
  const headerPin = request.headers.get('x-admin-pin');
  return typeof headerPin === 'string' && headerPin === env.ADMIN_PIN;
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
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (!body || typeof body !== 'object') {
    return jsonResponse({ ok: false, error: 'Request body must be a JSON object.' }, 400);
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

async function handleDeleteCheckins(
  request: Request,
  env: Env,
  url: URL
): Promise<Response> {
  if (!isAdminAuthorized(request, env)) {
    return jsonResponse({ ok: false, error: 'Unauthorized admin request.' }, 401);
  }

  if (!env.VIBE_KV) {
    return jsonResponse({
      ok: true,
      kvConnected: false,
      totalCount: 0,
      recent: [],
    });
  }

  let targetId: string | null = url.searchParams.get('id');
  if (!targetId) {
    try {
      const contentType = request.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        const body = (await request.json()) as Record<string, unknown> | null;
        if (body && typeof body.id === 'string' && body.id.trim()) {
          targetId = body.id.trim();
        }
      }
    } catch {
      targetId = null;
    }
  }

  if (targetId) {
    const raw = await env.VIBE_KV.get(VISITS_KV_KEY);
    const current = parseVisitsData(raw);
    const filtered = current.recent.filter((item) => item.id !== targetId);
    const updated: VisitsData = {
      totalCount: Math.max(0, current.totalCount - (filtered.length < current.recent.length ? 1 : 0)),
      recent: filtered,
    };
    await env.VIBE_KV.put(VISITS_KV_KEY, JSON.stringify(updated));
    return jsonResponse({
      ok: true,
      kvConnected: true,
      totalCount: updated.totalCount,
      recent: updated.recent,
    });
  }

  const cleared: VisitsData = { totalCount: 0, recent: [] };
  await env.VIBE_KV.put(VISITS_KV_KEY, JSON.stringify(cleared));
  return jsonResponse({
    ok: true,
    kvConnected: true,
    totalCount: 0,
    recent: [],
  });
}

async function handleVerifyAdmin(request: Request, env: Env): Promise<Response> {
  if (!env.ADMIN_PIN || !env.ADMIN_PIN.trim()) {
    return jsonResponse(
      { ok: false, error: 'ADMIN_PIN is not configured on this Worker.' },
      503
    );
  }

  let pin = '';
  try {
    const body = (await request.json()) as Record<string, unknown> | null;
    if (body && typeof body.pin === 'string') {
      pin = body.pin;
    }
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (pin !== env.ADMIN_PIN) {
    return jsonResponse({ ok: false, error: 'Incorrect admin PIN.' }, 401);
  }

  return jsonResponse({ ok: true, verified: true });
}

async function handleGetStatus(env: Env): Promise<Response> {
  if (!env.VIBE_KV) {
    return jsonResponse({
      ok: true,
      kvConnected: false,
      status: DEFAULT_STATUS_TEXT,
      updatedAt: null,
    });
  }

  const raw = await env.VIBE_KV.get(STATUS_KV_KEY);
  const parsed = parseStatusData(raw);
  return jsonResponse({
    ok: true,
    kvConnected: true,
    status: parsed.text,
    updatedAt: parsed.updatedAt,
  });
}

async function handlePostStatus(request: Request, env: Env): Promise<Response> {
  if (!isAdminAuthorized(request, env)) {
    return jsonResponse({ ok: false, error: 'Unauthorized admin request.' }, 401);
  }

  let nextText = '';
  try {
    const body = (await request.json()) as Record<string, unknown> | null;
    const rawVal = body?.status ?? body?.text;
    if (typeof rawVal === 'string') {
      nextText = rawVal.trim().slice(0, 48);
    }
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (!nextText) {
    return jsonResponse({ ok: false, error: 'Status text cannot be empty.' }, 400);
  }

  const payload: SiteStatusData = {
    text: nextText,
    updatedAt: new Date().toISOString(),
  };

  if (env.VIBE_KV) {
    await env.VIBE_KV.put(STATUS_KV_KEY, JSON.stringify(payload));
  }

  return jsonResponse({
    ok: true,
    kvConnected: Boolean(env.VIBE_KV),
    status: payload.text,
    updatedAt: payload.updatedAt,
  });
}

async function handleTestDiscord(request: Request, env: Env): Promise<Response> {
  if (!isAdminAuthorized(request, env)) {
    return jsonResponse({ ok: false, error: 'Unauthorized admin request.' }, 401);
  }

  if (!env.DISCORD_WEBHOOK_URL) {
    return jsonResponse(
      { ok: false, error: 'DISCORD_WEBHOOK_URL is not configured.' },
      400
    );
  }

  const cf = (request as any).cf as Record<string, unknown> | undefined;
  const colo = typeof cf?.colo === 'string' && cf.colo ? cf.colo : 'EDGE';

  try {
    const res = await fetch(env.DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [
          {
            title: 'Admin Test Alert · Sipiliano Vahai',
            description: 'Live Discord webhook connection verified from Cloudflare Workers.',
            color: 0x6366f1,
            fields: [
              { name: 'Edge Node', value: colo, inline: true },
              { name: 'Status', value: 'Operational', inline: true },
            ],
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });
    return jsonResponse({ ok: res.ok, sent: res.ok }, res.ok ? 200 : 502);
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to reach Discord webhook.' }, 502);
  }
}

async function handleGetLinks(env: Env): Promise<Response> {
  if (!env.VIBE_KV) {
    return jsonResponse({ ok: true, kvConnected: false, links: [] });
  }
  const raw = await env.VIBE_KV.get(LINKS_KV_KEY);
  const links = parseLinksData(raw);
  return jsonResponse({ ok: true, kvConnected: true, links });
}

async function handleCreateLink(request: Request, env: Env): Promise<Response> {
  if (!isAdminAuthorized(request, env)) {
    return jsonResponse({ ok: false, error: 'Unauthorized admin request.' }, 401);
  }
  if (!env.VIBE_KV) {
    return jsonResponse({ ok: false, error: 'VIBE_KV is not bound.' }, 503);
  }

  let slug = '';
  let targetUrl = '';
  try {
    const body = (await request.json()) as Record<string, unknown> | null;
    if (body && typeof body.slug === 'string') {
      slug = body.slug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
    }
    if (body && typeof body.url === 'string') {
      targetUrl = body.url.trim();
    }
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (!/^[a-z0-9-]{1,32}$/.test(slug) || ['api', 'go', 'admin'].includes(slug)) {
    return jsonResponse(
      { ok: false, error: 'Slug must be 1–32 lowercase letters, numbers, or hyphens.' },
      400
    );
  }

  try {
    const parsed = new URL(targetUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return jsonResponse({ ok: false, error: 'URL must use http or https.' }, 400);
    }
    targetUrl = parsed.toString();
  } catch {
    return jsonResponse({ ok: false, error: 'Please provide a valid URL.' }, 400);
  }

  const raw = await env.VIBE_KV.get(LINKS_KV_KEY);
  const links = parseLinksData(raw);
  const existing = links.find((l) => l.slug === slug);

  const nextLink: ShortLink = {
    slug,
    url: targetUrl,
    clicks: existing ? existing.clicks : 0,
    createdAt: existing ? existing.createdAt : new Date().toISOString(),
  };

  const updated = [nextLink, ...links.filter((l) => l.slug !== slug)];
  await env.VIBE_KV.put(LINKS_KV_KEY, JSON.stringify(updated));

  return jsonResponse({ ok: true, links: updated, link: nextLink });
}

async function handleDeleteLink(
  request: Request,
  env: Env,
  url: URL
): Promise<Response> {
  if (!isAdminAuthorized(request, env)) {
    return jsonResponse({ ok: false, error: 'Unauthorized admin request.' }, 401);
  }
  if (!env.VIBE_KV) {
    return jsonResponse({ ok: false, error: 'VIBE_KV is not bound.' }, 503);
  }

  let slug = url.searchParams.get('slug')?.trim().toLowerCase() ?? '';
  if (!slug) {
    try {
      const contentType = request.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        const body = (await request.json()) as Record<string, unknown> | null;
        if (body && typeof body.slug === 'string') {
          slug = body.slug.trim().toLowerCase();
        }
      }
    } catch {
      slug = '';
    }
  }

  if (!slug) {
    return jsonResponse({ ok: false, error: 'Missing slug to delete.' }, 400);
  }

  const raw = await env.VIBE_KV.get(LINKS_KV_KEY);
  const links = parseLinksData(raw);
  const updated = links.filter((l) => l.slug !== slug);
  await env.VIBE_KV.put(LINKS_KV_KEY, JSON.stringify(updated));

  return jsonResponse({ ok: true, links: updated });
}

async function handleGoRedirect(
  request: Request,
  env: Env,
  url: URL
): Promise<Response> {
  const slug = decodeURIComponent(url.pathname.slice('/go/'.length))
    .replace(/\/+$/, '')
    .toLowerCase();

  if (!slug || !env.VIBE_KV) {
    return notFoundGoResponse(slug);
  }

  const raw = await env.VIBE_KV.get(LINKS_KV_KEY);
  const links = parseLinksData(raw);
  const matchIndex = links.findIndex((l) => l.slug === slug);

  if (matchIndex === -1) {
    return notFoundGoResponse(slug);
  }

  const matched = links[matchIndex];
  const updatedClicks = matched.clicks + 1;
  const updatedLinks = links.map((l, idx) =>
    idx === matchIndex ? { ...l, clicks: updatedClicks } : l
  );

  await env.VIBE_KV.put(LINKS_KV_KEY, JSON.stringify(updatedLinks));
  console.log('LINK_CLICK', slug);

  if (env.DISCORD_WEBHOOK_URL) {
    try {
      const cf = (request as any).cf as Record<string, unknown> | undefined;
      const city = typeof cf?.city === 'string' && cf.city ? cf.city : 'Edge';
      const colo = typeof cf?.colo === 'string' && cf.colo ? cf.colo : 'EDGE';
      await fetch(env.DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          embeds: [
            {
              title: `Short Link Clicked · /go/${slug}`,
              color: 0x6366f1,
              fields: [
                { name: 'Target', value: matched.url, inline: false },
                { name: 'Total Clicks', value: String(updatedClicks), inline: true },
                { name: 'Location', value: `${city} · ${colo}`, inline: true },
              ],
              timestamp: new Date().toISOString(),
            },
          ],
        }),
      });
    } catch {
      // Never block redirect if Discord webhook fails
    }
  }

  return Response.redirect(matched.url, 302);
}

function notFoundGoResponse(slug: string): Response {
  const safeSlug = slug.replace(/[^a-z0-9-_]/gi, '');
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Link Not Found — Sipiliano Vahai</title>
    <style>
      body { margin: 0; font-family: Inter, ui-sans-serif, system-ui, sans-serif; background: #09090b; color: #fafafa; min-height: 100vh; display: grid; place-items: center; padding: 24px; }
      .card { max-width: 420px; width: 100%; background: #111113; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 28px; }
      .mono { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 12px; color: #a1a1aa; }
      h1 { font-size: 20px; margin: 10px 0 8px; letter-spacing: -0.02em; }
      p { font-size: 14px; color: #a1a1aa; line-height: 1.5; margin: 0 0 20px; }
      a { display: inline-block; background: #fafafa; color: #09090b; text-decoration: none; font-size: 13px; font-weight: 500; padding: 9px 14px; border-radius: 8px; }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="mono">404 · /go/${safeSlug || 'unknown'}</div>
      <h1>Short link not found</h1>
      <p>This short link does not exist or has been removed from Sipiliano Vahai’s edge directory.</p>
      <a href="/">Return to Hub</a>
    </div>
  </body>
</html>`;

  return new Response(html, {
    status: 404,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Real-Time Durable Object WebSocket endpoint
    if (url.pathname === '/api/live') {
      if (!env.LIVE_ROOM) {
        return jsonResponse(
          { ok: false, error: 'LIVE_ROOM Durable Object is not bound.' },
          503
        );
      }
      const id = env.LIVE_ROOM.idFromName('global-vibe-room');
      const stub = env.LIVE_ROOM.get(id);
      return stub.fetch(request);
    }

    // Custom Short Link Redirects (/go/:slug)
    if (url.pathname.startsWith('/go/')) {
      if (request.method === 'GET') {
        return handleGoRedirect(request, env, url);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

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
      if (request.method === 'DELETE') {
        return handleDeleteCheckins(request, env, url);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/checkin') {
      if (request.method === 'POST') {
        return handlePostCheckin(request, env);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/status') {
      if (request.method === 'GET') {
        return handleGetStatus(env);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/links') {
      if (request.method === 'GET') {
        return handleGetLinks(env);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    // Protected Admin Endpoints
    if (url.pathname === '/api/admin/verify') {
      if (request.method === 'POST') {
        return handleVerifyAdmin(request, env);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/admin/status') {
      if (request.method === 'POST') {
        return handlePostStatus(request, env);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/admin/test-discord') {
      if (request.method === 'POST') {
        return handleTestDiscord(request, env);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/admin/links') {
      if (request.method === 'POST') {
        return handleCreateLink(request, env);
      }
      if (request.method === 'DELETE') {
        return handleDeleteLink(request, env, url);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ ok: false, error: 'API endpoint not found.' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
