/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { BentoGrid } from './components/BentoGrid';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { AccentThemeId, SurfaceMode } from './data/hubData';

const SURFACE_STORAGE_KEY = 'sv-surface-mode';
const ACCENT_STORAGE_KEY = 'sv-accent-theme';

function getInitialSurface(): SurfaceMode {
  try {
    const saved = localStorage.getItem(SURFACE_STORAGE_KEY);
    if (saved === 'obsidian' || saved === 'void') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'obsidian';
}

function getInitialAccent(): AccentThemeId {
  try {
    const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
    if (
      saved === 'vercel-white' ||
      saved === 'linear-indigo' ||
      saved === 'cyber-cyan' ||
      saved === 'emerald'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'linear-indigo';
}

export default function App() {
  const [surfaceMode, setSurfaceMode] = useState<SurfaceMode>(getInitialSurface);
  const [accentTheme, setAccentTheme] = useState<AccentThemeId>(getInitialAccent);
  const [commandTriggerTick, setCommandTriggerTick] = useState(0);
  const commandCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-surface', surfaceMode);
    try {
      localStorage.setItem(SURFACE_STORAGE_KEY, surfaceMode);
    } catch {
      // Ignore storage access errors
    }
  }, [surfaceMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accentTheme);
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, accentTheme);
    } catch {
      // Ignore storage access errors
    }
  }, [accentTheme]);

  // Global Cmd+K / Ctrl+K shortcut for Idea Generator card
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        commandCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setCommandTriggerTick((t) => t + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleSurfaceMode = () => {
    setSurfaceMode((prev) => (prev === 'obsidian' ? 'void' : 'obsidian'));
  };

  const handleOpenCommandLab = () => {
    commandCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setCommandTriggerTick((t) => t + 1);
  };

  const handleResetPreferences = () => {
    setSurfaceMode('obsidian');
    setAccentTheme('linear-indigo');
    try {
      localStorage.removeItem(SURFACE_STORAGE_KEY);
      localStorage.removeItem(ACCENT_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col overflow-x-clip bg-[var(--bg-canvas)] text-white selection:bg-[var(--accent-solid)] selection:text-[var(--accent-on-solid)]">
        {/* Atmospheric Architectural Dot Grid & Hero Radial Spotlight */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.22]"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
              maskImage:
                'radial-gradient(ellipse 80% 60% at 50% 0%, #000 50%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 80% 60% at 50% 0%, #000 50%, transparent 100%)',
            }}
          />
          <div
            className="absolute -top-44 left-1/2 h-[540px] w-[960px] -translate-x-1/2 rounded-full blur-[120px] transition-colors duration-500"
            style={{
              background:
                'radial-gradient(circle at 50% 40%, var(--accent-hero-glow), var(--accent-hero-glow-secondary) 45%, transparent 75%)',
            }}
          />
        </div>

        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar
            surfaceMode={surfaceMode}
            onToggleSurfaceMode={handleToggleSurfaceMode}
          />
          <main className="flex-1">
            <HeroSection onOpenCommandLab={handleOpenCommandLab} />
            <BentoGrid
              accentTheme={accentTheme}
              onSelectAccentTheme={setAccentTheme}
              commandTriggerTick={commandTriggerTick}
              commandCardRef={commandCardRef}
            />
          </main>
          <Footer onResetPreferences={handleResetPreferences} />
        </div>
      </div>
    </MotionConfig>
  );
}
