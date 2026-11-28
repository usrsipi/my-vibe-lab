import { ArrowDownRight, Command } from 'lucide-react';
import { motion } from 'framer-motion';
import { PROFILE } from '../data/portfolioData';

interface HeroSectionProps {
  onOpenCommandPalette: () => void;
}

export function HeroSection({ onOpenCommandPalette }: HeroSectionProps) {
  return (
    <section
      id="top"
      className="mx-auto max-w-5xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24 sm:pb-16"
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-2xl"
      >
        <p className="font-mono text-xs text-[#A1A1AA]">
          {PROFILE.name} · {PROFILE.role}
        </p>

        <h1 className="mt-4 text-3xl sm:text-5xl font-semibold leading-[1.08] tracking-tight text-[#FAFAFA]">
          Edge-first web systems and disciplined product interfaces.
        </h1>

        <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
          Personal engineering workspace of Sipiliano Vahai. Inspect live Cloudflare Worker
          telemetry, browse selected builds, and forge structured project specs directly from
          the edge API.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href="#bento-grid"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#FAFAFA] px-4 text-xs sm:text-sm font-medium text-[#09090B] transition-colors hover:bg-zinc-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
          >
            <span>Explore Workspace</span>
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/[0.1] bg-[#111113] px-4 text-xs sm:text-sm font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.18] hover:bg-white/[0.05] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
          >
            <Command className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
            <span>Command Palette</span>
            <kbd className="ml-0.5 rounded border border-white/[0.1] bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
              ⌘K
            </kbd>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
