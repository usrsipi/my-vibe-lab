/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { AdminPinModal } from './components/AdminPinModal';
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
  ShortLink,
  createShortLink,
  deleteCheckins,
  deleteShortLink,
  detectClientDevice,
  fetchCheckins,
  fetchEdgeTelemetry,
  fetchShortLinks,
  fetchSiteStatus,
  generateBackendIdea,
  postCheckin,
  testDiscordWebhook,
  updateAdminStatus,
  verifyAdminPin,
} from './lib/api';

const ACCENT_KEY = 'sv-accent-pref';
const ADMIN_PIN_SESSION_KEY = 'sv-admin-pin';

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

  // Live Edge Telemetry state
  const [edgeStatus, setEdgeStatus] = useState<EdgeTelemetryResponse | null>(null);
  const [pingHistory, setPingHistory] = useState<number[]>([]);
  const [isPinging, setIsPinging] = useState(false);

  // Real-Time Durable Object WebSocket state
  const [liveCount, setLiveCount] = useState<number>(1);
  const [liveConnected, setLiveConnected] = useState(false);
  const [lastPulse, setLastPulse] = useState<{ device: string; at: string } | null>(null);
  const [pulseBanner, setPulseBanner] = useState<{ id: number; device: string } | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Backend Idea Forge state
  const [ideaCategory, setIdeaCategory] = useState<IdeaCategory>('SaaS');
  const [currentIdea, setCurrentIdea] = useState<IdeaApiResponse | null>(null);
  const [isGeneratingIdea, setIsGeneratingIdea] = useState(false);

  // Cross-Device KV Check-Ins state
  const [checkins, setCheckins] = useState<CheckinsResponse | null>(null);
  const [isRefreshingCheckins, setIsRefreshingCheckins] = useState(false);
  const [isSubmittingCheckin, setIsSubmittingCheckin] = useState(false);

  // Admin Mode & Live Status & Short Links
  const [adminPin, setAdminPin] = useState<string | null>(getInitialAdminPin);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [siteStatus, setSiteStatus] = useState('Available / Building');
  const [shortLinks, setShortLinks] = useState<ShortLink[]>([]);

  const isAdminUnlocked = Boolean(adminPin);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accentPref);
    try {
      localStorage.setItem(ACCENT_KEY, accentPref);
    } catch {
      // Ignore storage errors
    }
  }, [accentPref]);

  const showPulseRipple = useCallback((device: string, at: string) => {
    setLastPulse({ device, at });
    const id = Date.now();
    setPulseBanner({ id, device });
    toast(`⚡ Live Pulse from ${device}`, {
      description: 'Broadcast in real time via Durable Objects',
    });
    window.setTimeout(() => {
      setPulseBanner((prev) => (prev?.id === id ? null : prev));
    }, 2600);
  }, []);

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

  // Initial load for Edge Telemetry, Idea Forge, KV Check-Ins, Status, and Short Links
  useEffect(() => {
    void handlePingEdge(false);
    void handleGenerateIdea('SaaS', false);
    void handleRefreshCheckins(false);
    void fetchSiteStatus().then((res) => setSiteStatus(res.status));
    void fetchShortLinks().then((res) => setShortLinks(res.links));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Connect to Cloudflare Durable Objects WebSocket (/api/live) when running on Workers
  useEffect(() => {
    if (!edgeStatus || edgeStatus.mode !== 'live') {
      return;
    }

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
            device?: string;
            at?: string;
          };
          if (payload.type === 'presence' && typeof payload.count === 'number') {
            setLiveCount(Math.max(1, payload.count));
          } else if (payload.type === 'pulse' && payload.device) {
            showPulseRipple(payload.device, payload.at ?? new Date().toISOString());
          }
        } catch {
          // Ignore invalid socket frames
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
  }, [edgeStatus?.mode, showPulseRipple]);

  const handleSendPulse = useCallback(() => {
    const device = detectClientDevice();
    const socket = wsRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'pulse', device }));
    } else {
      showPulseRipple(device, new Date().toISOString());
    }
  }, [showPulseRipple]);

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

  // Admin Mode handlers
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
      window.setTimeout(() => {
        document.querySelector('#admin-panel')?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 150);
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

  const handleOpenAdminOrScroll = () => {
    if (isAdminUnlocked) {
      document.querySelector('#admin-panel')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    } else {
      setAdminModalOpen(true);
    }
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

  const handleCreateLink = async (slug: string, url: string) => {
    if (!adminPin) return false;
    const res = await createShortLink(adminPin, slug, url);
    if (res.ok) {
      setShortLinks(res.links);
      toast.success(`Saved /go/${slug}`);
      return true;
    }
    toast.error(res.error ?? 'Failed to create short link');
    return false;
  };

  const handleDeleteLink = async (slug: string) => {
    if (!adminPin) return;
    const res = await deleteShortLink(adminPin, slug);
    if (res.ok) {
      setShortLinks(res.links);
      toast.success(`Removed /go/${slug}`);
    } else {
      toast.error(res.error ?? 'Failed to remove link');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#09090B] text-[#FAFAFA] selection:bg-white selection:text-[#09090B]">
        <Navbar
          edgeStatus={edgeStatus}
          liveCount={liveCount}
          liveConnected={liveConnected}
          siteStatus={siteStatus}
          isAdminUnlocked={isAdminUnlocked}
          onOpenCommandPalette={() => setCommandOpen(true)}
          onClickAdmin={handleOpenAdminOrScroll}
        />

        {/* Real-Time Floating Pulse Banner */}
        <AnimatePresence>
          {pulseBanner && (
            <motion.div
              key={pulseBanner.id}
              initial={{ opacity: 0, y: -12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.95 }}
              transition={{ duration: 0.22 }}
              className="pointer-events-none fixed top-16 left-1/2 z-50 -translate-x-1/2"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-[#111113]/95 px-4 py-1.5 font-mono text-xs text-emerald-300 shadow-2xl backdrop-blur-md">
                <Zap className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Live pulse from {pulseBanner.device}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="flex-1">
          <HeroSection onOpenCommandPalette={() => setCommandOpen(true)} />
          <BentoShowcase
            edgeStatus={edgeStatus}
            pingHistory={pingHistory}
            isPinging={isPinging}
            onPingEdge={() => handlePingEdge(true)}
            liveCount={liveCount}
            liveConnected={liveConnected}
            lastPulse={lastPulse}
            onSendPulse={handleSendPulse}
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
            shortLinks={shortLinks}
            isAdminUnlocked={isAdminUnlocked}
            siteStatus={siteStatus}
            onUpdateStatus={handleUpdateStatus}
            onTestDiscord={handleTestDiscord}
            onDeleteCheckin={handleDeleteCheckin}
            onCreateLink={handleCreateLink}
            onDeleteLink={handleDeleteLink}
            onLockAdmin={handleLockAdmin}
          />
        </main>

        <Footer />

        <CommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          isAdminUnlocked={isAdminUnlocked}
          onPingEdge={() => handlePingEdge(true)}
          onSendPulse={handleSendPulse}
          onForgeIdea={() => handleGenerateIdea(ideaCategory, true)}
          onCheckInDevice={() => handleSubmitCheckin('Checked in via ⌘K')}
          onOpenAdmin={handleOpenAdminOrScroll}
          onChangeAccent={setAccentPref}
        />

        <AdminPinModal
          open={adminModalOpen}
          onOpenChange={setAdminModalOpen}
          onVerifyPin={handleVerifyAdmin}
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
