import {
  IdeaCategory,
  PREVIEW_FALLBACK_IDEAS,
} from '../data/portfolioData';

export interface EdgeTelemetryResponse {
  ok: boolean;
  colo: string;
  city: string;
  country: string;
  timezone: string;
  protocol: string;
  serverTime: string;
  runtime: string;
  latencyMs: number;
  mode: 'live' | 'preview';
}

export interface IdeaApiResponse {
  ok: boolean;
  id: string;
  category: IdeaCategory;
  title: string;
  summary: string;
  stack: string[];
  difficulty: string;
  generatedAt: string;
  mode: 'live' | 'preview';
}

export interface CheckinEntry {
  id: string;
  device: string;
  city: string;
  country: string;
  colo: string;
  note: string;
  timestamp: string;
}

export interface CheckinsResponse {
  ok: boolean;
  kvConnected: boolean;
  totalCount: number;
  recent: CheckinEntry[];
  mode: 'live' | 'preview';
  discordNotified?: boolean;
}

const PREVIEW_CHECKINS_KEY = 'sv-preview-checkins';

function detectClientDevice(): string {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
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

function readPreviewCheckins(): { totalCount: number; recent: CheckinEntry[] } {
  try {
    const raw = localStorage.getItem(PREVIEW_CHECKINS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { totalCount?: number; recent?: CheckinEntry[] };
      return {
        totalCount: typeof parsed.totalCount === 'number' ? parsed.totalCount : 0,
        recent: Array.isArray(parsed.recent) ? parsed.recent : [],
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { totalCount: 0, recent: [] };
}

export async function fetchEdgeTelemetry(): Promise<EdgeTelemetryResponse> {
  const start = performance.now();

  try {
    const response = await fetch('/api/edge', {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });

    const contentType = response.headers.get('content-type') ?? '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      if (data && data.ok) {
        const latencyMs = Math.max(1, Math.round(performance.now() - start));
        return {
          ok: true,
          colo: String(data.colo ?? 'EDGE'),
          city: String(data.city ?? 'Cloudflare Edge'),
          country: String(data.country ?? 'Global'),
          timezone: String(data.timezone ?? 'UTC'),
          protocol: String(data.protocol ?? 'HTTP/2'),
          serverTime: String(data.serverTime ?? new Date().toISOString()),
          runtime: String(data.runtime ?? 'Cloudflare Workers'),
          latencyMs,
          mode: 'live',
        };
      }
    }
  } catch {
    // Fall back gracefully in local Vite preview
  }

  const latencyMs = Math.max(1, Math.round(performance.now() - start));
  const localTz =
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'Pacific/Auckland';

  return {
    ok: true,
    colo: 'AKL',
    city: 'Auckland',
    country: 'NZ',
    timezone: localTz,
    protocol: 'HTTP/2',
    serverTime: new Date().toISOString(),
    runtime: 'Preview Fallback Mode',
    latencyMs,
    mode: 'preview',
  };
}

export async function generateBackendIdea(
  category: IdeaCategory,
  excludeId?: string
): Promise<IdeaApiResponse> {
  try {
    const response = await fetch('/api/idea', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ category, excludeId }),
    });

    const contentType = response.headers.get('content-type') ?? '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      if (data && data.ok) {
        return {
          ok: true,
          id: String(data.id),
          category: (data.category as IdeaCategory) ?? category,
          title: String(data.title),
          summary: String(data.summary),
          stack: Array.isArray(data.stack) ? data.stack.map(String) : [],
          difficulty: String(data.difficulty ?? 'Medium · 3d'),
          generatedAt: String(data.generatedAt ?? new Date().toISOString()),
          mode: 'live',
        };
      }
    }
  } catch {
    // Fall back gracefully in local Vite preview
  }

  const pool = PREVIEW_FALLBACK_IDEAS[category];
  const filtered = excludeId ? pool.filter((i) => i.id !== excludeId) : pool;
  const candidates = filtered.length > 0 ? filtered : pool;
  const picked = candidates[Math.floor(Math.random() * candidates.length)];

  return {
    ok: true,
    id: picked.id,
    category,
    title: picked.title,
    summary: picked.summary,
    stack: picked.stack,
    difficulty: picked.difficulty,
    generatedAt: new Date().toISOString(),
    mode: 'preview',
  };
}

export async function fetchCheckins(): Promise<CheckinsResponse> {
  try {
    const response = await fetch('/api/checkins', {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });

    const contentType = response.headers.get('content-type') ?? '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      if (data && data.ok) {
        return {
          ok: true,
          kvConnected: Boolean(data.kvConnected),
          totalCount: Number(data.totalCount ?? 0),
          recent: Array.isArray(data.recent) ? data.recent : [],
          mode: 'live',
        };
      }
    }
  } catch {
    // Fall back gracefully in local Vite preview
  }

  const local = readPreviewCheckins();
  return {
    ok: true,
    kvConnected: false,
    totalCount: local.totalCount,
    recent: local.recent,
    mode: 'preview',
  };
}

export async function postCheckin(note?: string): Promise<CheckinsResponse> {
  const cleanNote = (note ?? '').trim().slice(0, 120);

  try {
    const response = await fetch('/api/checkin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ note: cleanNote }),
    });

    const contentType = response.headers.get('content-type') ?? '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      if (data && data.ok) {
        return {
          ok: true,
          kvConnected: Boolean(data.kvConnected),
          totalCount: Number(data.totalCount ?? 0),
          recent: Array.isArray(data.recent) ? data.recent : [],
          mode: 'live',
          discordNotified: Boolean(data.discordNotified),
        };
      }
    }
  } catch {
    // Fall back gracefully in local Vite preview
  }

  const current = readPreviewCheckins();
  const entry: CheckinEntry = {
    id: `preview-${Date.now()}`,
    device: detectClientDevice(),
    city: 'Local Preview',
    country: 'Vite',
    colo: 'DEV',
    note: cleanNote,
    timestamp: new Date().toISOString(),
  };

  const updated = {
    totalCount: current.totalCount + 1,
    recent: [entry, ...current.recent].slice(0, 12),
  };

  try {
    localStorage.setItem(PREVIEW_CHECKINS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }

  return {
    ok: true,
    kvConnected: false,
    totalCount: updated.totalCount,
    recent: updated.recent,
    mode: 'preview',
    discordNotified: false,
  };
}
