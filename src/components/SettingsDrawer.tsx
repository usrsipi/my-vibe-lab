import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Check,
  Copy,
  Download,
  Eraser,
  Lock,
  Palette,
  Radio,
  Share,
  Trash2,
  Trophy,
  Unlock,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ACCENT_OPTIONS,
  AccentPreference,
  PROFILE,
  STATUS_PRESETS,
} from '../types/hub';

interface SettingsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  focusAdminSection: boolean;
  accentPref: AccentPreference;
  onChangeAccent: (accent: AccentPreference) => void;
  canInstallPWA: boolean;
  isPWAInstalled: boolean;
  isIOS: boolean;
  onInstallPWA: () => Promise<void>;
  siteStatus: string;
  totalCheckins: number;
  isLiveMode: boolean;
  isAdminUnlocked: boolean;
  onVerifyPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  onLockAdmin: () => void;
  onUpdateStatus: (status: string) => Promise<void>;
  onClearCanvas: () => Promise<void>;
  onClearScores: () => Promise<void>;
  onClearCheckins: () => Promise<void>;
  onTestDiscord: () => Promise<void>;
}

export function SettingsDrawer({
  open,
  onOpenChange,
  focusAdminSection,
  accentPref,
  onChangeAccent,
  canInstallPWA,
  isPWAInstalled,
  isIOS,
  onInstallPWA,
  siteStatus,
  totalCheckins,
  isLiveMode,
  isAdminUnlocked,
  onVerifyPin,
  onLockAdmin,
  onUpdateStatus,
  onClearCanvas,
  onClearScores,
  onClearCheckins,
  onTestDiscord,
}: SettingsDrawerProps) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const [statusInput, setStatusInput] = useState(siteStatus);
  const [isSavingStatus, setIsSavingStatus] = useState(false);
  const [isClearingCanvas, setIsClearingCanvas] = useState(false);
  const [isClearingScores, setIsClearingScores] = useState(false);
  const [isClearingCheckins, setIsClearingCheckins] = useState(false);
  const [isTestingDiscord, setIsTestingDiscord] = useState(false);
  const [badgeImgFailed, setBadgeImgFailed] = useState(false);

  useEffect(() => {
    setStatusInput(siteStatus);
  }, [siteStatus]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  const handlePinSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!pinInput.trim()) return;
    setIsVerifying(true);
    setPinError(null);
    const result = await onVerifyPin(pinInput);
    setIsVerifying(false);
    if (result.ok) {
      setPinInput('');
    } else {
      setPinError(result.error ?? 'Incorrect admin PIN.');
    }
  };

  const handleStatusSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!statusInput.trim()) return;
    setIsSavingStatus(true);
    await onUpdateStatus(statusInput);
    setIsSavingStatus(false);
  };

  const handleCopyBadgeUrl = async () => {
    const badgeUrl = `${window.location.origin}/badge.svg`;
    try {
      await navigator.clipboard.writeText(badgeUrl);
      toast.success('Copied live badge URL', { description: badgeUrl });
    } catch {
      toast.error('Clipboard permission unavailable');
    }
  };

  const badgeSrc = `/badge.svg?v=${encodeURIComponent(`${siteStatus}-${totalCheckins}`)}`;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Slide-Over Panel */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Workspace Settings"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/[0.08] bg-[#09090B] shadow-2xl"
          >
            {/* Header */}
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] px-5">
              <div>
                <h2 className="text-sm font-semibold tracking-tight text-[#FAFAFA]">
                  Workspace Settings
                </h2>
                <p className="font-mono text-[10px] text-[#A1A1AA]">
                  Appearance · PWA · Badge · Admin
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close settings drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#111113] text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#FAFAFA] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {/* 1. Accent Preference */}
              <section className="rounded-xl border border-white/[0.08] bg-[#111113] p-4">
                <div className="flex items-center gap-2">
                  <Palette className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                  <h3 className="text-xs font-semibold text-[#FAFAFA]">
                    Accent Preference
                  </h3>
                </div>
                <p className="mt-1 font-mono text-[11px] text-zinc-500">
                  Persisted locally in your browser.
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {ACCENT_OPTIONS.map((opt) => {
                    const active = accentPref === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeAccent(opt.id)}
                        className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[#FAFAFA]'
                            : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#FAFAFA]'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: opt.swatch }}
                        />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 2. Install App (PWA) */}
              <section className="rounded-xl border border-white/[0.08] bg-[#111113] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Download className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                    <h3 className="text-xs font-semibold text-[#FAFAFA]">
                      Install App (PWA)
                    </h3>
                  </div>
                  {isPWAInstalled && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>Installed</span>
                    </span>
                  )}
                </div>

                {isPWAInstalled ? (
                  <p className="mt-2 text-xs text-[#A1A1AA]">
                    Running in standalone app mode on this device.
                  </p>
                ) : canInstallPWA ? (
                  <div className="mt-3 flex flex-col gap-2">
                    <p className="text-xs text-[#A1A1AA]">
                      Add {PROFILE.name} to your home screen for one-tap mobile check-ins and live pixel canvas sync.
                    </p>
                    <button
                      type="button"
                      onClick={() => void onInstallPWA()}
                      className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#FAFAFA] px-3.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-zinc-200 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Install App</span>
                    </button>
                  </div>
                ) : isIOS ? (
                  <div className="mt-2.5 flex items-start gap-2.5 rounded-lg border border-white/[0.08] bg-[#09090B] p-3">
                    <Share className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                    <p className="text-xs leading-relaxed text-[#A1A1AA]">
                      On iPhone or iPad, <span className="text-[#FAFAFA] font-medium">Tap Share → Add to Home Screen</span> to install SV Lab as a standalone app.
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                    Use your browser’s address bar install icon or menu (“Install app”) to add this workspace to your home screen or desktop.
                  </p>
                )}
              </section>

              {/* 3. Dynamic Live SVG Badge (/badge.svg) */}
              <section className="rounded-xl border border-white/[0.08] bg-[#111113] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Radio className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <h3 className="text-xs font-semibold text-[#FAFAFA]">
                      Live Status Badge
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] text-zinc-500">
                    /badge.svg
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-zinc-500">
                  Embed live KV status &amp; check-in count in GitHub READMEs.
                </p>

                <div className="mt-3 overflow-hidden rounded-lg border border-white/[0.08] bg-[#09090B] p-2">
                  {isLiveMode && !badgeImgFailed ? (
                    <img
                      src={badgeSrc}
                      alt={`Sipiliano Vahai live status badge: ${siteStatus}`}
                      onError={() => setBadgeImgFailed(true)}
                      className="h-auto w-full rounded"
                    />
                  ) : (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-zinc-800 bg-[#111113] font-mono text-[11px] font-bold text-[#FAFAFA]">
                          SV
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#FAFAFA]">
                            {PROFILE.name}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 truncate font-mono text-[10px] text-[#A1A1AA]">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                            <span className="truncate">{siteStatus}</span>
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 rounded-md border border-zinc-800 bg-[#111113] px-2 py-1 text-center font-mono">
                        <div className="text-[8px] text-zinc-500">CLOUDFLARE KV</div>
                        <div className="text-[10px] font-semibold text-[#FAFAFA]">
                          {totalCheckins} {totalCheckins === 1 ? 'check-in' : 'check-ins'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopyBadgeUrl()}
                  className="mt-3 inline-flex h-8 w-full items-center justify-center gap-2 rounded-lg border border-white/[0.1] bg-[#09090B] text-xs font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.18] hover:bg-white/[0.04] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                  <span>Copy Badge URL</span>
                </button>
              </section>

              {/* 4. Admin Mode */}
              <section
                className={`rounded-xl border p-4 ${
                  isAdminUnlocked
                    ? 'border-[var(--accent-soft-border)] bg-[#111113]'
                    : 'border-white/[0.08] bg-[#111113]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {isAdminUnlocked ? (
                      <Unlock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                    )}
                    <h3 className="text-xs font-semibold text-[#FAFAFA]">
                      Admin Mode
                    </h3>
                  </div>
                  {isAdminUnlocked && (
                    <button
                      type="button"
                      onClick={onLockAdmin}
                      className="rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA] transition-colors hover:border-white/[0.18] hover:text-[#FAFAFA] cursor-pointer"
                    >
                      Lock Admin
                    </button>
                  )}
                </div>

                {!isAdminUnlocked ? (
                  <form onSubmit={handlePinSubmit} className="mt-3 space-y-2.5">
                    <p className="font-mono text-[11px] text-zinc-500">
                      Protected by Worker ADMIN_PIN · 3 wrong tries lock IP for 5m.
                    </p>
                    <input
                      type="password"
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      autoFocus={focusAdminSection}
                      placeholder="Enter Admin PIN…"
                      className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3 font-mono text-xs text-[#FAFAFA] placeholder:text-zinc-600 focus:border-white/[0.24] focus:outline-none"
                    />
                    {pinError && (
                      <p className="font-mono text-[11px] text-rose-400">
                        {pinError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={isVerifying || !pinInput.trim()}
                      className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#FAFAFA] text-xs font-medium text-[#09090B] transition-colors hover:bg-zinc-200 disabled:opacity-50 cursor-pointer"
                    >
                      {isVerifying ? 'Verifying…' : 'Unlock Admin Controls'}
                    </button>
                  </form>
                ) : (
                  <div className="mt-3 space-y-4">
                    {/* Live Status Editor */}
                    <form onSubmit={handleStatusSave} className="space-y-2">
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                        Live Site Status
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={statusInput}
                          onChange={(e) => setStatusInput(e.target.value)}
                          maxLength={48}
                          className="h-9 flex-1 rounded-lg border border-white/[0.1] bg-[#09090B] px-3 text-xs text-[#FAFAFA] focus:border-white/[0.24] focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={isSavingStatus || !statusInput.trim()}
                          className="inline-flex h-9 items-center justify-center rounded-lg bg-[#FAFAFA] px-3 text-xs font-medium text-[#09090B] transition-colors hover:bg-zinc-200 disabled:opacity-50 cursor-pointer"
                        >
                          {isSavingStatus ? 'Saving…' : 'Save'}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {STATUS_PRESETS.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              setStatusInput(preset);
                              void onUpdateStatus(preset);
                            }}
                            className="rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-1 font-mono text-[10px] text-[#A1A1AA] transition-colors hover:border-white/[0.18] hover:text-[#FAFAFA] cursor-pointer"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </form>

                    {/* Maintenance Actions */}
                    <div className="space-y-2 border-t border-white/[0.08] pt-3">
                      <button
                        type="button"
                        disabled={isClearingCanvas}
                        onClick={async () => {
                          setIsClearingCanvas(true);
                          await onClearCanvas();
                          setIsClearingCanvas(false);
                        }}
                        className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/[0.1] bg-[#09090B] text-xs font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.2] hover:bg-white/[0.04] disabled:opacity-50 cursor-pointer"
                      >
                        <Eraser className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                        <span>
                          {isClearingCanvas ? 'Clearing Canvas…' : 'Clear Pixel Canvas'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={isClearingScores}
                        onClick={async () => {
                          setIsClearingScores(true);
                          await onClearScores();
                          setIsClearingScores(false);
                        }}
                        className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/[0.1] bg-[#09090B] text-xs font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.2] hover:bg-white/[0.04] disabled:opacity-50 cursor-pointer"
                      >
                        <Trophy className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                        <span>
                          {isClearingScores ? 'Clearing Scores…' : 'Clear Leaderboard'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={isClearingCheckins}
                        onClick={async () => {
                          setIsClearingCheckins(true);
                          await onClearCheckins();
                          setIsClearingCheckins(false);
                        }}
                        className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-rose-500/25 bg-rose-500/10 text-xs font-medium text-rose-200 transition-colors hover:border-rose-500/40 hover:bg-rose-500/15 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {isClearingCheckins ? 'Clearing…' : 'Clear Check-Ins'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={isTestingDiscord}
                        onClick={async () => {
                          setIsTestingDiscord(true);
                          await onTestDiscord();
                          setIsTestingDiscord(false);
                        }}
                        className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/[0.1] bg-[#09090B] text-xs font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.2] hover:bg-white/[0.04] disabled:opacity-50 cursor-pointer"
                      >
                        <Bell className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                        <span>
                          {isTestingDiscord ? 'Sending Alert…' : 'Test Discord'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
