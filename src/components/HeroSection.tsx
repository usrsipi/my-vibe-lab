import { ArrowRight, Command, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroSectionProps {
  onOpenCommandLab: () => void;
}

export function HeroSection({ onOpenCommandLab }: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative mx-auto max-w-6xl px-4 pt-16 pb-14 sm:px-6 sm:pt-24 sm:pb-20 lg:px-8"
    >
      {/* Centered Linear-style Hero Content */}
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        {/* Shimmering animated badge pill */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md"
        >
          <span
            aria-hidden="true"
            className="animate-shimmer-sweep pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
          <span className="relative z-10 whitespace-nowrap">
            Sipiliano Vahai · Personal Creative Lab
          </span>
        </motion.div>

        {/* Crisp metallic gradient headline */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 font-display text-[clamp(2.5rem,5.5vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.03em] bg-gradient-to-b from-white via-white to-zinc-400 bg-clip-text text-transparent"
        >
          Engineering tactile interfaces &amp; fast web systems.
        </motion.h1>

        {/* Muted zinc-400 body copy */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg"
        >
          I’m Sipiliano Vahai—building high-craft dark-mode web tools, spatial audio instruments,
          and minimalist hardware prototypes from a single zero-backend bento workbench.
        </motion.p>

        {/* Magic UI Shimmer / Animated Border CTA + Secondary Action */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
        >
          {/* Animated Conic Border + Shimmer CTA */}
          <motion.a
            href="#now-building"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="group relative inline-flex min-h-[46px] items-center justify-center overflow-hidden rounded-xl p-[1.5px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-solid)]"
          >
            <span
              aria-hidden="true"
              className="animate-border-spin pointer-events-none absolute inset-[-100%] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,var(--accent-solid)_50%,transparent_100%)]"
            />
            <span className="relative inline-flex h-full w-full items-center gap-2 overflow-hidden rounded-[10.5px] bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors group-hover:bg-zinc-900 whitespace-nowrap">
              <span
                aria-hidden="true"
                className="animate-shimmer-sweep pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/15 to-transparent"
              />
              <span className="relative z-10">Explore the Bento Lab</span>
              <ArrowRight
                className="relative z-10 h-4 w-4 text-[var(--accent-text)] transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </motion.a>

          <motion.button
            type="button"
            onClick={onOpenCommandLab}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.08] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-solid)]"
          >
            <Command className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
            <span>Generate Idea</span>
            <kbd className="ml-1 hidden sm:inline-flex items-center rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              ⌘K
            </kbd>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
