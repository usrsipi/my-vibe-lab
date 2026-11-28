import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  AudioWaveform,
  Box,
  Check,
  Cloud,
  Code2,
  Command,
  Copy,
  Figma,
  Layers,
  Palette,
  Play,
  Sparkles,
  Terminal,
  Wand2,
  Wind,
  X,
} from 'lucide-react';
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ACCENT_THEMES,
  AccentThemeId,
  COMMAND_IDEAS,
  CommandIdea,
  DockTool,
  MARQUEE_DISCIPLINES,
  NOW_BUILDING_TABS,
  SHIPPED_BUILDS,
  ShippedBuild,
  TECH_DOCK_ITEMS,
} from '../data/hubData';
import { SpotlightCard } from './SpotlightCard';

interface BentoGridProps {
  accentTheme: AccentThemeId;
  onSelectAccentTheme: (theme: AccentThemeId) => void;
  commandTriggerTick: number;
  commandCardRef: React.RefObject<HTMLDivElement | null>;
}

interface BurstParticle {
  id: number;
  angle: number;
  distance: number;
  size: number;
}

function getDockIcon(id: string) {
  switch (id) {
    case 'react':
      return <Layers className="h-5 w-5" aria-hidden="true" />;
    case 'typescript':
      return <Code2 className="h-5 w-5" aria-hidden="true" />;
    case 'tailwind':
      return <Wind className="h-5 w-5" aria-hidden="true" />;
    case 'motion':
      return <Wand2 className="h-5 w-5" aria-hidden="true" />;
    case 'webaudio':
      return <AudioWaveform className="h-5 w-5" aria-hidden="true" />;
    case 'webgl':
      return <Box className="h-5 w-5" aria-hidden="true" />;
    case 'cloudflare':
      return <Cloud className="h-5 w-5" aria-hidden="true" />;
    default:
      return <Figma className="h-5 w-5" aria-hidden="true" />;
  }
}

function MagnifyingDockItem({
  tool,
  mouseX,
  isSelected,
  onSelect,
}: {
  tool: DockTool;
  mouseX: MotionValue<number>;
  isSelected: boolean;
  onSelect: (tool: DockTool) => void;
}) {
  const itemRef = useRef<HTMLButtonElement | null>(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = itemRef.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-140, 0, 140], [46, 68, 46]);
  const size = useSpring(widthSync, { mass: 0.12, stiffness: 190, damping: 14 });

  return (
    <motion.button
      ref={itemRef}
      type="button"
      onClick={() => onSelect(tool)}
      style={{ width: size, height: size }}
      whileTap={{ scale: 0.92 }}
      aria-label={`${tool.name} — ${tool.role}`}
      aria-pressed={isSelected}
      className={`group/dock relative flex shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-solid)] ${
        isSelected
          ? 'border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
          : 'border-white/10 bg-zinc-900/90 text-zinc-300 hover:border-white/25 hover:text-white'
      }`}
    >
      {getDockIcon(tool.id)}
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover/dock:opacity-100">
        {tool.name}
      </span>
    </motion.button>
  );
}

export function BentoGrid({
  accentTheme,
  onSelectAccentTheme,
  commandTriggerTick,
  commandCardRef,
}: BentoGridProps) {
  // Now Building state
  const [activeTabId, setActiveTabId] = useState(NOW_BUILDING_TABS[0].id);
  const [isPreviewLive, setIsPreviewLive] = useState(true);

  // Command-K Idea Generator state
  const [currentIdea, setCurrentIdea] = useState<CommandIdea>(COMMAND_IDEAS[0]);
  const [ideaGenerationCount, setIdeaGenerationCount] = useState(1);
  const [copiedIdea, setCopiedIdea] = useState(false);
  const [particles, setParticles] = useState<BurstParticle[]>([]);

  // Shipped Builds modal state
  const [selectedBuild, setSelectedBuild] = useState<ShippedBuild | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Dock selected tool state
  const [activeDockTool, setActiveDockTool] = useState<DockTool>(TECH_DOCK_ITEMS[0]);
  const dockMouseX = useMotionValue(Infinity);

  const activeTab =
    NOW_BUILDING_TABS.find((t) => t.id === activeTabId) ?? NOW_BUILDING_TABS[0];

  const triggerIdeaGeneration = () => {
    const candidates = COMMAND_IDEAS.filter((item) => item.id !== currentIdea.id);
    const next = candidates[Math.floor(Math.random() * candidates.length)] ?? COMMAND_IDEAS[0];
    setCurrentIdea(next);
    setIdeaGenerationCount((c) => c + 1);
    setCopiedIdea(false);

    // Particle micro-burst
    const batchId = Date.now();
    const nextParticles: BurstParticle[] = Array.from({ length: 14 }, (_, i) => ({
      id: batchId + i,
      angle: (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.25,
      distance: 34 + Math.random() * 34,
      size: 3 + Math.random() * 3.5,
    }));
    setParticles(nextParticles);
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id < batchId));
    }, 650);
  };

  // Trigger idea generation if Hero button or Cmd+K pressed
  useEffect(() => {
    if (commandTriggerTick > 0) {
      triggerIdeaGeneration();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commandTriggerTick]);

  // Modal Escape key handling
  useEffect(() => {
    if (!selectedBuild) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedBuild(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedBuild]);

  const handleCopyCommandIdea = async () => {
    const payload = `${currentIdea.title} [${currentIdea.scope}]\n${currentIdea.pitch}\nStack: ${currentIdea.stack}`;
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedIdea(true);
      window.setTimeout(() => setCopiedIdea(false), 1800);
    } catch {
      setCopiedIdea(false);
    }
  };

  return (
    <section
      aria-label="Interactive Bento Lab"
      className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 1. Large Featured Bento Card: Now Building (lg:col-span-7) */}
        <SpotlightCard id="now-building" delay={0.04} className="lg:col-span-7">
          <div className="flex h-full flex-col justify-between p-6 sm:p-7">
            {/* Header + Interactive Module Switcher */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-text)]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Now Building</span>
                </div>
                <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                  {activeTab.projectTitle}
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Now building focus"
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-black/50 p-1"
              >
                {NOW_BUILDING_TABS.map((tab) => {
                  const active = tab.id === activeTab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTabId(tab.id)}
                      className={`relative rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active ? 'text-zinc-950' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="now-building-tab-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[var(--accent-solid)]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
              {activeTab.subtitle}
            </p>

            {/* Animated Interactive UI Preview Mockup inside the Bento Card */}
            <div className="relative mt-6 overflow-hidden rounded-xl border border-white/10 bg-black/60 p-4 sm:p-5">
              {/* Mockup Window Top Bar */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="ml-2 font-mono text-[11px] text-zinc-500">
                    lab-preview/{activeTab.id}
                  </span>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setIsPreviewLive((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:border-white/20 hover:text-white cursor-pointer"
                >
                  <Play className="h-3 w-3 text-[var(--accent-text)]" aria-hidden="true" />
                  <span>{isPreviewLive ? 'Motion On' : 'Paused'}</span>
                </motion.button>
              </div>

              {/* Floating UI Elements */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
                >
                  {activeTab.nodes.map((node, index) => (
                    <motion.div
                      key={node.id}
                      animate={
                        isPreviewLive
                          ? { y: [0, index % 2 === 0 ? -4 : 4, 0] }
                          : { y: 0 }
                      }
                      transition={
                        isPreviewLive
                          ? {
                              duration: 3.4 + index * 0.5,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                          : { duration: 0.2 }
                      }
                      className="rounded-lg border border-white/10 bg-zinc-900/90 p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-[var(--accent-text)]">
                          0{index + 1}
                        </span>
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[var(--accent-solid)]"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-2 font-display text-sm font-semibold text-white">
                        {node.title}
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">{node.meta}</p>
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>

              {/* Metrics Strip */}
              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-3.5">
                {activeTab.metrics.map((metric) => (
                  <div key={metric.label}>
                    <p className="font-mono text-sm sm:text-base font-semibold tabular-nums text-white">
                      {metric.value}
                    </p>
                    <p className="text-[11px] text-zinc-500">{metric.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SpotlightCard>

        {/* 2. Interactive Linear / Command-K (⌘K) Idea Generator Card (lg:col-span-5) */}
        <SpotlightCard
          id="idea-command"
          delay={0.08}
          className="lg:col-span-5"
        >
          <div
            ref={commandCardRef}
            className="flex h-full flex-col justify-between p-6 sm:p-7"
          >
            <div>
              {/* Command-K Header Bar */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/55 px-3.5 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Terminal className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                  <span className="truncate font-mono text-xs text-zinc-300">
                    {currentIdea.command}
                  </span>
                </div>
                <kbd className="inline-flex shrink-0 items-center gap-1 rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                  <Command className="h-2.5 w-2.5" aria-hidden="true" />K
                </kbd>
              </div>

              {/* Morphing Idea Output */}
              <div className="mt-5 min-h-[168px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentIdea.id}
                    initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="space-y-3"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span className="font-medium text-[var(--accent-text)]">
                        {currentIdea.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{currentIdea.scope}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-zinc-500">
                        #{String(ideaGenerationCount).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold tracking-tight text-white">
                      {currentIdea.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-zinc-400">
                      {currentIdea.pitch}
                    </p>

                    <p className="font-mono text-[11px] text-zinc-500">
                      Stack: <span className="text-zinc-300">{currentIdea.stack}</span>
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Action Row with Particle Micro-Burst */}
            <div className="mt-6 flex items-center gap-2.5 border-t border-white/10 pt-5">
              <div className="relative flex-1">
                {/* Radial Particle Micro-Burst */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 z-20"
                >
                  {particles.map((particle) => (
                    <motion.span
                      key={particle.id}
                      initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                      animate={{
                        x: Math.cos(particle.angle) * particle.distance,
                        y: Math.sin(particle.angle) * particle.distance,
                        opacity: 0,
                        scale: 0.2,
                      }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        width: particle.size,
                        height: particle.size,
                        backgroundColor: 'var(--accent-solid)',
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                    />
                  ))}
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={triggerIdeaGeneration}
                  className="relative z-10 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-solid)] px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-solid)]"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Generate Idea</span>
                </motion.button>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={handleCopyCommandIdea}
                aria-label="Copy generated project idea"
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.08] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-solid)]"
              >
                {copiedIdea ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </SpotlightCard>

        {/* 3. Accent Theme / Glow Switcher Card (lg:col-span-5) */}
        <SpotlightCard delay={0.12} className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between p-6 sm:p-7">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-text)]">
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Accent &amp; Glow Engine</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-white">
                Dynamic Spotlight Theme
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Shift radial card glows, animated borders, and interactive focus tokens across the
                entire hub. Persisted locally.
              </p>
            </div>

            {/* Tactile Segmented Pill Controls */}
            <div
              role="radiogroup"
              aria-label="Accent glow theme"
              className="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-black/55 p-1.5"
            >
              {ACCENT_THEMES.map((theme) => {
                const isSelected = accentTheme === theme.id;
                return (
                  <motion.button
                    key={theme.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onSelectAccentTheme(theme.id)}
                    className={`relative flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-solid)] ${
                      isSelected ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="accent-theme-active-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl border border-[var(--accent-border)] bg-white/[0.08]"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="relative z-10 h-3 w-3 shrink-0 rounded-full border border-white/25"
                      style={{
                        backgroundColor: theme.swatch,
                        boxShadow: isSelected ? `0 0 12px ${theme.swatch}` : 'none',
                      }}
                    />
                    <span className="relative z-10 truncate">{theme.label}</span>
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-zinc-500">
              <span>
                Active:{' '}
                <span className="text-zinc-200">
                  {ACCENT_THEMES.find((t) => t.id === accentTheme)?.label}
                </span>
              </span>
              <span className="font-mono text-[11px] text-zinc-400">localStorage synced</span>
            </div>
          </div>
        </SpotlightCard>

        {/* 4. Shipped Lab Builds Bento Card (lg:col-span-7) */}
        <SpotlightCard id="builds" delay={0.16} className="lg:col-span-7">
          <div className="flex h-full flex-col justify-between p-6 sm:p-7">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[var(--accent-text)]">Selected Builds</p>
                <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Hardware &amp; Web Prototypes
                </h2>
              </div>
              <span className="hidden sm:inline font-mono text-xs text-zinc-500">
                Click any tile to inspect
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {SHIPPED_BUILDS.map((build) => {
                const imgFailed = Boolean(failedImages[build.id]);
                return (
                  <motion.button
                    key={build.id}
                    type="button"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedBuild(build)}
                    className="group/tile flex flex-col overflow-hidden rounded-xl border border-white/10 bg-black/55 text-left transition-colors hover:border-[var(--accent-border)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-solid)]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                      {!imgFailed ? (
                        <img
                          src={build.imagePath}
                          alt={build.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [build.id]: true }))
                          }
                          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover/tile:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-zinc-900 text-xs text-zinc-400">
                          {build.title}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-3.5">
                      <div>
                        <p className="text-[11px] font-medium text-zinc-400">
                          {build.category} · {build.year}
                        </p>
                        <h3 className="mt-1 font-display text-sm font-semibold text-white group-hover/tile:text-[var(--accent-text)] transition-colors">
                          {build.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                          {build.summary}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-[var(--accent-text)]">
                        <span>Inspect</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </SpotlightCard>

        {/* 5. Animated Marquee & macOS Magnifying Tech Dock Card (lg:col-span-12) */}
        <SpotlightCard id="stack-dock" delay={0.2} className="lg:col-span-12">
          <div className="flex flex-col gap-6 p-6 sm:p-7">
            {/* Top: Smooth Infinite Horizontal Marquee */}
            <div className="marquee-wrapper relative overflow-hidden border-b border-white/10 pb-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[var(--bg-canvas)] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[var(--bg-canvas)] to-transparent"
              />
              <div className="animate-marquee items-center gap-8">
                {[...MARQUEE_DISCIPLINES, ...MARQUEE_DISCIPLINES].map((item, idx) => (
                  <span
                    key={`${item}-${idx}`}
                    className="inline-flex items-center gap-3 whitespace-nowrap text-xs sm:text-sm font-medium text-zinc-400"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[var(--accent-solid)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom: macOS-Style Magnifying Icon Dock + Interactive Detail Readout */}
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[var(--accent-text)]">
                  Tools &amp; Stack Dock
                </p>
                <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
                  {activeDockTool.name}{' '}
                  <span className="font-normal text-zinc-400">· {activeDockTool.role}</span>
                </h3>
                <p className="max-w-xl text-sm text-zinc-400">{activeDockTool.note}</p>
              </div>

              {/* Magnifying Dock */}
              <div
                onMouseMove={(e) => dockMouseX.set(e.clientX)}
                onMouseLeave={() => dockMouseX.set(Infinity)}
                className="flex items-end gap-2.5 overflow-x-auto rounded-2xl border border-white/10 bg-black/60 px-3.5 py-3 sm:overflow-visible"
              >
                {TECH_DOCK_ITEMS.map((tool) => (
                  <MagnifyingDockItem
                    key={tool.id}
                    tool={tool}
                    mouseX={dockMouseX}
                    isSelected={activeDockTool.id === tool.id}
                    onSelect={setActiveDockTool}
                  />
                ))}
              </div>
            </div>
          </div>
        </SpotlightCard>
      </div>

      {/* Build Detail Lightbox Modal */}
      <AnimatePresence>
        {selectedBuild && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="build-modal-title"
            onClick={() => setSelectedBuild(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-zinc-950 p-5 shadow-2xl sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[var(--accent-text)]">
                    {selectedBuild.category} · {selectedBuild.year}
                  </p>
                  <h3
                    id="build-modal-title"
                    className="mt-1 font-display text-2xl font-bold tracking-tight text-white"
                  >
                    {selectedBuild.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedBuild(null)}
                  aria-label="Close build details"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-400 transition-colors hover:border-white/20 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
                {!failedImages[selectedBuild.id] ? (
                  <img
                    src={selectedBuild.imagePath}
                    alt={selectedBuild.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
                    {selectedBuild.title}
                  </div>
                )}
              </div>

              <p className="mt-5 text-sm sm:text-base leading-relaxed text-zinc-300">
                {selectedBuild.details}
              </p>

              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-xs font-semibold text-zinc-400">Architecture Notes</p>
                <ul className="mt-2.5 space-y-2 text-sm text-zinc-300">
                  {selectedBuild.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-solid)]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4 font-mono text-xs text-zinc-400">
                Stack: {selectedBuild.stack.join(' · ')}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
