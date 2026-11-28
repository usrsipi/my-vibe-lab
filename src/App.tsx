/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { IdeaGenerator } from './components/IdeaGenerator';
import { Navbar } from './components/Navbar';
import { NowTestingCard } from './components/NowTestingCard';
import { ShowcaseGrid } from './components/ShowcaseGrid';
import { AccentThemeId, ColorMode } from './data/labData';

const MODE_STORAGE_KEY = 'vibe-lab-mode';
const ACCENT_STORAGE_KEY = 'vibe-lab-accent';

function getInitialMode(): ColorMode {
  try {
    const saved = localStorage.getItem(MODE_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage access failures
  }
  return 'light';
}

function getInitialAccent(): AccentThemeId {
  try {
    const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
    if (saved === 'cyber-cyan' || saved === 'sunset-orange' || saved === 'neon-lime') {
      return saved;
    }
  } catch {
    // Ignore storage access failures
  }
  return 'cyber-cyan';
}

export default function App() {
  const [colorMode, setColorMode] = useState<ColorMode>(getInitialMode);
  const [accentTheme, setAccentTheme] = useState<AccentThemeId>(getInitialAccent);
  const generatorSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (colorMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(MODE_STORAGE_KEY, colorMode);
    } catch {
      // Ignore storage access failures
    }
  }, [colorMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accentTheme);
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, accentTheme);
    } catch {
      // Ignore storage access failures
    }
  }, [accentTheme]);

  const handleToggleColorMode = () => {
    setColorMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleJumpToGenerator = () => {
    generatorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetPreferences = () => {
    setColorMode('light');
    setAccentTheme('cyber-cyan');
    try {
      localStorage.removeItem(MODE_STORAGE_KEY);
      localStorage.removeItem(ACCENT_STORAGE_KEY);
    } catch {
      // Ignore storage access failures
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Navbar onJumpToGenerator={handleJumpToGenerator} />
      <main className="flex-1">
        <HeroSection
          colorMode={colorMode}
          onToggleColorMode={handleToggleColorMode}
          accentTheme={accentTheme}
          onSelectAccentTheme={setAccentTheme}
          onJumpToGenerator={handleJumpToGenerator}
        />
        <NowTestingCard />
        <ShowcaseGrid />
        <IdeaGenerator generatorSectionRef={generatorSectionRef} />
      </main>
      <Footer onResetPreferences={handleResetPreferences} />
    </div>
  );
}
