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
  CheckinsResponse,
  EdgeTelemetryResponse,
  IdeaApiResponse,
  fetchCheckins,
  fetchEdgeTelemetry,
  generateBackendIdea,
  postCheckin,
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

  // Cross-Device KV Check-Ins state
  const [checkins, setCheckins] = useState<CheckinsResponse | null>(null);
  const [isRefreshingCheckins, setIsRefreshingCheckins] = useState(false);
  const [isSubmittingCheckin, setIsSubmittingCheckin] = useState(false);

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

  const handleRefreshCheckins = useCallback(async (showToast = false) => {
    setIsRefreshingCheckins(true);
    const data = await fetchCheckins();
    setCheckins(data);
    setIsRefreshingCheckins(false);

    if (showToast) {
      toast.success('Synced check-in activity', {
        description: `${data.totalCount} total saved check-ins`,
      });
    }
  }, []);

  const handleSubmitCheckin = useCallback(async (note = '') => {
    setIsSubmittingCheckin(true);
    const data = await postCheckin(note);
    setCheckins(data);
    setIsSubmittingCheckin(false);

    const latest = data.recent[0];
    const toastTitle = data.discordNotified
      ? 'Checked in & Discord alert sent'
      : data.kvConnected
        ? 'Checked in to Cloudflare KV'
        : 'Checked in (Preview Fallback)';

    toast.success(toastTitle, {
      description: latest
        ? `${latest.device} · ${latest.city}, ${latest.country}`
        : 'Entry saved',
    });
  }, []);

  // Initial load for Edge Telemetry, Idea Forge, and KV Check-Ins
  useEffect(() => {
    void handlePingEdge(false);
    void handleGenerateIdea('SaaS', false);
    void handleRefreshCheckins(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-refresh cross-device check-ins every 60 seconds (skip when tab is hidden)
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (!document.hidden) {
        void handleRefreshCheckins(false);
      }
    }, 60000);
    return () => window.clearInterval(interval);
  }, [handleRefreshCheckins]);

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
            checkins={checkins}
            isRefreshingCheckins={isRefreshingCheckins}
            isSubmittingCheckin={isSubmittingCheckin}
            onRefreshCheckins={() => handleRefreshCheckins(true)}
            onSubmitCheckin={handleSubmitCheckin}
          />
        </main>

        <Footer />

        <CommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          onPingEdge={() => handlePingEdge(true)}
          onForgeIdea={() => handleGenerateIdea(ideaCategory, true)}
          onCheckInDevice={() => handleSubmitCheckin('Checked in via ⌘K')}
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
