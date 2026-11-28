interface DurableObjectStorage {
  get: <T = unknown>(key: string) => Promise<T | undefined>;
  put: (key: string, value: unknown) => Promise<void>;
}

interface DurableObjectCtx {
  storage: DurableObjectStorage;
  acceptWebSocket: (ws: WebSocket, tags?: string[]) => void;
  getWebSockets: (tag?: string) => WebSocket[];
}

declare const WebSocketPair: {
  new (): { 0: WebSocket; 1: WebSocket };
};

interface KVNamespaceLike {
  get: (key: string) => Promise<string | null>;
  put: (key: string, value: string, options?: { expirationTtl?: number }) => Promise<void>;
  delete?: (key: string) => Promise<void>;
}

interface Env {
  ASSETS: {
    fetch: (req: Request) => Promise<Response>;
  };
  VIBE_KV?: KVNamespaceLike;
  DISCORD_WEBHOOK_URL?: string;
  ADMIN_PIN?: string;
  LIVE_ROOM?: {
    idFromName: (name: string) => unknown;
    get: (id: unknown) => { fetch: (req: Request) => Promise<Response> };
  };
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

interface ReactionScoreEntry {
  id: string;
  name: string;
  ms: number;
  device: string;
  city: string;
  timestamp: string;
}

const VISITS_KV_KEY = 'visits_data';
const STATUS_KV_KEY = 'site_status';
const SCORES_KV_KEY = 'reaction_scores';
const DEFAULT_STATUS_TEXT = 'Available / Building';
const CANVAS_CELLS = 144; // 12x12 pixel grid
const CANVAS_STORAGE_KEY = 'canvas';
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const ALLOWED_BURST_EMOJIS = new Set(['🔥', '⚡', '🚀', '👀', '🎉']);

function createEmptyCanvas(): string[] {
  return Array.from({ length: CANVAS_CELLS }, () => '');
}

function normalizeCanvas(raw: unknown): string[] {
  if (!Array.isArray(raw) || raw.length !== CANVAS_CELLS) {
    return createEmptyCanvas();
  }
  return raw.map((cell) =>
    typeof cell === 'string' && HEX_COLOR_RE.test(cell) ? cell : ''
  );
}

export class LiveRoom {
  private ctx: DurableObjectCtx;
  private env: Env;

  constructor(ctx: DurableObjectCtx, env: Env) {
    this.ctx = ctx;
    this.env = env;
  }

  private async getCanvas(): Promise<string[]> {
    const stored = await this.ctx.storage.get<unknown>(CANVAS_STORAGE_KEY);
    return normalizeCanvas(stored);
  }

  private broadcast(payload: unknown, exclude?: WebSocket): void {
    const message = JSON.stringify(payload);
    const sockets = this.ctx.getWebSockets();
    for (const socket of sockets) {
      if (exclude && socket === exclude) continue;
      try {
        socket.send(message);
      } catch {
        // Ignore disconnected sockets during broadcast
      }
    }
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // Internal reset endpoint triggered by POST /api/admin/clear-canvas
    if (url.pathname === '/reset-canvas' && request.method === 'POST') {
      const emptyCanvas = createEmptyCanvas();
      await this.ctx.storage.put(CANVAS_STORAGE_KEY, emptyCanvas);
      this.broadcast({ type: 'canvas_reset', canvas: emptyCanvas });
      return jsonResponse({ ok: true, canvas: emptyCanvas });
    }

    const upgradeHeader = request.headers.get('Upgrade');
    if (!upgradeHeader || upgradeHeader.toLowerCase() !== 'websocket') {
      return new Response('Expected Upgrade: websocket', { status: 426 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    this.ctx.acceptWebSocket(server);

    const canvas = await this.getCanvas();
    const activeCount = this.ctx.getWebSockets().length;

    try {
      server.send(
        JSON.stringify({
          type: 'init',
          count: activeCount,
          canvas,
        })
      );
    } catch {
      // Ignore send error on immediate disconnect
    }

    this.broadcast({ type: 'presence', count: activeCount }, server);

    return new Response(null, { status: 101, webSocket: client } as any);
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== 'string') return;
    try {
      const data = JSON.parse(message) as {
        type?: string;
        index?: number;
        color?: string;
        emoji?: string;
        device?: string;
      };

      if (data?.type === 'paint') {
        const index = data.index;
        const color = typeof data.color === 'string' ? data.color.trim() : '';

        if (
          typeof index !== 'number' ||
          !Number.isInteger(index) ||
          index < 0 ||
          index >= CANVAS_CELLS
        ) {
          return;
        }
        if (color !== '' && !HEX_COLOR_RE.test(color)) {
          return;
        }

        const canvas = await this.getCanvas();
        if (canvas[index] === color) return;

        canvas[index] = color;
        await this.ctx.storage.put(CANVAS_STORAGE_KEY, canvas);
        this.broadcast({ type: 'pixel', index, color });
      } else if (data?.type === 'burst') {
        const emoji = typeof data.emoji === 'string' ? data.emoji.trim() : '';
        if (!ALLOWED_BURST_EMOJIS.has(emoji)) return;

        const device =
          typeof data.device === 'string' && data.device.trim()
            ? data.device.trim().slice(0, 32)
            : 'Web Device';

        this.broadcast({
          type: 'burst',
          id: crypto.randomUUID(),
          emoji,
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

function jsonResponse(
  payload: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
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

function getClientIp(request: Request): string {
  const cfIp = request.headers.get('CF-Connecting-IP');
  if (cfIp && cfIp.trim()) return cfIp.trim();
  const forwarded = request.headers.get('X-Forwarded-For');
  if (forwarded && forwarded.trim()) return forwarded.split(',')[0].trim();
  return 'unknown';
}

function maskIp(ip: string): string {
  if (!ip || ip === 'unknown') return 'unknown';
  if (ip.includes('.')) {
    const parts = ip.split('.');
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.*.*`;
    }
  }
  if (ip.includes(':')) {
    const parts = ip.split(':').filter(Boolean);
    return `${parts.slice(0, 2).join(':')}:****`;
  }
  return `${ip.slice(0, 4)}****`;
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

function parseScoresData(raw: string | null): ReactionScoreEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ReactionScoreEntry =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.ms === 'number' &&
          Number.isFinite(item.ms) &&
          item.ms >= 80 &&
          item.ms <= 2000
      )
      .sort((a, b) => a.ms - b.ms)
      .slice(0, 5);
  } catch {
    return [];
  }
}

function isAdminAuthorized(request: Request, env: Env): boolean {
  if (!env.ADMIN_PIN || !env.ADMIN_PIN.trim()) return false;
  const headerPin = request.headers.get('x-admin-pin');
  return typeof headerPin === 'string' && headerPin === env.ADMIN_PIN;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function mapWeatherCode(code: number): string {
  if (code === 0) return 'Clear';
  if (code === 1) return 'Mostly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Showers';
  if (code >= 85 && code <= 86) return 'Snow Showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Fair';
}

async function handleGetScores(env: Env): Promise<Response> {
  if (!env.VIBE_KV) {
    return jsonResponse({
      ok: true,
      kvConnected: false,
      scores: [],
    });
  }

  const raw = await env.VIBE_KV.get(SCORES_KV_KEY);
  const scores = parseScoresData(raw);

  return jsonResponse({
    ok: true,
    kvConnected: true,
    scores,
  });
}

async function handlePostScore(request: Request, env: Env): Promise<Response> {
  let rawName = '';
  let rawMs: unknown;

  try {
    const body = (await request.json()) as Record<string, unknown> | null;
    if (body && typeof body.name === 'string') {
      rawName = body.name;
    }
    rawMs = body?.ms;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const parsedMs = typeof rawMs === 'number' ? Math.round(rawMs) : NaN;
  if (!Number.isFinite(parsedMs) || parsedMs < 80 || parsedMs > 2000) {
    return jsonResponse(
      {
        ok: false,
        error: 'Score must be between 80ms and 2000ms.',
      },
      400
    );
  }

  const cleanName =
    rawName
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .trim()
      .slice(0, 20) || 'Anonymous';

  const cf = (request as any).cf as Record<string, unknown> | undefined;
  const device = detectDevice(request.headers.get('user-agent'));
  const city =
    typeof cf?.city === 'string' && cf.city ? cf.city : 'Cloudflare Edge';

  const entry: ReactionScoreEntry = {
    id: crypto.randomUUID(),
    name: cleanName,
    ms: parsedMs,
    device,
    city,
    timestamp: new Date().toISOString(),
  };

  let kvConnected = false;
  let updatedScores: ReactionScoreEntry[] = [entry];
  let isNewRecord = true;

  if (env.VIBE_KV) {
    kvConnected = true;
    const raw = await env.VIBE_KV.get(SCORES_KV_KEY);
    const currentScores = parseScoresData(raw);
    const previousBest = currentScores.length > 0 ? currentScores[0].ms : Infinity;
    isNewRecord = entry.ms < previousBest;

    updatedScores = [...currentScores, entry]
      .sort((a, b) => a.ms - b.ms)
      .slice(0, 5);

    await env.VIBE_KV.put(SCORES_KV_KEY, JSON.stringify(updatedScores));
  }

  let discordNotified = false;
  if (isNewRecord) {
    console.log('NEW_REACTION_RECORD', {
      name: entry.name,
      ms: entry.ms,
      device,
      city,
    });

    if (env.DISCORD_WEBHOOK_URL) {
      try {
        const res = await fetch(env.DISCORD_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            embeds: [
              {
                title: '🏆 New Reaction Record!',
                color: 0xf59e0b,
                fields: [
                  { name: 'Player', value: entry.name, inline: true },
                  { name: 'Reaction Time', value: `${entry.ms} ms`, inline: true },
                  { name: 'Device', value: device, inline: true },
                  { name: 'City', value: city, inline: true },
                ],
                timestamp: entry.timestamp,
              },
            ],
          }),
        });
        discordNotified = res.ok;
      } catch {
        discordNotified = false;
      }
    }
  }

  return jsonResponse({
    ok: true,
    kvConnected,
    scores: updatedScores,
    entry,
    isNewRecord,
    discordNotified,
  });
}

async function handleDeleteScores(request: Request, env: Env): Promise<Response> {
  if (!isAdminAuthorized(request, env)) {
    return jsonResponse({ ok: false, error: 'Unauthorized admin request.' }, 401);
  }

  if (env.VIBE_KV) {
    await env.VIBE_KV.put(SCORES_KV_KEY, JSON.stringify([]));
  }

  return jsonResponse({
    ok: true,
    kvConnected: Boolean(env.VIBE_KV),
    scores: [],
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
  const clientIp = getClientIp(request);

  // Rate limit: max 5 check-ins per minute per IP
  if (env.VIBE_KV) {
    const rlKey = `rl:checkin:${clientIp}`;
    const rawCount = await env.VIBE_KV.get(rlKey);
    const currentCount = rawCount ? Number.parseInt(rawCount, 10) || 0 : 0;
    if (currentCount >= 5) {
      return jsonResponse(
        {
          ok: false,
          error: 'Rate limit exceeded: max 5 check-ins per minute. Try again shortly.',
        },
        429
      );
    }
    await env.VIBE_KV.put(rlKey, String(currentCount + 1), {
      expirationTtl: 60,
    });
  }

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
      totalCount: Math.max(
        0,
        current.totalCount - (filtered.length < current.recent.length ? 1 : 0)
      ),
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

  const clientIp = getClientIp(request);
  const rlKey = `rl:admin:${clientIp}`;

  // Check if IP is currently locked out (3 failed attempts within 5 minutes)
  if (env.VIBE_KV) {
    const rawAttempts = await env.VIBE_KV.get(rlKey);
    const attempts = rawAttempts ? Number.parseInt(rawAttempts, 10) || 0 : 0;
    if (attempts >= 3) {
      return jsonResponse(
        {
          ok: false,
          error: 'Too many failed PIN attempts. Locked for 5 minutes.',
        },
        429
      );
    }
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
    let nextAttempts = 1;
    if (env.VIBE_KV) {
      const rawAttempts = await env.VIBE_KV.get(rlKey);
      const current = rawAttempts ? Number.parseInt(rawAttempts, 10) || 0 : 0;
      nextAttempts = current + 1;
      await env.VIBE_KV.put(rlKey, String(nextAttempts), {
        expirationTtl: 300,
      });
    }

    if (nextAttempts >= 3) {
      if (env.DISCORD_WEBHOOK_URL) {
        try {
          const cf = (request as any).cf as Record<string, unknown> | undefined;
          const city =
            typeof cf?.city === 'string' && cf.city ? cf.city : 'Cloudflare Edge';
          const country =
            typeof cf?.country === 'string' && cf.country ? cf.country : 'Global';
          const device = detectDevice(request.headers.get('user-agent'));
          await fetch(env.DISCORD_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              embeds: [
                {
                  title: '⚠️ Failed Admin Login Attempt',
                  description:
                    '3 incorrect admin PIN attempts detected; IP locked for 5 minutes.',
                  color: 0xef4444,
                  fields: [
                    { name: 'City', value: `${city}, ${country}`, inline: true },
                    { name: 'Device', value: device, inline: true },
                    { name: 'Masked IP', value: maskIp(clientIp), inline: true },
                  ],
                  timestamp: new Date().toISOString(),
                },
              ],
            }),
          });
        } catch {
          // Never fail response on Discord error
        }
      }

      return jsonResponse(
        {
          ok: false,
          error: 'Too many failed PIN attempts. Locked for 5 minutes.',
        },
        429
      );
    }

    return jsonResponse({ ok: false, error: 'Incorrect admin PIN.' }, 401);
  }

  // Successful login resets attempt counter
  if (env.VIBE_KV) {
    if (typeof env.VIBE_KV.delete === 'function') {
      await env.VIBE_KV.delete(rlKey);
    } else {
      await env.VIBE_KV.put(rlKey, '0', { expirationTtl: 1 });
    }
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

async function handleClearCanvas(request: Request, env: Env): Promise<Response> {
  if (!isAdminAuthorized(request, env)) {
    return jsonResponse({ ok: false, error: 'Unauthorized admin request.' }, 401);
  }
  if (!env.LIVE_ROOM) {
    return jsonResponse(
      { ok: false, error: 'LIVE_ROOM Durable Object is not bound.' },
      503
    );
  }

  const id = env.LIVE_ROOM.idFromName('global-vibe-room');
  const stub = env.LIVE_ROOM.get(id);
  const res = await stub.fetch(
    new Request('https://live-room/reset-canvas', { method: 'POST' })
  );
  if (!res.ok) {
    return jsonResponse({ ok: false, error: 'Failed to clear canvas.' }, 500);
  }
  return jsonResponse({ ok: true });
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

async function handleBadgeSvg(env: Env): Promise<Response> {
  let statusText = DEFAULT_STATUS_TEXT;
  let totalCount = 0;

  if (env.VIBE_KV) {
    const [rawStatus, rawVisits] = await Promise.all([
      env.VIBE_KV.get(STATUS_KV_KEY),
      env.VIBE_KV.get(VISITS_KV_KEY),
    ]);
    statusText = parseStatusData(rawStatus).text;
    totalCount = parseVisitsData(rawVisits).totalCount;
  }

  const safeStatus = escapeXml(statusText.slice(0, 32));
  const checkinsLabel = `${totalCount} ${totalCount === 1 ? 'check-in' : 'check-ins'}`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="84" viewBox="0 0 380 84" role="img" aria-label="Sipiliano Vahai — ${safeStatus}">
  <rect x="0.5" y="0.5" width="379" height="83" rx="12" fill="#09090B" stroke="#27272A" />
  <rect x="14" y="16" width="32" height="32" rx="8" fill="#111113" stroke="#27272A" />
  <text x="30" y="36" text-anchor="middle" fill="#FAFAFA" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-weight="700">SV</text>
  <text x="58" y="29" fill="#FAFAFA" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="600">Sipiliano Vahai</text>
  <circle cx="63" cy="46" r="3.5" fill="#10B981" />
  <text x="73" y="49.5" fill="#A1A1AA" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11">${safeStatus}</text>
  <rect x="268" y="24" width="96" height="36" rx="8" fill="#111113" stroke="#27272A" />
  <text x="316" y="39" text-anchor="middle" fill="#71717A" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="9">CLOUDFLARE KV</text>
  <text x="316" y="53" text-anchor="middle" fill="#FAFAFA" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="600">${escapeXml(checkinsLabel)}</text>
</svg>`;

  return new Response(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=30',
    },
  });
}

async function handleWeather(request: Request): Promise<Response> {
  const cf = (request as any).cf as Record<string, unknown> | undefined;
  const rawLat = Number(cf?.latitude);
  const rawLon = Number(cf?.longitude);
  const hasCoords = Number.isFinite(rawLat) && Number.isFinite(rawLon);

  const lat = hasCoords ? Number(rawLat.toFixed(2)) : -37.2;
  const lon = hasCoords ? Number(rawLon.toFixed(2)) : 174.9;
  const city =
    typeof cf?.city === 'string' && cf.city.trim() ? cf.city.trim() : 'Auckland';

  const cache = (caches as any)?.default as
    | {
        match: (req: Request) => Promise<Response | undefined>;
        put: (req: Request, res: Response) => Promise<void>;
      }
    | undefined;

  const cacheKey = new Request(
    `https://edge-cache.internal/api/weather?lat=${lat}&lon=${lon}&city=${encodeURIComponent(city)}`,
    { method: 'GET' }
  );

  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      return cached;
    }
  }

  try {
    const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m`;
    const res = await fetch(meteoUrl, {
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      current?: {
        temperature_2m?: number;
        weather_code?: number;
        wind_speed_10m?: number;
      };
    };

    const tempC =
      typeof data.current?.temperature_2m === 'number'
        ? Math.round(data.current.temperature_2m)
        : 19;
    const weatherCode =
      typeof data.current?.weather_code === 'number' ? data.current.weather_code : 1;
    const windKmh =
      typeof data.current?.wind_speed_10m === 'number'
        ? Math.round(data.current.wind_speed_10m)
        : 12;

    const payload = {
      ok: true,
      city,
      tempC,
      condition: mapWeatherCode(weatherCode),
      weatherCode,
      windKmh,
      cachedAt: new Date().toISOString(),
    };

    const response = jsonResponse(payload, 200, {
      'Cache-Control': 'public, max-age=900',
    });

    if (cache) {
      await cache.put(cacheKey, response.clone());
    }

    return response;
  } catch {
    return jsonResponse(
      {
        ok: true,
        city,
        tempC: 19,
        condition: 'Mostly Clear',
        weatherCode: 1,
        windKmh: 12,
        cachedAt: new Date().toISOString(),
        fallback: true,
      },
      200,
      { 'Cache-Control': 'public, max-age=120' }
    );
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Real-Time Durable Object WebSocket endpoint (Shared 12x12 Canvas + Presence + Screen Bursts)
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

    // Dynamic Live Status SVG Badge
    if (url.pathname === '/badge.svg') {
      if (request.method === 'GET') {
        return handleBadgeSvg(env);
      }
      return new Response('Method not allowed', { status: 405 });
    }

    // Edge-Cached Live Weather
    if (url.pathname === '/api/weather') {
      if (request.method === 'GET') {
        return handleWeather(request);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    // Reaction Speed Leaderboard
    if (url.pathname === '/api/scores') {
      if (request.method === 'GET') {
        return handleGetScores(env);
      }
      if (request.method === 'POST') {
        return handlePostScore(request, env);
      }
      if (request.method === 'DELETE') {
        return handleDeleteScores(request, env);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    // Cross-Device Check-Ins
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

    if (url.pathname === '/api/admin/clear-canvas') {
      if (request.method === 'POST') {
        return handleClearCanvas(request, env);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/admin/test-discord') {
      if (request.method === 'POST') {
        return handleTestDiscord(request, env);
      }
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ ok: false, error: 'API endpoint not found.' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
