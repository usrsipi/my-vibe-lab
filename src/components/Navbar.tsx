interface NavbarProps {
  onJumpToGenerator: () => void;
}

export function Navbar({ onJumpToGenerator }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-slate-50/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-primary)]"
        >
          My Vibe Lab
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-zinc-400"
        >
          <a
            href="#now-testing"
            className="whitespace-nowrap shrink-0 py-1 hover:text-slate-950 dark:hover:text-zinc-100 hover:underline underline-offset-4 decoration-[var(--accent-primary)] transition-colors"
          >
            Now Testing
          </a>
          <a
            href="#showcase"
            className="whitespace-nowrap shrink-0 py-1 hover:text-slate-950 dark:hover:text-zinc-100 hover:underline underline-offset-4 decoration-[var(--accent-primary)] transition-colors"
          >
            Showcase
          </a>
          <a
            href="#idea-lab"
            className="whitespace-nowrap shrink-0 py-1 hover:text-slate-950 dark:hover:text-zinc-100 hover:underline underline-offset-4 decoration-[var(--accent-primary)] transition-colors"
          >
            Idea Lab
          </a>
          <a
            href="#about"
            className="whitespace-nowrap shrink-0 py-1 hover:text-slate-950 dark:hover:text-zinc-100 hover:underline underline-offset-4 decoration-[var(--accent-primary)] transition-colors"
          >
            About
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onJumpToGenerator}
            className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 bg-[var(--accent-primary)] text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
          >
            Idea Generator
          </button>
        </div>
      </div>
    </header>
  );
}
