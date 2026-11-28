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

export interface SiteStatusResponse {
  ok: boolean;
  status: string;
  updatedAt: string | null;
  mode: 'live' | 'preview';
}

export interface ShortLink {
  slug: string;
  url: string;
  clicks: number;
  createdAt: string;
}

export interface LinksResponse {
  ok: boolean;
  kvConnected: boolean;
  links: ShortLink[];
  mode: 'live' | 'preview';
}

const PREVIEW_CHECKINS_KEY = 'sv-preview-checkins';
const PREVIEW_STATUS_KEY = 'sv-preview-status';
const PREVIEW_LINKS_KEY = 'sv-preview-links';

const DEFAULT_PREVIEW_LINKS: ShortLink[] = [
  {
    slug: 'github',
    url: 'https://github.com',
    clicks: 12,
    createdAt: '2026-11-28T00:00:00.000Z',
  },
  {
    slug: 'yt',
    url: 'https://youtube.com',
    clicks: 7,
    createdAt: '2026-11-28T00:00:00.000Z',
  },
];

export function detectClientDevice(): string {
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

function readPreviewLinks(): ShortLink[] {
  try {
    const raw = localStorage.getItem(PREVIEW_LINKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_PREVIEW_LINKS;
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

export async function deleteCheckins(
  pin: string,
  id?: string
): Promise<CheckinsResponse & { error?: string }> {
  try {
    const url = id
      ? `/api/checkins?id=${encodeURIComponent(id)}`
      : '/api/checkins';
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        'x-admin-pin': pin,
      },
    });

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (!response.ok) {
        return {
          ok: false,
          kvConnected: false,
          totalCount: 0,
          recent: [],
          mode: 'live',
          error: String(data?.error ?? 'Unauthorized'),
        };
      }
      return {
        ok: true,
        kvConnected: Boolean(data.kvConnected),
        totalCount: Number(data.totalCount ?? 0),
        recent: Array.isArray(data.recent) ? data.recent : [],
        mode: 'live',
      };
    }
  } catch {
    // Fall back in local preview
  }

  const current = readPreviewCheckins();
  const updated = id
    ? {
        totalCount: Math.max(0, current.totalCount - 1),
        recent: current.recent.filter((item) => item.id !== id),
      }
    : { totalCount: 0, recent: [] };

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
  };
}

export async function fetchSiteStatus(): Promise<SiteStatusResponse> {
  try {
    const response = await fetch('/api/status', {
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
          status: String(data.status ?? 'Available / Building'),
          updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null,
          mode: 'live',
        };
      }
    }
  } catch {
    // Preview fallback
  }

  let saved = 'Available / Building';
  try {
    const raw = localStorage.getItem(PREVIEW_STATUS_KEY);
    if (raw) saved = raw;
  } catch {
    // Ignore storage errors
  }

  return {
    ok: true,
    status: saved,
    updatedAt: null,
    mode: 'preview',
  };
}

export async function verifyAdminPin(
  pin: string
): Promise<{ ok: boolean; mode: 'live' | 'preview'; error?: string }> {
  try {
    const response = await fetch('/api/admin/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ pin }),
    });
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (response.ok && data?.ok) {
        return { ok: true, mode: 'live' };
      }
      return {
        ok: false,
        mode: 'live',
        error: String(data?.error ?? 'Incorrect PIN.'),
      };
    }
  } catch {
    // Preview fallback
  }

  if (pin.trim().length < 4) {
    return {
      ok: false,
      mode: 'preview',
      error: 'Enter at least 4 characters in Preview Fallback Mode.',
    };
  }
  return { ok: true, mode: 'preview' };
}

export async function updateAdminStatus(
  pin: string,
  status: string
): Promise<SiteStatusResponse & { error?: string }> {
  const cleanStatus = status.trim().slice(0, 48);

  try {
    const response = await fetch('/api/admin/status', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-admin-pin': pin,
      },
      body: JSON.stringify({ status: cleanStatus }),
    });
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (!response.ok) {
        return {
          ok: false,
          status: cleanStatus,
          updatedAt: null,
          mode: 'live',
          error: String(data?.error ?? 'Unauthorized'),
        };
      }
      return {
        ok: true,
        status: String(data.status ?? cleanStatus),
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null,
        mode: 'live',
      };
    }
  } catch {
    // Preview fallback
  }

  try {
    localStorage.setItem(PREVIEW_STATUS_KEY, cleanStatus);
  } catch {
    // Ignore storage errors
  }
  return {
    ok: true,
    status: cleanStatus,
    updatedAt: new Date().toISOString(),
    mode: 'preview',
  };
}

export async function testDiscordWebhook(
  pin: string
): Promise<{ ok: boolean; mode: 'live' | 'preview'; error?: string }> {
  try {
    const response = await fetch('/api/admin/test-discord', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'x-admin-pin': pin,
      },
    });
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (response.ok && data?.ok) {
        return { ok: true, mode: 'live' };
      }
      return {
        ok: false,
        mode: 'live',
        error: String(data?.error ?? 'Failed to send Discord test alert.'),
      };
    }
  } catch {
    // Preview fallback
  }

  return { ok: true, mode: 'preview' };
}

export async function fetchShortLinks(): Promise<LinksResponse> {
  try {
    const response = await fetch('/api/links', {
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
          links: Array.isArray(data.links) ? data.links : [],
          mode: 'live',
        };
      }
    }
  } catch {
    // Preview fallback
  }

  return {
    ok: true,
    kvConnected: false,
    links: readPreviewLinks(),
    mode: 'preview',
  };
}

export async function createShortLink(
  pin: string,
  slug: string,
  url: string
): Promise<LinksResponse & { error?: string }> {
  const cleanSlug = slug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  const cleanUrl = url.trim();

  try {
    const response = await fetch('/api/admin/links', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-admin-pin': pin,
      },
      body: JSON.stringify({ slug: cleanSlug, url: cleanUrl }),
    });
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (!response.ok) {
        return {
          ok: false,
          kvConnected: false,
          links: [],
          mode: 'live',
          error: String(data?.error ?? 'Failed to save link.'),
        };
      }
      return {
        ok: true,
        kvConnected: true,
        links: Array.isArray(data.links) ? data.links : [],
        mode: 'live',
      };
    }
  } catch {
    // Preview fallback
  }

  if (!/^[a-z0-9-]{1,32}$/.test(cleanSlug)) {
    return {
      ok: false,
      kvConnected: false,
      links: readPreviewLinks(),
      mode: 'preview',
      error: 'Slug must be 1–32 lowercase letters, numbers, or hyphens.',
    };
  }

  try {
    new URL(cleanUrl);
  } catch {
    return {
      ok: false,
      kvConnected: false,
      links: readPreviewLinks(),
      mode: 'preview',
      error: 'Please enter a valid http/https URL.',
    };
  }

  const current = readPreviewLinks();
  const next: ShortLink = {
    slug: cleanSlug,
    url: cleanUrl,
    clicks: 0,
    createdAt: new Date().toISOString(),
  };
  const updated = [next, ...current.filter((l) => l.slug !== cleanSlug)];

  try {
    localStorage.setItem(PREVIEW_LINKS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }

  return {
    ok: true,
    kvConnected: false,
    links: updated,
    mode: 'preview',
  };
}

export async function deleteShortLink(
  pin: string,
  slug: string
): Promise<LinksResponse & { error?: string }> {
  try {
    const response = await fetch(
      `/api/admin/links?slug=${encodeURIComponent(slug)}`,
      {
        method: 'DELETE',
        headers: {
          Accept: 'application/json',
          'x-admin-pin': pin,
        },
      }
    );
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (!response.ok) {
        return {
          ok: false,
          kvConnected: false,
          links: [],
          mode: 'live',
          error: String(data?.error ?? 'Failed to delete link.'),
        };
      }
      return {
        ok: true,
        kvConnected: true,
        links: Array.isArray(data.links) ? data.links : [],
        mode: 'live',
      };
    }
  } catch {
    // Preview fallback
  }

  const updated = readPreviewLinks().filter((l) => l.slug !== slug);
  try {
    localStorage.setItem(PREVIEW_LINKS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }

  return {
    ok: true,
    kvConnected: false,
    links: updated,
    mode: 'preview',
  };
}
