import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BellRing,
  Check,
  Copy,
  Database,
  ExternalLink,
  Laptop,
  Link2,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ACCENT_OPTIONS,
  AccentPreference,
  FEATURED_EXPERIMENTS,
  FeaturedExperiment,
  IDEA_CATEGORIES,
  IdeaCategory,
  PROFILE_LINKS,
  STACK_ITEMS,
} from '../data/portfolioData';
import {
  CheckinsResponse,
  EdgeTelemetryResponse,
  IdeaApiResponse,
  ShortLink,
} from '../lib/api';
import { cn } from '../lib/utils';

interface BentoShowcaseProps {
  edgeStatus: EdgeTelemetryResponse | null;
  pingHistory: number[];
  isPinging: boolean;
  onPingEdge: () => Promise<void>;
  liveCount: number;
  liveConnected: boolean;
  lastPulse: { device: string; at: string } | null;
  onSendPulse: () => void;
  ideaCategory: IdeaCategory;
  onSelectIdeaCategory: (cat: IdeaCategory) => void;
  currentIdea: IdeaApiResponse | null;
  isGeneratingIdea: boolean;
  onGenerateIdea: (cat?: IdeaCategory) => Promise<void>;
  accentPref: AccentPreference;
  onChangeAccent: (pref: AccentPreference) => void;
  checkins: CheckinsResponse | null;
  isRefreshingCheckins: boolean;
  isSubmittingCheckin: boolean;
  onRefreshCheckins: () => Promise<void>;
  onSubmitCheckin: (note: string) => Promise<void>;
  shortLinks: ShortLink[];
  isAdminUnlocked: boolean;
  siteStatus: string;
  onUpdateStatus: (status: string) => Promise<void>;
  onTestDiscord: () => Promise<void>;
  onDeleteCheckin: (id?: string) => Promise<void>;
  onCreateLink: (slug: string, url: string) => Promise<boolean>;
  onDeleteLink: (slug: string) => Promise<void>;
  onLockAdmin: () => void;
}

const STATUS_PRESETS = [
  'Available / Building',
  'Shipping v2',
  'Deep Focus',
  'Offline',
];

function formatRelativeTime(isoTimestamp: string, nowMs: number): string {
  const then = Date.parse(isoTimestamp);
  if (Number.isNaN(then)) return 'just now';
  const diffSec = Math.max(0, Math.floor((nowMs - then) / 1000));
  if (diffSec < 10) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

function isMobileDeviceLabel(device: string): boolean {
  return /iphone|android phone|ipad|tablet|mobile/i.test(device);
}

export function BentoShowcase({
  edgeStatus,
  pingHistory,
  isPinging,
  onPingEdge,
  liveCount,
  liveConnected,
  lastPulse,
  onSendPulse,
  ideaCategory,
  onSelectIdeaCategory,
  currentIdea,
  isGeneratingIdea,
  onGenerateIdea,
  accentPref,
  onChangeAccent,
  checkins,
  isRefreshingCheckins,
  isSubmittingCheckin,
  onRefreshCheckins,
  onSubmitCheckin,
  shortLinks,
  isAdminUnlocked,
  siteStatus,
  onUpdateStatus,
  onTestDiscord,
  onDeleteCheckin,
  onCreateLink,
  onDeleteLink,
  onLockAdmin,
}: BentoShowcaseProps) {
  const [selectedExperiment, setSelectedExperiment] =
    useState<FeaturedExperiment | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [checkinNote, setCheckinNote] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Admin panel local inputs
  const [statusInput, setStatusInput] = useState(siteStatus);
  const [linkSlug, setLinkSlug] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingLink, setSavingLink] = useState(false);

  useEffect(() => {
    setStatusInput(siteStatus);
  }, [siteStatus]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selectedExperiment) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedExperiment(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedExperiment]);

  const maxPing = Math.max(40, ...pingHistory);

  const handleCopySpec = async () => {
    if (!currentIdea) return;
    const text = `[${currentIdea.id}] ${currentIdea.title} (${currentIdea.category} · ${currentIdea.difficulty})\n${currentIdea.summary}\nStack: ${currentIdea.stack.join(', ')}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied spec to clipboard', {
        description: currentIdea.title,
      });
    } catch {
      toast.error('Unable to access clipboard');
    }
  };

  const handleCopyLink = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedEmail(true);
      toast.success(`${label} copied`, { description: value });
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      toast.error('Unable to access clipboard');
    }
  };

  const handleCopyShortUrl = async (slug: string) => {
    const fullUrl = `${window.location.origin}/go/${slug}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      toast.success(`Copied /go/${slug}`, { description: fullUrl });
    } catch {
      toast.error('Unable to access clipboard');
    }
  };

  const handleIdeaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void onGenerateIdea(ideaCategory);
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusInput.trim()) return;
    setSavingStatus(true);
    await onUpdateStatus(statusInput.trim());
    setSavingStatus(false);
  };

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkSlug.trim() || !linkUrl.trim()) return;
    setSavingLink(true);
    const ok = await onCreateLink(linkSlug.trim(), linkUrl.trim());
    setSavingLink(false);
    if (ok) {
      setLinkSlug('');
      setLinkUrl('');
    }
  };

  return (
    <section
      id="bento-grid"
      aria-label="Engineering Workbench"
      className="mx-auto max-w-5xl px-4 pb-20 sm:px-6"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Card 1 (Wide): Live Edge Telemetry + Real-Time Pulse */}
        <div
          id="edge-telemetry"
          className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111113] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--accent-dot)' }}
                />
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                  Live Edge Telemetry · {liveCount} Live
                </span>
              </div>
              <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-[#FAFAFA]">
                {edgeStatus
                  ? `${edgeStatus.colo} · ${edgeStatus.city}, ${edgeStatus.country}`
                  : 'Resolving nearest edge node…'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={onSendPulse}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 text-xs font-medium text-emerald-300 transition-colors hover:border-emerald-500/50 hover:bg-emerald-500/15 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Send Live Pulse ⚡</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={isPinging}
                onClick={() => void onPingEdge()}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.1] bg-[#09090B] px-3 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.2] hover:bg-white/[0.04] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
              >
                {isPinging ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#A1A1AA]" aria-hidden="true" />
                ) : (
                  <Activity className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                )}
                <span>Ping Edge API</span>
              </motion.button>
            </div>
          </div>

          {/* Telemetry Readout Grid */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/[0.06] bg-[#09090B] p-3">
              <p className="font-mono text-[10px] text-[#A1A1AA]">COLO</p>
              <p className="mt-1 font-mono text-sm font-medium tabular-nums text-[#FAFAFA]">
                {edgeStatus?.colo ?? '—'}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#09090B] p-3">
              <p className="font-mono text-[10px] text-[#A1A1AA]">LATENCY</p>
              <p className="mt-1 font-mono text-sm font-medium tabular-nums text-[#FAFAFA]">
                {edgeStatus ? `${edgeStatus.latencyMs}ms` : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#09090B] p-3">
              <p className="font-mono text-[10px] text-[#A1A1AA]">WEBSOCKET</p>
              <p className="mt-1 font-mono text-xs font-medium text-[#FAFAFA]">
                {liveConnected ? 'DO Connected' : 'Preview Mode'}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#09090B] p-3">
              <p className="font-mono text-[10px] text-[#A1A1AA]">TIMEZONE</p>
              <p className="mt-1 truncate font-mono text-xs font-medium text-[#FAFAFA]">
                {edgeStatus?.timezone ?? '—'}
              </p>
            </div>
          </div>

          {/* Live Pulse Readout + Sparkline Bars */}
          <div className="mt-5 flex flex-col gap-3 border-t border-white/[0.08] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="font-mono text-[11px] text-[#A1A1AA]">
                Runtime:{' '}
                <span className="text-[#FAFAFA]">
                  {edgeStatus?.runtime ?? 'Checking endpoint…'}
                </span>
              </p>
              <p className="font-mono text-[11px] tabular-nums text-zinc-500">
                {lastPulse
                  ? `Last Pulse: ${lastPulse.device} (${formatRelativeTime(lastPulse.at, nowMs)})`
                  : edgeStatus
                    ? `Server Time: ${new Date(edgeStatus.serverTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}`
                    : 'Awaiting response'}
              </p>
            </div>

            {/* Latency Sparkline Bars */}
            <div
              aria-label="Recent edge ping latency bars"
              className="flex h-10 items-end gap-1.5 rounded-lg border border-white/[0.06] bg-[#09090B] px-2.5 py-1.5"
            >
              {Array.from({ length: 10 }).map((_, idx) => {
                const offset = idx - (10 - pingHistory.length);
                const val = offset >= 0 ? pingHistory[offset] : null;
                const heightPct =
                  val !== null ? Math.max(18, Math.min(100, (val / maxPing) * 100)) : 14;
                const isLatest = offset === pingHistory.length - 1;
                return (
                  <div
                    key={idx}
                    title={val !== null ? `${val}ms` : 'No sample'}
                    className="w-2 rounded-xs transition-all duration-200"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor:
                        val === null
                          ? 'rgba(255,255,255,0.08)'
                          : isLatest
                            ? 'var(--accent-dot)'
                            : 'rgba(255,255,255,0.28)',
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Card 2: Featured Work / Experiments (Linear Issue Rows) */}
        <div
          id="experiments"
          className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111113] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/[0.08]">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                Featured Work
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#FAFAFA]">
                Experiments &amp; Systems
              </h2>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#A1A1AA]">
              0{FEATURED_EXPERIMENTS.length}
            </span>
          </div>

          <div className="divide-y divide-white/[0.06] my-1">
            {FEATURED_EXPERIMENTS.map((exp) => (
              <button
                key={exp.id}
                type="button"
                onClick={() => setSelectedExperiment(exp)}
                className="group flex w-full items-center justify-between gap-3 py-3 px-2 -mx-2 rounded-lg text-left transition-colors hover:bg-white/[0.03] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
              >
                <div className="min-w-0 flex items-center gap-3">
                  <span className="font-mono text-[11px] text-zinc-500 shrink-0">
                    {exp.key}
                  </span>
                  <span className="truncate text-sm font-medium text-[#FAFAFA] group-hover:text-white">
                    {exp.title}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="hidden sm:inline font-mono text-[11px] text-[#A1A1AA]">
                    {exp.tag}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                    {exp.year}
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FAFAFA]"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))}
          </div>

          <p className="pt-3 border-t border-white/[0.08] font-mono text-[11px] text-zinc-500">
            Select any row to inspect architecture notes.
          </p>
        </div>

        {/* Card 3: Interactive Backend Idea Forge (POST /api/idea) */}
        <div
          id="idea-forge"
          className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111113] p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                Backend Idea Forge · POST /api/idea
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#FAFAFA]">
                Generate Structured Project Spec
              </h2>
            </div>

            <form onSubmit={handleIdeaSubmit} className="flex items-center gap-2">
              <button
                type="submit"
                disabled={isGeneratingIdea}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#FAFAFA] px-3.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-zinc-200 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
              >
                {isGeneratingIdea ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{isGeneratingIdea ? 'Generating…' : 'Generate Spec'}</span>
              </button>
            </form>
          </div>

          {/* Category Pills */}
          <div
            role="radiogroup"
            aria-label="Select idea category"
            className="mt-4 flex flex-wrap items-center gap-2"
          >
            {IDEA_CATEGORIES.map((category) => {
              const active = ideaCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectIdeaCategory(category)}
                  className={cn(
                    'h-8 rounded-lg border px-3 font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]',
                    active
                      ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[#FAFAFA]'
                      : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#FAFAFA]'
                  )}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Structured Spec Response Panel */}
          <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#09090B] p-4 sm:p-5">
            <AnimatePresence mode="wait">
              {currentIdea ? (
                <motion.div
                  key={`${currentIdea.id}-${currentIdea.generatedAt}`}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-[#A1A1AA]">
                      <span className="text-[var(--accent-text)]">{currentIdea.id}</span>
                      <span>·</span>
                      <span>{currentIdea.category}</span>
                      <span>·</span>
                      <span>Complexity: {currentIdea.difficulty}</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopySpec}
                      className="inline-flex h-7 items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#111113] px-2 font-mono text-[11px] text-[#A1A1AA] transition-colors hover:border-white/[0.18] hover:text-[#FAFAFA] cursor-pointer"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy</span>
                    </button>
                  </div>

                  <h3 className="text-base font-semibold tracking-tight text-[#FAFAFA]">
                    {currentIdea.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#A1A1AA]">
                    {currentIdea.summary}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 font-mono text-[11px] text-zinc-500">
                    <span>{currentIdea.stack.join(' · ')}</span>
                    <span>
                      {currentIdea.mode === 'live' ? 'Worker API' : 'Preview Fallback'}
                    </span>
                  </div>
                </motion.div>
              ) : (
                <p className="font-mono text-xs text-[#A1A1AA]">
                  Loading spec from /api/idea…
                </p>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Card 4: Stack & Links + Accent Preference */}
        <div
          id="stack-links"
          className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111113] p-5 sm:p-6"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
              Stack &amp; Links
            </p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#FAFAFA]">
              Core Toolkit
            </h2>

            <div className="mt-4 divide-y divide-white/[0.06]">
              {STACK_ITEMS.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <span className="font-medium text-[#FAFAFA]">{item.name}</span>
                  <span className="font-mono text-[11px] text-[#A1A1AA]">{item.detail}</span>
                </div>
              ))}
            </div>

            {/* Minimalist Links */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {PROFILE_LINKS.map((link) =>
                link.copyValue ? (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => void handleCopyLink(link.copyValue!, link.label)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#09090B] px-3 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#FAFAFA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
                  >
                    {copiedEmail ? (
                      <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{link.label}</span>
                  </button>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#09090B] px-3 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )
              )}
            </div>
          </div>

          {/* Subtle Accent Preference */}
          <div className="mt-5 border-t border-white/[0.08] pt-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] text-[#A1A1AA]">
                Accent Preference
              </span>
              <div
                role="radiogroup"
                aria-label="Accent preference"
                className="flex items-center gap-1.5"
              >
                {ACCENT_OPTIONS.map((opt) => {
                  const active = accentPref === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onChangeAccent(opt.id)}
                      className={cn(
                        'inline-flex h-7 items-center gap-1.5 rounded-md border px-2 font-mono text-[11px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]',
                        active
                          ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[#FAFAFA]'
                          : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA] hover:text-[#FAFAFA]'
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: opt.swatch }}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Card 5 (Full Width): Live Cross-Device Check-In (Workers KV + Live Logs) */}
        <div
          id="device-checkins"
          className="lg:col-span-12 rounded-2xl border border-white/[0.08] bg-[#111113] p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left column */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-5 lg:border-r lg:border-white/[0.08] lg:pr-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                    Cross-Device KV · /api/checkin
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#09090B] px-2.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        checkins?.kvConnected ? 'bg-emerald-400' : 'bg-amber-400'
                      )}
                    />
                    <Database className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>
                      {checkins?.kvConnected
                        ? 'KV Connected'
                        : checkins?.mode === 'preview'
                          ? 'Preview Fallback'
                          : 'KV Unbound'}
                    </span>
                  </span>
                </div>

                <div className="mt-3 flex items-baseline gap-3">
                  <span className="font-mono text-3xl font-semibold tabular-nums tracking-tight text-[#FAFAFA]">
                    {checkins ? String(checkins.totalCount).padStart(2, '0') : '00'}
                  </span>
                  <span className="text-xs text-[#A1A1AA]">
                    Total Saved Check-Ins
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                  Tap from your phone or Chromebook to persist a live edge record to
                  Cloudflare KV and emit a structured Workers Log entry.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void onSubmitCheckin(checkinNote).then(() => setCheckinNote(''));
                }}
                className="space-y-3"
              >
                <div>
                  <label htmlFor="checkin-note-input" className="sr-only">
                    Optional device check-in note
                  </label>
                  <input
                    id="checkin-note-input"
                    type="text"
                    maxLength={120}
                    value={checkinNote}
                    onChange={(e) => setCheckinNote(e.target.value)}
                    placeholder="Optional note (e.g. Hello from my phone!)"
                    className="h-9 w-full rounded-lg border border-white/[0.08] bg-[#09090B] px-3 text-xs text-[#FAFAFA] placeholder:text-zinc-500 focus:border-[var(--accent-ring)] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    disabled={isSubmittingCheckin}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-[#FAFAFA] px-3.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-zinc-200 disabled:opacity-60 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
                  >
                    {isSubmittingCheckin ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {isSubmittingCheckin ? 'Saving to KV…' : 'Check In Device'}
                    </span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    disabled={isRefreshingCheckins}
                    onClick={() => void onRefreshCheckins()}
                    aria-label="Refresh recent device check-ins"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#09090B] px-3 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-white/[0.18] hover:text-[#FAFAFA] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
                  >
                    <RefreshCw
                      className={cn(
                        'h-3.5 w-3.5',
                        isRefreshingCheckins && 'animate-spin'
                      )}
                      aria-hidden="true"
                    />
                    <span>Refresh</span>
                  </motion.button>
                </div>
              </form>
            </div>

            {/* Right column: Linear-style Recent Check-Ins Feed */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                <h2 className="text-sm font-semibold tracking-tight text-[#FAFAFA]">
                  Recent Cross-Device Activity
                </h2>
                <span className="font-mono text-[11px] text-zinc-500">
                  Auto-sync · 60s
                </span>
              </div>

              {checkins && checkins.recent.length > 0 ? (
                <div className="divide-y divide-white/[0.06] max-h-[260px] overflow-y-auto pr-1">
                  <AnimatePresence initial={false}>
                    {checkins.recent.map((entry) => {
                      const mobile = isMobileDeviceLabel(entry.device);
                      return (
                        <motion.div
                          key={entry.id}
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.18 }}
                          className="flex items-center justify-between gap-3 py-2.5 text-xs"
                        >
                          <div className="min-w-0 flex items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#09090B] text-[#A1A1AA]">
                              {mobile ? (
                                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </span>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-medium text-[#FAFAFA]">
                                  {entry.device}
                                </span>
                                <span className="text-zinc-600">·</span>
                                <span className="font-mono text-[11px] text-[#A1A1AA]">
                                  {entry.city}, {entry.country}
                                </span>
                                <span className="text-zinc-600">·</span>
                                <span className="font-mono text-[10px] text-zinc-500">
                                  {entry.colo}
                                </span>
                              </div>
                              {entry.note && (
                                <p className="mt-0.5 truncate text-xs text-zinc-400">
                                  “{entry.note}”
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                              {formatRelativeTime(entry.timestamp, nowMs)}
                            </span>
                            {isAdminUnlocked && (
                              <button
                                type="button"
                                onClick={() => void onDeleteCheckin(entry.id)}
                                aria-label={`Delete check-in from ${entry.device}`}
                                className="flex h-6 w-6 items-center justify-center rounded border border-white/[0.08] bg-[#09090B] text-zinc-500 transition-colors hover:border-rose-500/40 hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-[#09090B]/60 py-10 px-4 text-center mt-3">
                  <p className="text-xs font-medium text-[#FAFAFA]">
                    No device check-ins recorded yet
                  </p>
                  <p className="mt-1 text-xs text-[#A1A1AA]">
                    Click “Check In Device” to write the first entry to Cloudflare KV.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Card 6: Short Links Directory (/go/*) */}
        <div
          id="short-links"
          className="lg:col-span-12 rounded-2xl border border-white/[0.08] bg-[#111113] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                Edge Redirects · GET /go/:slug
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#FAFAFA]">
                Short Links &amp; Click Tracker
              </h2>
            </div>

            <span className="font-mono text-xs text-zinc-500">
              {shortLinks.length} {shortLinks.length === 1 ? 'link' : 'links'}
            </span>
          </div>

          {shortLinks.length > 0 ? (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {shortLinks.map((item) => (
                <div
                  key={item.slug}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#09090B] p-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={`/go/${item.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-sm font-medium text-[#FAFAFA] hover:text-[var(--accent-text)] truncate"
                      >
                        <Link2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                        <span className="truncate">/go/{item.slug}</span>
                      </a>
                      <span className="font-mono text-[11px] tabular-nums text-[#A1A1AA] shrink-0">
                        {item.clicks} {item.clicks === 1 ? 'click' : 'clicks'}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate font-mono text-[11px] text-zinc-500">
                      {item.url}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
                    <button
                      type="button"
                      onClick={() => void handleCopyShortUrl(item.slug)}
                      className="inline-flex h-7 items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#111113] px-2.5 font-mono text-[11px] text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#FAFAFA] cursor-pointer"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy URL</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={`/go/${item.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open /go/${item.slug}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.08] bg-[#111113] text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
                      >
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      {isAdminUnlocked && (
                        <button
                          type="button"
                          onClick={() => void onDeleteLink(item.slug)}
                          aria-label={`Delete /go/${item.slug}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.08] bg-[#111113] text-zinc-500 transition-colors hover:border-rose-500/40 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-white/[0.08] bg-[#09090B]/60 py-8 px-4 text-center">
              <p className="text-xs font-medium text-[#FAFAFA]">
                No short links published yet
              </p>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Unlock Admin Mode via the lock icon in the navbar to create /go/* links.
              </p>
            </div>
          )}
        </div>

        {/* Secret Admin Control Panel (Visible only when unlocked via ADMIN_PIN) */}
        <AnimatePresence>
          {isAdminUnlocked && (
            <motion.div
              id="admin-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-12 rounded-2xl border border-[var(--accent-soft-border)] bg-[#111113] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-text)]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-base font-semibold tracking-tight text-[#FAFAFA]">
                      Admin Control Panel
                    </h2>
                    <p className="font-mono text-[11px] text-[#A1A1AA]">
                      Session unlocked · Manage status, Discord alerts, KV logs, and /go/* links
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onLockAdmin}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#09090B] px-3 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#FAFAFA] cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lock Admin</span>
                </button>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
                {/* 1. Update Live Navbar Status */}
                <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-4 space-y-3">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                    Live Navbar Status
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {STATUS_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => void onUpdateStatus(preset)}
                        className={cn(
                          'rounded-md border px-2 py-1 font-mono text-[10px] transition-colors cursor-pointer',
                          siteStatus === preset
                            ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[#FAFAFA]'
                            : 'border-white/[0.08] bg-[#111113] text-[#A1A1AA] hover:text-[#FAFAFA]'
                        )}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                  <form onSubmit={(e) => void handleStatusSubmit(e)} className="flex gap-2">
                    <input
                      type="text"
                      maxLength={48}
                      value={statusInput}
                      onChange={(e) => setStatusInput(e.target.value)}
                      placeholder="Custom status…"
                      className="h-8 flex-1 rounded-lg border border-white/[0.08] bg-[#111113] px-2.5 text-xs text-[#FAFAFA] focus:border-[var(--accent-ring)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={savingStatus}
                      className="h-8 rounded-lg bg-[#FAFAFA] px-3 text-xs font-medium text-[#09090B] hover:bg-zinc-200 disabled:opacity-50 cursor-pointer"
                    >
                      Save
                    </button>
                  </form>
                </div>

                {/* 2. Create Short Link */}
                <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-4 space-y-3">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                    Create /go/* Short Link
                  </p>
                  <form onSubmit={(e) => void handleLinkSubmit(e)} className="space-y-2">
                    <div className="flex items-center rounded-lg border border-white/[0.08] bg-[#111113] px-2.5">
                      <span className="font-mono text-xs text-zinc-500">/go/</span>
                      <input
                        type="text"
                        value={linkSlug}
                        onChange={(e) => setLinkSlug(e.target.value)}
                        placeholder="github"
                        className="h-8 w-full bg-transparent pl-1 font-mono text-xs text-[#FAFAFA] focus:outline-none"
                      />
                    </div>
                    <input
                      type="url"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://github.com/..."
                      className="h-8 w-full rounded-lg border border-white/[0.08] bg-[#111113] px-2.5 font-mono text-xs text-[#FAFAFA] focus:border-[var(--accent-ring)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={savingLink || !linkSlug.trim() || !linkUrl.trim()}
                      className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-[#FAFAFA] px-3 text-xs font-medium text-[#09090B] hover:bg-zinc-200 disabled:opacity-50 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{savingLink ? 'Saving…' : 'Create Short Link'}</span>
                    </button>
                  </form>
                </div>

                {/* 3. Webhook & KV Moderation */}
                <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-4 flex flex-col justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                      System Actions
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Trigger a live Discord test embed or wipe all stored KV check-ins.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => void onTestDiscord()}
                      className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111113] px-3 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.2] cursor-pointer"
                    >
                      <BellRing className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                      <span>Test Discord Alert</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void onDeleteCheckin()}
                      className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Clear All Check-Ins</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Experiment Detail Modal */}
      <AnimatePresence>
        {selectedExperiment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="exp-modal-title"
            onClick={() => setSelectedExperiment(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-white/[0.1] bg-[#111113] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-[#A1A1AA]">
                    {selectedExperiment.key} · {selectedExperiment.tag} ·{' '}
                    {selectedExperiment.year}
                  </p>
                  <h3
                    id="exp-modal-title"
                    className="mt-1.5 text-xl font-semibold tracking-tight text-[#FAFAFA]"
                  >
                    {selectedExperiment.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedExperiment(null)}
                  aria-label="Close experiment preview"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#09090B] text-[#A1A1AA] transition-colors hover:text-[#FAFAFA] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
                {selectedExperiment.summary}
              </p>

              <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#09090B] p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Implementation Note
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
                  {selectedExperiment.notes}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4 font-mono text-xs text-[#A1A1AA]">
                <span>{selectedExperiment.stack.join(' · ')}</span>
                <button
                  type="button"
                  onClick={() => {
                    toast.success(`Copied ${selectedExperiment.key} summary`);
                    void navigator.clipboard?.writeText(
                      `${selectedExperiment.key} — ${selectedExperiment.title}: ${selectedExperiment.summary}`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 text-[#FAFAFA] hover:underline cursor-pointer"
                >
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
