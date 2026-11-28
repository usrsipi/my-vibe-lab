/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import { BentoShowcase } from './components/BentoShowcase';
import { CommandPalette } from './components/CommandPalette';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { AccentPreference, IdeaCategory } from './data/portfolioData';
import {
  EdgeTelemetryResponse,
  IdeaApiResponse,
  fetchEdgeTelemetry,
  generateBackendIdea,
} from './lib/api';

const ACCENT_KEY = 'sv-accent-pref';

function getInitialAccent(): AccentPreference {
  try {
    const saved = localStorage.getItem(ACCENT_KEY);
    if (saved === 'zinc' || saved === 'indigo' || saved === 'emerald') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'indigo';
}

export default function App() {
  const [accentPref, setAccentPref] = useState<AccentPreference>(getInitialAccent);
  const [commandOpen, setCommandOpen] = useState(false);

  // Live Edge Telemetry state
  const [edgeStatus, setEdgeStatus] = useState<EdgeTelemetryResponse | null>(null);
  const [pingHistory, setPingHistory] = useState<number[]>([]);
  const [isPinging, setIsPinging] = useState(false);

  // Backend Idea Forge state
  const [ideaCategory, setIdeaCategory] = useState<IdeaCategory>('SaaS');
  const [currentIdea, setCurrentIdea] = useState<IdeaApiResponse | null>(null);
  const [isGeneratingIdea, setIsGeneratingIdea] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accentPref);
    try {
      localStorage.setItem(ACCENT_KEY, accentPref);
    } catch {
      // Ignore storage errors
    }
  }, [accentPref]);

  const handlePingEdge = useCallback(async (showToast = true) => {
    setIsPinging(true);
    const result = await fetchEdgeTelemetry();
    setEdgeStatus(result);
    setPingHistory((prev) => [...prev.slice(-9), result.latencyMs]);
    setIsPinging(false);

    if (showToast) {
      toast.success(
        `${result.mode === 'live' ? 'Edge Connected' : 'Preview Fallback'} · ${result.colo}`,
        {
          description: `${result.city}, ${result.country} · ${result.latencyMs}ms`,
        }
      );
    }
  }, []);

  const handleGenerateIdea = useCallback(
    async (categoryOverride?: IdeaCategory, showToast = false) => {
      const targetCategory = categoryOverride ?? ideaCategory;
      setIsGeneratingIdea(true);
      const spec = await generateBackendIdea(targetCategory, currentIdea?.id);
      setCurrentIdea(spec);
      setIsGeneratingIdea(false);

      if (showToast) {
        toast.success(`Generated ${targetCategory} spec`, {
          description: spec.title,
        });
      }
    },
    [ideaCategory, currentIdea?.id]
  );

  // Initial load for Edge Telemetry + Idea Forge
  useEffect(() => {
    void handlePingEdge(false);
    void handleGenerateIdea('SaaS', false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectCategory = (cat: IdeaCategory) => {
    setIdeaCategory(cat);
    void handleGenerateIdea(cat, false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#09090B] text-[#FAFAFA] selection:bg-white selection:text-[#09090B]">
        <Navbar
          edgeStatus={edgeStatus}
          onOpenCommandPalette={() => setCommandOpen(true)}
        />

        <main className="flex-1">
          <HeroSection onOpenCommandPalette={() => setCommandOpen(true)} />
          <BentoShowcase
            edgeStatus={edgeStatus}
            pingHistory={pingHistory}
            isPinging={isPinging}
            onPingEdge={() => handlePingEdge(true)}
            ideaCategory={ideaCategory}
            onSelectIdeaCategory={handleSelectCategory}
            currentIdea={currentIdea}
            isGeneratingIdea={isGeneratingIdea}
            onGenerateIdea={(cat) => handleGenerateIdea(cat, true)}
            accentPref={accentPref}
            onChangeAccent={setAccentPref}
          />
        </main>

        <Footer />

        <CommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          onPingEdge={() => handlePingEdge(true)}
          onForgeIdea={() => handleGenerateIdea(ideaCategory, true)}
          onChangeAccent={setAccentPref}
        />

        <Toaster
          position="bottom-right"
          theme="dark"
          toastOptions={{
            style: {
              background: '#111113',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#FAFAFA',
              fontSize: '13px',
            },
          }}
        />
      </div>
    </MotionConfig>
  );
}
