/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import { BeatSequencerCard } from './components/BeatSequencerCard';
import { CheckinCard } from './components/CheckinCard';
import { CommandPalette } from './components/CommandPalette';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PixelCanvasCard } from './components/PixelCanvasCard';
import { ReactionDuelCard } from './components/ReactionDuelCard';
import { SettingsDrawer } from './components/SettingsDrawer';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  CheckinsResponse,
  ReactionScoreEntry,
  WeatherResponse,
  clearPixelCanvas,
  createEmptyCanvas,
  deleteCheckins,
  deleteReactionScores,
  detectClientDevice,
  fetchCheckins,
  fetchReactionScores,
  fetchSiteStatus,
  fetchWeather,
  postCheckin,
  postReactionScore,
  readPreviewCanvas,
  savePreviewCanvas,
  testDiscordWebhook,
  updateAdminStatus,
  verifyAdminPin,
} from './lib/api';
import { AccentPreference, BurstEmoji, CANVAS_CELLS } from './types/hub';

const ACCENT_KEY = 'sv-accent-pref';
const ADMIN_PIN_SESSION_KEY = 'sv-admin-pin';

interface BurstParticle {
  id: string;
  emoji: string;
  device?: string;
  xPercent: number;
  driftX: number;
  scale: number;
  duration: number;
}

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

function getInitialAdminPin(): string | null {
  try {
    return sessionStorage.getItem(ADMIN_PIN_SESSION_KEY);
  } catch {
    return null;
  }
}

export default function App() {
  const [accentPref, setAccentPref] = useState<AccentPreference>(getInitialAccent);
  const [commandOpen, setCommandOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [focusAdminInDrawer, setFocusAdminInDrawer] = useState(false);

  // Weather & Live Mode detection
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [isLiveMode, setIsLiveMode] = useState(false);

  // Real-Time Shared 12x12 Pixel Canvas + Live Presence + Floating Bursts
  const [canvas, setCanvas] = useState<string[]>(readPreviewCanvas);
  const [liveCount, setLiveCount] = useState<number>(1);
  const [liveConnected, setLiveConnected] = useState(false);
  const [burstParticles, setBurstParticles] = useState<BurstParticle[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  // Reaction Speed Duel & Top 5 Leaderboard
  const [scores, setScores] = useState<ReactionScoreEntry[]>([]);
  const [scoresMode, setScoresMode] = useState<'live' | 'preview'>('preview');
  const [isSavingScore, setIsSavingScore] = useState(false);

  // Cross-Device KV Check-Ins state
  const [checkins, setCheckins] = useState<CheckinsResponse | null>(null);
  const [isRefreshingCheckins, setIsRefreshingCheckins] = useState(false);
  const [isSubmittingCheckin, setIsSubmittingCheckin] = useState(false);

  // Admin Mode & Live Status
  const [adminPin, setAdminPin] = useState<string | null>(getInitialAdminPin);
  const [siteStatus, setSiteStatus] = useState('Available / Building');

  const isAdminUnlocked = Boolean(adminPin);
  const pwa = usePWAInstall();

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accentPref);
    try {
      localStorage.setItem(ACCENT_KEY, accentPref);
    } catch {
      // Ignore storage errors
    }
  }, [accentPref]);

  const spawnBurstParticles = useCallback((emoji: string, device?: string) => {
    const baseId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const baseX = 16 + Math.random() * 68;

    const batch: BurstParticle[] = Array.from({ length: 5 }, (_, idx) => ({
      id: `${baseId}-${idx}`,
      emoji,
      device: idx === 0 ? device : undefined,
      xPercent: Math.min(92, Math.max(8, baseX + (Math.random() - 0.5) * 26)),
      driftX: (Math.random() - 0.5) * 70,
      scale: idx === 0 ? 1.2 : 0.85 + Math.random() * 0.45,
      duration: 1.9 + Math.random() * 0.65,
    }));

    setBurstParticles((prev) => [...prev.slice(-20), ...batch]);

    window.setTimeout(() => {
      const ids = new Set(batch.map((p) => p.id));
      setBurstParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 2700);
  }, []);

  const handleRefreshCheckins = useCallback(async (showToast = false) => {
    setIsRefreshingCheckins(true);
    const data = await fetchCheckins();
    setCheckins(data);
    if (data.mode === 'live') {
      setIsLiveMode(true);
    }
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
    setIsSubmittingCheckin(false);

    if (!data.ok) {
      toast.error(data.error ?? 'Unable to check in right now.');
      return;
    }

    setCheckins(data);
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

  const handleSaveScore = useCallback(async (name: string, ms: number) => {
    setIsSavingScore(true);
    const res = await postReactionScore(name, ms);
    setIsSavingScore(false);

    if (!res.ok) {
      toast.error(res.error ?? 'Could not save score.');
      return false;
    }

    setScores(res.scores);
    setScoresMode(res.mode);

    if (res.isNewRecord) {
      toast.success(`🏆 New #1 Record · ${ms} ms`, {
        description: res.discordNotified
          ? 'Saved to KV and Discord notified'
          : 'Saved to leaderboard',
      });
    } else {
      toast.success(`Saved ${ms} ms to leaderboard`);
    }
    return true;
  }, []);

  // Initial load: Weather, Check-Ins, Scores, and Live Site Status
  useEffect(() => {
    void fetchWeather().then((res) => {
      setWeather(res);
      if (res.mode === 'live') setIsLiveMode(true);
    });
    void fetchReactionScores().then((res) => {
      setScores(res.scores);
      setScoresMode(res.mode);
      if (res.mode === 'live') setIsLiveMode(true);
    });
    void handleRefreshCheckins(false);
    void fetchSiteStatus().then((res) => {
      setSiteStatus(res.status);
      if (res.mode === 'live') setIsLiveMode(true);
    });
  }, [handleRefreshCheckins]);

  // Connect to Cloudflare Durable Objects WebSocket (/api/live) when Worker backend is active
  useEffect(() => {
    if (!isLiveMode) return;

    let closedByCleanup = false;
    let reconnectTimer: number | null = null;

    const connect = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live`;
      const socket = new WebSocket(wsUrl);
      wsRef.current = socket;

      socket.onopen = () => {
        setLiveConnected(true);
      };

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(String(event.data)) as {
            type?: string;
            count?: number;
            canvas?: unknown;
            index?: number;
            color?: string;
            emoji?: string;
            device?: string;
          };

          if (payload.type === 'init') {
            if (typeof payload.count === 'number') {
              setLiveCount(Math.max(1, payload.count));
            }
            if (
              Array.isArray(payload.canvas) &&
              payload.canvas.length === CANVAS_CELLS
            ) {
              setCanvas(
                payload.canvas.map((c) => (typeof c === 'string' ? c : ''))
              );
            }
          } else if (
            payload.type === 'presence' &&
            typeof payload.count === 'number'
          ) {
            setLiveCount(Math.max(1, payload.count));
          } else if (
            payload.type === 'pixel' &&
            typeof payload.index === 'number' &&
            payload.index >= 0 &&
            payload.index < CANVAS_CELLS
          ) {
            const nextColor = typeof payload.color === 'string' ? payload.color : '';
            setCanvas((prev) => {
              if (prev[payload.index!] === nextColor) return prev;
              const copy = prev.slice();
              copy[payload.index!] = nextColor;
              return copy;
            });
          } else if (payload.type === 'canvas_reset') {
            setCanvas(createEmptyCanvas());
          } else if (payload.type === 'burst' && payload.emoji) {
            spawnBurstParticles(payload.emoji, payload.device);
          }
        } catch {
          // Ignore malformed WebSocket frames
        }
      };

      socket.onclose = () => {
        setLiveConnected(false);
        wsRef.current = null;
        if (!closedByCleanup) {
          reconnectTimer = window.setTimeout(connect, 4000);
        }
      };

      socket.onerror = () => {
        socket.close();
      };
    };

    connect();

    return () => {
      closedByCleanup = true;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [isLiveMode, spawnBurstParticles]);

  // Paint a pixel locally (optimistic) and broadcast over WebSocket if connected
  const handlePaintCell = useCallback(
    (index: number, color: string) => {
      if (index < 0 || index >= CANVAS_CELLS) return;
      setCanvas((prev) => {
        if (prev[index] === color) return prev;
        const next = prev.slice();
        next[index] = color;
        if (!isLiveMode) {
          savePreviewCanvas(next);
        }
        return next;
      });

      const socket = wsRef.current;
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 'paint', index, color }));
      }
    },
    [isLiveMode]
  );

  // Send a live screen emoji burst over WebSocket (or spawn locally in preview)
  const handleSendBurst = useCallback(
    (emoji: BurstEmoji) => {
      const device = detectClientDevice();
      const socket = wsRef.current;
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 'burst', emoji, device }));
      } else {
        spawnBurstParticles(emoji, device);
      }
    },
    [spawnBurstParticles]
  );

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

  const handleOpenSettings = (focusAdmin = false) => {
    setFocusAdminInDrawer(focusAdmin);
    setSettingsOpen(true);
  };

  // Admin handlers
  const handleVerifyAdmin = async (pin: string) => {
    const res = await verifyAdminPin(pin);
    if (res.ok) {
      setAdminPin(pin);
      try {
        sessionStorage.setItem(ADMIN_PIN_SESSION_KEY, pin);
      } catch {
        // Ignore storage errors
      }
      toast.success(
        res.mode === 'live'
          ? 'Admin Mode unlocked'
          : 'Admin Mode unlocked (Preview Fallback)'
      );
    }
    return res;
  };

  const handleLockAdmin = () => {
    setAdminPin(null);
    try {
      sessionStorage.removeItem(ADMIN_PIN_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    toast.success('Admin Mode locked');
  };

  const handleUpdateStatus = async (status: string) => {
    if (!adminPin) return;
    const res = await updateAdminStatus(adminPin, status);
    if (res.ok) {
      setSiteStatus(res.status);
      toast.success('Live status updated', { description: res.status });
    } else {
      toast.error(res.error ?? 'Failed to update status');
    }
  };

  const handleClearCanvas = async () => {
    if (!adminPin) return;
    const res = await clearPixelCanvas(adminPin);
    if (res.ok) {
      setCanvas(createEmptyCanvas());
      toast.success('Shared pixel canvas cleared');
    } else {
      toast.error(res.error ?? 'Failed to clear pixel canvas');
    }
  };

  const handleClearScores = async () => {
    if (!adminPin) return;
    const res = await deleteReactionScores(adminPin);
    if (res.ok) {
      setScores([]);
      toast.success('Cleared reaction leaderboard');
    } else {
      toast.error(res.error ?? 'Failed to clear leaderboard');
    }
  };

  const handleDeleteCheckin = async (id?: string) => {
    if (!adminPin) return;
    const res = await deleteCheckins(adminPin, id);
    if (res.ok) {
      setCheckins(res);
      toast.success(id ? 'Check-in entry removed' : 'Cleared all check-ins');
    } else {
      toast.error(res.error ?? 'Failed to delete check-ins');
    }
  };

  const handleTestDiscord = async () => {
    if (!adminPin) return;
    const res = await testDiscordWebhook(adminPin);
    if (res.ok) {
      toast.success(
        res.mode === 'live'
          ? 'Discord test embed sent'
          : 'Discord test simulated (Preview Mode)'
      );
    } else {
      toast.error(res.error ?? 'Failed to send Discord test');
    }
  };

  const handleInstallPWA = async () => {
    const installed = await pwa.install();
    if (installed) {
      toast.success('App installed to your device');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#09090B] text-[#FAFAFA] selection:bg-white selection:text-[#09090B]">
        <Navbar
          weather={weather}
          liveCount={liveCount}
          liveConnected={liveConnected}
          siteStatus={siteStatus}
          isAdminUnlocked={isAdminUnlocked}
          onOpenCommandPalette={() => setCommandOpen(true)}
          onOpenSettings={() => handleOpenSettings(false)}
        />

        {/* Floating Live Screen Burst Particles Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        >
          <AnimatePresence>
            {burstParticles.map((p) => (
              <motion.div
                key={p.id}
                initial={{
                  opacity: 0,
                  y: '92vh',
                  x: 0,
                  scale: 0.6,
                }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  y: ['92vh', '58vh', '28vh', '6vh'],
                  x: p.driftX,
                  scale: [0.7, p.scale, p.scale, 0.85],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: p.duration, ease: 'easeOut' }}
                style={{ left: `${p.xPercent}%` }}
                className="absolute top-0 flex -translate-x-1/2 flex-col items-center gap-1"
              >
                <span className="text-2xl sm:text-3xl drop-shadow-lg">
                  {p.emoji}
                </span>
                {p.device && (
                  <span className="rounded-full border border-white/[0.14] bg-[#111113]/90 px-2 py-0.5 font-mono text-[10px] text-[#FAFAFA] shadow-md backdrop-blur-xs whitespace-nowrap">
                    {p.device}
                  </span>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <main className="flex-1">
          <HeroSection
            siteStatus={siteStatus}
            onOpenCommandPalette={() => setCommandOpen(true)}
          />

          <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 sm:pb-24">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
              <PixelCanvasCard
                canvas={canvas}
                liveConnected={liveConnected}
                liveCount={liveCount}
                onPaintCell={handlePaintCell}
                onSendBurst={handleSendBurst}
              />

              <ReactionDuelCard
                scores={scores}
                mode={scoresMode}
                isSavingScore={isSavingScore}
                onSaveScore={handleSaveScore}
              />

              <BeatSequencerCard />

              <CheckinCard
                checkins={checkins}
                isRefreshing={isRefreshingCheckins}
                isSubmitting={isSubmittingCheckin}
                isAdminUnlocked={isAdminUnlocked}
                onRefresh={() => void handleRefreshCheckins(true)}
                onSubmitCheckin={handleSubmitCheckin}
                onDeleteCheckin={(id) => handleDeleteCheckin(id)}
              />
            </div>
          </section>
        </main>

        <Footer />

        <SettingsDrawer
          open={settingsOpen}
          onOpenChange={setSettingsOpen}
          focusAdminSection={focusAdminInDrawer}
          accentPref={accentPref}
          onChangeAccent={setAccentPref}
          canInstallPWA={pwa.canInstall}
          isPWAInstalled={pwa.isInstalled}
          isIOS={pwa.isIOS}
          onInstallPWA={handleInstallPWA}
          siteStatus={siteStatus}
          totalCheckins={checkins?.totalCount ?? 0}
          isLiveMode={isLiveMode}
          isAdminUnlocked={isAdminUnlocked}
          onVerifyPin={handleVerifyAdmin}
          onLockAdmin={handleLockAdmin}
          onUpdateStatus={handleUpdateStatus}
          onClearCanvas={handleClearCanvas}
          onClearScores={handleClearScores}
          onClearCheckins={() => handleDeleteCheckin()}
          onTestDiscord={handleTestDiscord}
        />

        <CommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          isAdminUnlocked={isAdminUnlocked}
          canInstallPWA={pwa.canInstall}
          onCheckInDevice={() => handleSubmitCheckin('Checked in via ⌘K')}
          onSendBurst={handleSendBurst}
          onOpenSettings={handleOpenSettings}
          onInstallPWA={handleInstallPWA}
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
