import { useState } from 'react';
import { ArrowDownRight, Check, Moon, Palette, Shuffle, Sun } from 'lucide-react';
import {
  ACCENT_THEMES,
  AccentThemeId,
  ColorMode,
  CREATOR_PROFILE,
} from '../data/labData';

interface HeroSectionProps {
  colorMode: ColorMode;
  onToggleColorMode: () => void;
  accentTheme: AccentThemeId;
  onSelectAccentTheme: (theme: AccentThemeId) => void;
  onJumpToGenerator: () => void;
}

export function HeroSection({
  colorMode,
  onToggleColorMode,
  accentTheme,
  onSelectAccentTheme,
  onJumpToGenerator,
}: HeroSectionProps) {
  const [avatarError, setAvatarError] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-slate-200/80 dark:border-zinc-800/80"
    >
      {/* Animated gradient mesh background (compositor-only transforms) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="hero-orb-a absolute -top-28 -left-24 h-[420px] w-[420px] sm:h-[560px] sm:w-[560px] rounded-full blur-3xl opacity-80 dark:opacity-70"
          style={{
            background:
              'radial-gradient(circle at 35% 35%, var(--accent-glow-a), transparent 70%)',
          }}
        />
        <div
          className="hero-orb-b absolute -bottom-32 right-0 h-[400px] w-[440px] sm:h-[540px] sm:w-[600px] rounded-full blur-3xl opacity-75 dark:opacity-65"
          style={{
            background:
              'radial-gradient(circle at 65% 60%, var(--accent-glow-b), transparent 70%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8 lg:pt-16">
        {/* Split-screen editorial hero */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Typographic hierarchy & controls */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-7">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-400">
                  Personal Creative Engineering Hub{' '}
                  <span aria-hidden="true" className="mx-1.5 text-slate-400 dark:text-zinc-600">
                    ·
                  </span>{' '}
                  San Francisco
                </p>

                {/* Working Dark / Light Mode Toggle */}
                <button
                  type="button"
                  onClick={onToggleColorMode}
                  aria-label={
                    colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
                  }
                  className="inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-2 rounded-lg border border-slate-300/90 bg-white/90 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 shadow-xs transition-colors duration-150 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-100 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                >
                  {colorMode === 'dark' ? (
                    <>
                      <Sun className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>Light Mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>Dark Mode</span>
                    </>
                  )}
                </button>
              </div>

              <h1 className="font-display text-[clamp(2.25rem,4.6vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-slate-950 dark:text-zinc-50">
                Experiments in tactile web, sound &amp; small tools.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-zinc-300 sm:text-[17px]">
                Welcome to My Vibe Lab—an open workbench for weekend prototypes, custom audio
                interfaces, calm hardware sketches, and browser-native creative utilities.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#showcase"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-on-primary)] transition-colors duration-150 hover:bg-[var(--accent-primary-hover)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                >
                  <span>Explore Showcase</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onJumpToGenerator}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white/85 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors duration-150 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-900/85 dark:text-zinc-100 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                >
                  <Shuffle className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                  <span>Spin a Project Idea</span>
                </button>
              </div>
            </div>

            {/* Quiet key summary row */}
            <div className="grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-5 dark:border-zinc-800/80">
              <div>
                <p className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-slate-950 dark:text-zinc-50">
                  03
                </p>
                <p className="text-xs text-slate-600 dark:text-zinc-400">Shipped Builds</p>
              </div>
              <div>
                <p className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-slate-950 dark:text-zinc-50">
                  02
                </p>
                <p className="text-xs text-slate-600 dark:text-zinc-400">Active Tests</p>
              </div>
              <div>
                <p className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-slate-950 dark:text-zinc-50">
                  12
                </p>
                <p className="text-xs text-slate-600 dark:text-zinc-400">Idea Prompts</p>
              </div>
            </div>
          </div>

          {/* Right column: Custom Avatar Badge Card */}
          <div className="lg:col-span-5 flex">
            <div className="flex w-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white/90 p-5 shadow-sm backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/90 sm:p-6">
              <div className="flex items-start gap-4 sm:gap-5">
                {/* Custom Avatar Portrait with Geometric Lab Crest */}
                <div className="relative shrink-0">
                  <div className="h-24 w-24 sm:h-28 sm:w-28 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800">
                    {!avatarError ? (
                      <img
                        src={CREATOR_PROFILE.avatarPath}
                        alt={CREATOR_PROFILE.avatarAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[var(--accent-tint)] font-display text-2xl font-bold text-[var(--accent-text)]">
                        LC
                      </div>
                    )}
                  </div>

                  {/* Custom SVG Lab Badge Emblem */}
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <polygon
                        points="12,2 21,7 21,17 12,22 3,17 3,7"
                        stroke="var(--accent-primary)"
                        strokeWidth="2"
                      />
                      <circle cx="12" cy="12" r="3" fill="var(--accent-primary)" />
                    </svg>
                  </div>
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-xs font-medium text-[var(--accent-text)]">
                    Resident Builder
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
                    {CREATOR_PROFILE.name}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-600 dark:text-zinc-400">
                    {CREATOR_PROFILE.role}
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                {CREATOR_PROFILE.bio}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-4 text-xs text-slate-500 dark:border-zinc-800 dark:text-zinc-400">
                <span>Hardware · Web Audio · Type</span>
                <span className="font-medium text-slate-800 dark:text-zinc-200">
                  Open to creative collabs
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Accent Theme Switcher Bar */}
        <div
          aria-label="Accent Theme Switcher"
          className="mt-10 flex flex-col gap-4 rounded-xl border border-slate-200/90 bg-white/85 p-4 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/85 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="flex items-center gap-2.5">
            <Palette className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                Accent Theme Switcher
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Updates live across the hub and saves automatically in your browser.
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Choose accent color theme"
            className="flex flex-wrap items-center gap-2"
          >
            {ACCENT_THEMES.map((option) => {
              const isActive = accentTheme === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onSelectAccentTheme(option.id)}
                  className={`inline-flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                    isActive
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] font-semibold shadow-xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-full border border-black/15 dark:border-white/25 shrink-0"
                    style={{ backgroundColor: option.swatch }}
                  />
                  <span>{option.label}</span>
                  {isActive && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
