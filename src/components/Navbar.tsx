import { Search } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { EdgeTelemetryResponse } from '../lib/api';

interface NavbarProps {
  edgeStatus: EdgeTelemetryResponse | null;
  onOpenCommandPalette: () => void;
}

export function Navbar({ edgeStatus, onOpenCommandPalette }: NavbarProps) {
  const edgeLabel = edgeStatus
    ? `${edgeStatus.mode === 'live' ? 'EDGE' : 'PREVIEW'} · ${edgeStatus.colo} · ${edgeStatus.latencyMs}ms`
    : 'EDGE · CONNECTING';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#09090B]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: SV Monogram + Sipiliano Vahai */}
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

        {/* Right: ⌘K Trigger + Live Edge Status Pill */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="inline-flex h-8 items-center gap-2 rounded-lg border border-white/[0.08] bg-[#111113] px-2.5 text-xs text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#FAFAFA] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Search / Actions</span>
            <kbd className="rounded border border-white/[0.1] bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
              ⌘K
            </kbd>
          </button>

          <a
            href="#edge-telemetry"
            className="inline-flex h-8 items-center gap-2 rounded-full border border-white/[0.08] bg-[#111113] px-2.5 font-mono text-[11px] tabular-nums text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#FAFAFA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                edgeStatus ? 'bg-emerald-400' : 'bg-zinc-500'
              }`}
            />
            <span>{edgeLabel}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
