import { Contrast } from 'lucide-react';
import { motion } from 'motion/react';
import { SurfaceMode } from '../data/hubData';

interface NavbarProps {
  surfaceMode: SurfaceMode;
  onToggleSurfaceMode: () => void;
}

export function Navbar({ surfaceMode, onToggleSurfaceMode }: NavbarProps) {
  return (
    <div className="sticky top-0 z-50 w-full px-3 pt-3 sm:px-6 lg:px-8">
      <header className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-950/75 px-3.5 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.45)] sm:px-5">
        {/* Brand: SV Monogram + Sipiliano Vahai */}
        <a
          href="#top"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-solid)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] font-display text-xs font-bold tracking-tight text-white shadow-inner">
            SV
          </span>
          <span className="font-display text-sm sm:text-base font-semibold tracking-tight text-white">
            Sipiliano Vahai
          </span>
        </a>

        {/* Quick Section Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-xs lg:text-sm font-medium text-zinc-400"
        >
          <a
            href="#now-building"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white"
          >
            Now Building
          </a>
          <a
            href="#idea-command"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white"
          >
            ⌘K Idea Lab
          </a>
          <a
            href="#builds"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white"
          >
            Showcase
          </a>
          <a
            href="#stack-dock"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white"
          >
            Stack
          </a>
        </nav>

        {/* Status Pill & Surface Depth Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 whitespace-nowrap shrink-0">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span>Available / Building</span>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onToggleSurfaceMode}
            aria-label={`Switch surface contrast (currently ${surfaceMode === 'obsidian' ? 'Obsidian' : 'Void Black'})`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.1] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-solid)]"
          >
            <Contrast className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
            <span>{surfaceMode === 'obsidian' ? 'Obsidian' : 'Void'}</span>
          </motion.button>
        </div>
      </header>
    </div>
  );
}
