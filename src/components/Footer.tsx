interface FooterProps {
  onResetPreferences: () => void;
}

export function Footer({ onResetPreferences }: FooterProps) {
  return (
    <footer
      id="about"
      className="border-t border-slate-200/80 bg-white/60 dark:border-zinc-800/80 dark:bg-zinc-950/60"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-2">
            <p className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-zinc-50">
              My Vibe Lab
            </p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
              A personal creative playground built as a zero-backend static hub. Experiments run
              locally in your browser and preferences stay on your device.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-zinc-400">
            <a
              href="#top"
              className="hover:text-slate-950 dark:hover:text-zinc-100 transition-colors whitespace-nowrap"
            >
              Top
            </a>
            <a
              href="#now-testing"
              className="hover:text-slate-950 dark:hover:text-zinc-100 transition-colors whitespace-nowrap"
            >
              Now Testing
            </a>
            <a
              href="#showcase"
              className="hover:text-slate-950 dark:hover:text-zinc-100 transition-colors whitespace-nowrap"
            >
              Showcase
            </a>
            <a
              href="#idea-lab"
              className="hover:text-slate-950 dark:hover:text-zinc-100 transition-colors whitespace-nowrap"
            >
              Idea Generator
            </a>
            <button
              type="button"
              onClick={onResetPreferences}
              className="text-left hover:text-[var(--accent-text)] transition-colors whitespace-nowrap cursor-pointer"
            >
              Reset Theme
            </button>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200/80 pt-6 text-xs text-slate-500 dark:border-zinc-800/80 dark:text-zinc-500 sm:flex sm:items-center sm:justify-between">
          <p>© 2026 My Vibe Lab · Static React &amp; Vite Build</p>
          <p className="mt-2 sm:mt-0">Designed for desktop and mobile viewports</p>
        </div>
      </div>
    </footer>
  );
}
