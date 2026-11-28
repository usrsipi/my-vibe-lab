import { Command } from 'cmdk';
import {
  Activity,
  ArrowRight,
  Copy,
  Link2,
  Lock,
  Palette,
  Send,
  Smartphone,
  Terminal,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ACCENT_OPTIONS,
  AccentPreference,
  PROFILE,
} from '../data/portfolioData';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isAdminUnlocked: boolean;
  onPingEdge: () => Promise<void>;
  onSendPulse: () => void;
  onForgeIdea: () => Promise<void>;
  onCheckInDevice: () => Promise<void>;
  onOpenAdmin: () => void;
  onChangeAccent: (accent: AccentPreference) => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  isAdminUnlocked,
  onPingEdge,
  onSendPulse,
  onForgeIdea,
  onCheckInDevice,
  onOpenAdmin,
  onChangeAccent,
}: CommandPaletteProps) {
  const jumpTo = (selector: string) => {
    onOpenChange(false);
    const el = document.querySelector(selector);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handlePingAction = () => {
    onOpenChange(false);
    void onPingEdge();
  };

  const handlePulseAction = () => {
    onOpenChange(false);
    onSendPulse();
  };

  const handleForgeAction = () => {
    onOpenChange(false);
    const el = document.querySelector('#idea-forge');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    void onForgeIdea();
  };

  const handleCheckInAction = () => {
    onOpenChange(false);
    const el = document.querySelector('#device-checkins');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    void onCheckInDevice();
  };

  const handleAdminAction = () => {
    onOpenChange(false);
    onOpenAdmin();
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

  const handleCopyHandle = async () => {
    onOpenChange(false);
    try {
      await navigator.clipboard.writeText(PROFILE.handle);
      toast.success('Copied handle to clipboard', {
        description: PROFILE.handle,
      });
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
            placeholder="Type a command or search sections…"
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

          <Command.Group heading="Sections">
            <Command.Item onSelect={() => jumpTo('#edge-telemetry')}>
              <span className="flex items-center gap-2">
                <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Jump to Live Edge Telemetry</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">#edge</span>
            </Command.Item>

            <Command.Item onSelect={() => jumpTo('#experiments')}>
              <span className="flex items-center gap-2">
                <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Jump to Featured Experiments</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">#work</span>
            </Command.Item>

            <Command.Item onSelect={() => jumpTo('#idea-forge')}>
              <span className="flex items-center gap-2">
                <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Jump to Backend Idea Forge</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">#idea</span>
            </Command.Item>

            <Command.Item onSelect={() => jumpTo('#device-checkins')}>
              <span className="flex items-center gap-2">
                <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Jump to Cross-Device Check-Ins</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">#kv</span>
            </Command.Item>

            <Command.Item onSelect={() => jumpTo('#short-links')}>
              <span className="flex items-center gap-2">
                <Link2 className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Jump to Short Links (/go/*)</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">/go</span>
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Live & Edge Actions">
            <Command.Item onSelect={handlePulseAction}>
              <span className="flex items-center gap-2">
                <Zap className="h-3.5 w-3.5 text-emerald-400" />
                <span>Send Live Pulse ⚡ (All Devices)</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">WSS</span>
            </Command.Item>

            <Command.Item onSelect={handlePingAction}>
              <span className="flex items-center gap-2">
                <Activity className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                <span>Ping Cloudflare Edge (/api/edge)</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">GET</span>
            </Command.Item>

            <Command.Item onSelect={handleForgeAction}>
              <span className="flex items-center gap-2">
                <Send className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                <span>Forge Project Idea (/api/idea)</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">POST</span>
            </Command.Item>

            <Command.Item onSelect={handleCheckInAction}>
              <span className="flex items-center gap-2">
                <Smartphone className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                <span>Check In Current Device (/api/checkin)</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">KV</span>
            </Command.Item>

            <Command.Item onSelect={handleAdminAction}>
              <span className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                <span>
                  {isAdminUnlocked ? 'Admin Mode (Open Panel)' : 'Admin Mode (Enter PIN)'}
                </span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">ADMIN</span>
            </Command.Item>

            <Command.Item onSelect={() => void handleCopyEmail()}>
              <span className="flex items-center gap-2">
                <Copy className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Copy Email ({PROFILE.email})</span>
              </span>
              <span className="font-mono text-[10px] text-zinc-500">Clipboard</span>
            </Command.Item>

            <Command.Item onSelect={() => void handleCopyHandle()}>
              <span className="flex items-center gap-2">
                <Copy className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>Copy Handle ({PROFILE.handle})</span>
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
