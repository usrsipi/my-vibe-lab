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
