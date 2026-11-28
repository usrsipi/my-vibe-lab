import { ArrowDownRight, Command, Grid3X3, Smartphone } from 'lucide-react';
import { motion } from 'framer-motion';
import { PROFILE } from '../types/hub';

interface HeroSectionProps {
  siteStatus: string;
  onOpenCommandPalette: () => void;
}

export function HeroSection({
  siteStatus,
  onOpenCommandPalette,
}: HeroSectionProps) {
  return (
    <section
      id="top"
      className="mx-auto max-w-5xl px-4 pt-12 pb-10 sm:px-6 sm:pt-20 sm:pb-12"
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-2xl"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111113] px-3 py-1 font-mono text-[11px] text-[#A1A1AA]">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: 'var(--accent-dot)' }}
            aria-hidden="true"
          />
          <span>
            {PROFILE.name} · {siteStatus}
          </span>
        </div>

        <h1 className="mt-5 text-3xl sm:text-5xl font-semibold leading-[1.08] tracking-tight text-[#FAFAFA]">
          Edge-native craft, shared live across devices.
        </h1>

        <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
          Welcome to Sipiliano Vahai’s interactive hub. Paint pixels together in real time on the
          shared 12×12 canvas or check in from any phone, tablet, or desktop.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-2.5">
          <a
            href="#pixel-canvas"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#FAFAFA] px-4 text-xs sm:text-sm font-medium text-[#09090B] transition-colors hover:bg-zinc-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
          >
            <Grid3X3 className="h-4 w-4" aria-hidden="true" />
            <span>Pixel Canvas</span>
            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <a
            href="#device-checkins"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/[0.1] bg-[#111113] px-4 text-xs sm:text-sm font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.18] hover:bg-white/[0.05] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
          >
            <Smartphone className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
            <span>Check-In Feed</span>
          </a>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/[0.08] bg-transparent px-3.5 text-xs sm:text-sm font-medium text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#FAFAFA] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
          >
            <Command className="h-3.5 w-3.5" aria-hidden="true" />
            <span>⌘K Palette</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
