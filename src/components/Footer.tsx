import { PROFILE } from '../data/portfolioData';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#09090B]">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-xs text-[#A1A1AA] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded border border-white/[0.1] bg-[#111113] font-mono text-[10px] font-semibold text-[#FAFAFA]">
            {PROFILE.monogram}
          </span>
          <span className="text-[#FAFAFA] font-medium">{PROFILE.name}</span>
          <span className="text-zinc-600">·</span>
          <span>© 2026</span>
        </div>

        <div className="flex items-center gap-5 font-mono text-[11px] text-zinc-500">
          <span>React + Vite</span>
          <span>·</span>
          <span>Cloudflare Workers</span>
        </div>
      </div>
    </footer>
  );
}
