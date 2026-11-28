import { CANVAS_CELLS } from '../types/hub';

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
  error?: string;
}

export interface SiteStatusResponse {
  ok: boolean;
  status: string;
  updatedAt: string | null;
  mode: 'live' | 'preview';
}

export interface WeatherResponse {
  ok: boolean;
  city: string;
  tempC: number;
  condition: string;
  weatherCode: number;
  windKmh: number;
  mode: 'live' | 'preview';
}

export interface ReactionScoreEntry {
  id: string;
  name: string;
  ms: number;
  device: string;
  city: string;
  timestamp: string;
}

export interface ReactionScoresResponse {
  ok: boolean;
  kvConnected: boolean;
  scores: ReactionScoreEntry[];
  mode: 'live' | 'preview';
  isNewRecord?: boolean;
  discordNotified?: boolean;
  error?: string;
}

const PREVIEW_CHECKINS_KEY = 'sv-preview-checkins';
const PREVIEW_STATUS_KEY = 'sv-preview-status';
const PREVIEW_CANVAS_KEY = 'sv-preview-canvas';
const PREVIEW_SCORES_KEY = 'sv-preview-scores';

export function createEmptyCanvas(): string[] {
  return Array.from({ length: CANVAS_CELLS }, () => '');
}

export function readPreviewCanvas(): string[] {
  try {
    const raw = localStorage.getItem(PREVIEW_CANVAS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === CANVAS_CELLS) {
        return parsed.map((c) => (typeof c === 'string' ? c : ''));
      }
    }
  } catch {
    // Ignore storage errors
  }
  return createEmptyCanvas();
}

export function savePreviewCanvas(canvas: string[]): void {
  try {
    localStorage.setItem(PREVIEW_CANVAS_KEY, JSON.stringify(canvas));
  } catch {
    // Ignore storage errors
  }
}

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

function readPreviewScores(): ReactionScoreEntry[] {
  try {
    const raw = localStorage.getItem(PREVIEW_SCORES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .filter(
            (s): s is ReactionScoreEntry =>
              Boolean(s) && typeof s.ms === 'number' && s.ms >= 80 && s.ms <= 2000
          )
          .sort((a, b) => a.ms - b.ms)
          .slice(0, 5);
      }
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

export async function fetchWeather(): Promise<WeatherResponse> {
  try {
    const response = await fetch('/api/weather', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const contentType = response.headers.get('content-type') ?? '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      if (data && data.ok) {
        return {
          ok: true,
          city: String(data.city ?? 'Auckland'),
          tempC: Number(data.tempC ?? 19),
          condition: String(data.condition ?? 'Mostly Clear'),
          weatherCode: Number(data.weatherCode ?? 1),
          windKmh: Number(data.windKmh ?? 12),
          mode: 'live',
        };
      }
    }
  } catch {
    // Preview fallback
  }

  return {
    ok: true,
    city: 'Auckland',
    tempC: 19,
    condition: 'Mostly Clear',
    weatherCode: 1,
    windKmh: 12,
    mode: 'preview',
  };
}

export async function fetchReactionScores(): Promise<ReactionScoresResponse> {
  try {
    const response = await fetch('/api/scores', {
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
          scores: Array.isArray(data.scores) ? data.scores : [],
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
    scores: readPreviewScores(),
    mode: 'preview',
  };
}

export async function postReactionScore(
  name: string,
  ms: number
): Promise<ReactionScoresResponse> {
  const cleanName = name.trim().slice(0, 20) || 'Anonymous';
  const cleanMs = Math.round(ms);

  try {
    const response = await fetch('/api/scores', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ name: cleanName, ms: cleanMs }),
    });

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (!response.ok) {
        return {
          ok: false,
          kvConnected: false,
          scores: readPreviewScores(),
          mode: 'live',
          error: String(data?.error ?? 'Unable to save score.'),
        };
      }
      if (data && data.ok) {
        return {
          ok: true,
          kvConnected: Boolean(data.kvConnected),
          scores: Array.isArray(data.scores) ? data.scores : [],
          mode: 'live',
          isNewRecord: Boolean(data.isNewRecord),
          discordNotified: Boolean(data.discordNotified),
        };
      }
    }
  } catch {
    // Preview fallback
  }

  if (!Number.isFinite(cleanMs) || cleanMs < 80 || cleanMs > 2000) {
    return {
      ok: false,
      kvConnected: false,
      scores: readPreviewScores(),
      mode: 'preview',
      error: 'Score must be between 80ms and 2000ms.',
    };
  }

  const current = readPreviewScores();
  const previousBest = current.length > 0 ? current[0].ms : Infinity;
  const entry: ReactionScoreEntry = {
    id: `preview-score-${Date.now()}`,
    name: cleanName,
    ms: cleanMs,
    device: detectClientDevice(),
    city: 'Local Preview',
    timestamp: new Date().toISOString(),
  };

  const updated = [...current, entry]
    .sort((a, b) => a.ms - b.ms)
    .slice(0, 5);

  try {
    localStorage.setItem(PREVIEW_SCORES_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }

  return {
    ok: true,
    kvConnected: false,
    scores: updated,
    mode: 'preview',
    isNewRecord: cleanMs < previousBest,
    discordNotified: false,
  };
}

export async function deleteReactionScores(
  pin: string
): Promise<ReactionScoresResponse> {
  try {
    const response = await fetch('/api/scores', {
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
          scores: [],
          mode: 'live',
          error: String(data?.error ?? 'Unauthorized'),
        };
      }
      return {
        ok: true,
        kvConnected: Boolean(data.kvConnected),
        scores: Array.isArray(data.scores) ? data.scores : [],
        mode: 'live',
      };
    }
  } catch {
    // Preview fallback
  }

  try {
    localStorage.setItem(PREVIEW_SCORES_KEY, JSON.stringify([]));
  } catch {
    // Ignore storage errors
  }

  return {
    ok: true,
    kvConnected: false,
    scores: [],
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
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (!response.ok) {
        const existing = readPreviewCheckins();
        return {
          ok: false,
          kvConnected: false,
          totalCount: existing.totalCount,
          recent: existing.recent,
          mode: 'live',
          error: String(data?.error ?? 'Unable to check in right now.'),
        };
      }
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
): Promise<CheckinsResponse> {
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

export async function clearPixelCanvas(
  pin: string
): Promise<{ ok: boolean; mode: 'live' | 'preview'; error?: string }> {
  try {
    const response = await fetch('/api/admin/clear-canvas', {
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
        error: String(data?.error ?? 'Failed to clear canvas.'),
      };
    }
  } catch {
    // Preview fallback
  }

  const empty = createEmptyCanvas();
  savePreviewCanvas(empty);
  return { ok: true, mode: 'preview' };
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
