import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Search,
  Settings,
  Sun,
} from 'lucide-react';
import { WeatherResponse } from '../lib/api';
import { PROFILE } from '../types/hub';

interface NavbarProps {
  weather: WeatherResponse | null;
  liveCount: number;
  liveConnected: boolean;
  siteStatus: string;
  isAdminUnlocked: boolean;
  onOpenCommandPalette: () => void;
  onOpenSettings: () => void;
}

function WeatherIcon({ code }: { code: number }) {
  if (code === 0 || code === 1) {
    return <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />;
  }
  if (code === 45 || code === 48) {
    return <CloudFog className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />;
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return <CloudRain className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />;
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return <CloudSnow className="h-3.5 w-3.5 text-sky-200" aria-hidden="true" />;
  }
  if (code >= 95) {
    return <CloudLightning className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />;
  }
  return <Cloud className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />;
}

export function Navbar({
  weather,
  liveCount,
  liveConnected,
  siteStatus,
  isAdminUnlocked,
  onOpenCommandPalette,
  onOpenSettings,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#09090B]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2.5 px-4 sm:px-6">
        {/* Left: SV Monogram + Sipiliano Vahai + Live Status */}
        <div className="flex min-w-0 items-center gap-2.5">
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-ring)]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.12] bg-[#111113] font-mono text-[11px] font-semibold text-[#FAFAFA]">
              {PROFILE.monogram}
            </span>
            <span className="text-sm font-semibold tracking-tight text-[#FAFAFA]">
              {PROFILE.name}
            </span>
          </a>

          <span
            title={siteStatus}
            className="hidden md:inline-flex max-w-[190px] truncate items-center rounded-md border border-white/[0.08] bg-[#111113] px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA]"
          >
            {siteStatus}
          </span>
        </div>

        {/* Right: Live Weather + X Live Pill + ⌘K + Settings */}
        <div className="flex items-center gap-2 shrink-0">
          {weather && (
            <div
              title={`${weather.condition} · Wind ${weather.windKmh} km/h (${weather.mode === 'live' ? 'Edge Cached' : 'Preview'})`}
              className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111113] px-2.5 font-mono text-[11px] tabular-nums text-[#A1A1AA] whitespace-nowrap shrink-0"
            >
              <WeatherIcon code={weather.weatherCode} />
              <span className="text-[#FAFAFA]">{weather.tempC}°C</span>
              <span className="text-zinc-600">·</span>
              <span className="max-w-[96px] truncate">{weather.city}</span>
            </div>
          )}

          <a
            href="#pixel-canvas"
            title={
              liveConnected
                ? `${liveCount} active WebSocket session(s)`
                : 'Live presence ready'
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 font-mono text-[10px] sm:text-[11px] font-medium tabular-nums text-emerald-300 transition-colors hover:border-emerald-500/40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
          >
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            <span>{liveCount} Live</span>
          </a>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="inline-flex h-8 items-center gap-2 rounded-lg border border-white/[0.08] bg-[#111113] px-2.5 text-xs text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#FAFAFA] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden lg:inline">Commands</span>
            <kbd className="rounded border border-white/[0.1] bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Workspace Settings"
            title="Settings & Admin"
            className={`relative inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)] ${
              isAdminUnlocked
                ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[#FAFAFA]'
                : 'border-white/[0.08] bg-[#111113] text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#FAFAFA]'
            }`}
          >
            <Settings className="h-3.5 w-3.5" aria-hidden="true" />
            {isAdminUnlocked && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#09090B]"
              />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
