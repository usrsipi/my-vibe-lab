import { Lock, Search, Unlock } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { EdgeTelemetryResponse } from '../lib/api';

interface NavbarProps {
  edgeStatus: EdgeTelemetryResponse | null;
  liveCount: number;
  liveConnected: boolean;
  siteStatus: string;
  isAdminUnlocked: boolean;
  onOpenCommandPalette: () => void;
  onClickAdmin: () => void;
}

export function Navbar({
  edgeStatus,
  liveCount,
  liveConnected,
  siteStatus,
  isAdminUnlocked,
  onOpenCommandPalette,
  onClickAdmin,
}: NavbarProps) {
  const edgeLabel = edgeStatus
    ? `${edgeStatus.colo} · ${edgeStatus.latencyMs}ms`
    : 'EDGE';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#09090B]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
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
            className="hidden md:inline-flex max-w-[170px] truncate items-center rounded-md border border-white/[0.08] bg-[#111113] px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA]"
          >
            {siteStatus}
          </span>
        </div>

        {/* Right: X LIVE NOW Pill + Edge + ⌘K Trigger + Admin Lock */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Real-Time Durable Object Live Presence Pill */}
          <a
            href="#edge-telemetry"
            title={
              liveConnected
                ? `${liveCount} active WebSocket connection(s)`
                : `Preview mode (${edgeLabel})`
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 font-mono text-[10px] sm:text-[11px] font-medium tabular-nums text-emerald-300 transition-colors hover:border-emerald-500/40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
          >
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            <span>{liveCount} LIVE NOW</span>
          </a>

          <a
            href="#edge-telemetry"
            className="hidden sm:inline-flex h-8 items-center rounded-lg border border-white/[0.08] bg-[#111113] px-2.5 font-mono text-[11px] tabular-nums text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#FAFAFA] whitespace-nowrap shrink-0"
          >
            {edgeLabel}
          </a>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="inline-flex h-8 items-center gap-2 rounded-lg border border-white/[0.08] bg-[#111113] px-2.5 text-xs text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#FAFAFA] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden lg:inline">Search</span>
            <kbd className="rounded border border-white/[0.1] bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onClickAdmin}
            aria-label={isAdminUnlocked ? 'Admin Mode Unlocked' : 'Unlock Admin Mode'}
            title={isAdminUnlocked ? 'Admin Mode Active' : 'Admin Mode'}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)] ${
              isAdminUnlocked
                ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[#FAFAFA]'
                : 'border-white/[0.08] bg-[#111113] text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#FAFAFA]'
            }`}
          >
            {isAdminUnlocked ? (
              <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
