import { Command } from 'cmdk';
import {
  ArrowRight,
  Copy,
  Download,
  Flame,
  Lock,
  Palette,
  Settings,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ACCENT_OPTIONS,
  AccentPreference,
  BurstEmoji,
  PROFILE,
} from '../types/hub';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isAdminUnlocked: boolean;
  canInstallPWA: boolean;
  onCheckInDevice: () => Promise<void>;
  onSendBurst: (emoji: BurstEmoji) => void;
  onOpenSettings: (focusAdmin?: boolean) => void;
  onInstallPWA: () => Promise<void>;
  onChangeAccent: (accent: AccentPreference) => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  isAdminUnlocked,
  canInstallPWA,
  onCheckInDevice,
  onSendBurst,
  onOpenSettings,
  onInstallPWA,
  onChangeAccent,
}: CommandPaletteProps) {
  const jumpTo = (selector: string) => {
    onOpenChange(false);
    const el = document.querySelector(selector);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleCheckInAction = () => {
    onOpenChange(false);
    const el = document.querySelector('#device-checkins');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    void onCheckInDevice();
  };

  const handleCopyEmail = async () => {
    onOpenChange(false);
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      toast.success('Copied email to clipboard', {
        description: PROFILE.email,
      });
    } catch {
      toast.error('Clipboard permission unavailable');
    }
  };

  const handleCopyBadgeUrl = async () => {
    onOpenChange(false);
    const badgeUrl = `${window.location.origin}/badge.svg`;
    try {
      await navigator.clipboard.writeText(badgeUrl);
      toast.success('Copied live badge URL', { description: badgeUrl });
    } catch {
      toast.error('Clipboard permission unavailable');
    }
  };

  const handleAccentSelect = (accent: AccentPreference, label: string) => {
    onOpenChange(false);
    onChangeAccent(accent);
    toast.success(`Accent updated to ${label}`);
  };

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Global Command Menu"
      overlayClassName="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs"
      contentClassName="fixed left-1/2 top-[15vh] z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#111113] shadow-2xl focus:outline-none"
    >
      <div className="w-full">
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-3.5">
          <Terminal className="h-4 w-4 shrink-0 text-[#A1A1AA]" aria-hidden="true" />
          <Command.Input
            placeholder="Type a command or jump to a playground card…"
            className="h-12 w-full bg-transparent text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none"
          />
          <kbd className="rounded border border-white/[0.1] bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
            ESC
          </kbd>
        </div>

        <Command.List className="max-h-[360px] overflow-y-auto p-2">
          <Command.Empty className="py-8 text-center font-mono text-xs text-zinc-500">
            No matching commands found.
          </Command.Empty>

          <Command.Group heading="Bento Playground">
            <Command.Item onSelect={() => jumpTo('#pixel-canvas')}>
              <span className="flex items-center gap-2">
                <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Jump to Live Pixel Canvas</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">12×12</span>
            </Command.Item>

            <Command.Item onSelect={() => jumpTo('#reaction-duel')}>
              <span className="flex items-center gap-2">
                <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Jump to Reaction Speed Duel</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">Top 5</span>
            </Command.Item>

            <Command.Item onSelect={() => jumpTo('#beat-sequencer')}>
              <span className="flex items-center gap-2">
                <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Jump to Micro Beat Sequencer</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">Audio</span>
            </Command.Item>

            <Command.Item onSelect={() => jumpTo('#device-checkins')}>
              <span className="flex items-center gap-2">
                <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Jump to Cross-Device Check-In Feed</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">KV</span>
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Actions">
            <Command.Item
              onSelect={() => {
                onOpenChange(false);
                onSendBurst('🔥');
              }}
            >
              <span className="flex items-center gap-2">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                <span>Fire Live Screen Burst (🔥)</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">WSS</span>
            </Command.Item>

            <Command.Item onSelect={handleCheckInAction}>
              <span className="flex items-center gap-2">
                <Smartphone className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                <span>Check In Current Device</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">POST</span>
            </Command.Item>

            <Command.Item
              onSelect={() => {
                onOpenChange(false);
                onOpenSettings(false);
              }}
            >
              <span className="flex items-center gap-2">
                <Settings className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Open Settings Drawer</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">Drawer</span>
            </Command.Item>

            <Command.Item
              onSelect={() => {
                onOpenChange(false);
                onOpenSettings(true);
              }}
            >
              <span className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                <span>
                  {isAdminUnlocked ? 'Admin Mode (Manage)' : 'Admin Mode (Enter PIN)'}
                </span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">ADMIN</span>
            </Command.Item>

            {canInstallPWA && (
              <Command.Item
                onSelect={() => {
                  onOpenChange(false);
                  void onInstallPWA();
                }}
              >
                <span className="flex items-center gap-2">
                  <Download className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Install App (PWA)</span>
                </span>
                <span className="font-mono text-[10px] text-zinc-500">App</span>
              </Command.Item>
            )}

            <Command.Item onSelect={() => void handleCopyBadgeUrl()}>
              <span className="flex items-center gap-2">
                <Copy className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Copy Live Status Badge URL (/badge.svg)</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">SVG</span>
            </Command.Item>

            <Command.Item onSelect={() => void handleCopyEmail()}>
              <span className="flex items-center gap-2">
                <Copy className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Copy Email ({PROFILE.email})</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">Clipboard</span>
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Theme Accent">
            {ACCENT_OPTIONS.map((opt) => (
              <Command.Item
                key={opt.id}
                onSelect={() => handleAccentSelect(opt.id, opt.label)}
              >
                <span className="flex items-center gap-2">
                  <Palette className="h-3.5 w-3.5 text-[#A1A1AA]" />
                  <span>Switch Accent to {opt.label}</span>
                </span>
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: opt.swatch }}
                />
              </Command.Item>
            ))}
          </Command.Group>
        </Command.List>
      </div>
    </Command.Dialog>
  );
}
