interface FooterProps {
  onResetPreferences: () => void;
}

export function Footer({ onResetPreferences }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-black/30">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-white/[0.05] font-display text-[11px] font-bold text-white">
              SV
            </span>
            <div>
              <p className="font-display text-sm font-semibold text-white">Sipiliano Vahai</p>
              <p className="text-xs text-zinc-500">
                Personal creative engineering hub · Static React &amp; Vite
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-zinc-400">
            <a href="#top" className="transition-colors hover:text-white whitespace-nowrap">
              Top
            </a>
            <a
              href="#now-building"
              className="transition-colors hover:text-white whitespace-nowrap"
            >
              Now Building
            </a>
            <a
              href="#idea-command"
              className="transition-colors hover:text-white whitespace-nowrap"
            >
              ⌘K Idea Lab
            </a>
            <a href="#builds" className="transition-colors hover:text-white whitespace-nowrap">
              Showcase
            </a>
            <button
              type="button"
              onClick={onResetPreferences}
              className="transition-colors hover:text-[var(--accent-text)] whitespace-nowrap cursor-pointer"
            >
              Reset Glows
            </button>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-2 border-t border-white/10 pt-5 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Sipiliano Vahai. All experiments run locally in your browser.</p>
          <p className="font-mono text-[11px]">Edge Static · Zero Backend</p>
        </div>
      </div>
    </footer>
  );
}
