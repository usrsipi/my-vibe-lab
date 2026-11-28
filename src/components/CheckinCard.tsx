import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Laptop,
  RefreshCw,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { CheckinsResponse } from '../lib/api';

interface CheckinCardProps {
  checkins: CheckinsResponse | null;
  isRefreshing: boolean;
  isSubmitting: boolean;
  isAdminUnlocked: boolean;
  onRefresh: () => void;
  onSubmitCheckin: (note: string) => Promise<void>;
  onDeleteCheckin: (id: string) => Promise<void>;
}

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(
    0,
    Math.round((Date.now() - new Date(iso).getTime()) / 1000)
  );
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

function isMobileDevice(device: string): boolean {
  return /iPhone|Android Phone|iPad|Tablet/i.test(device);
}

export function CheckinCard({
  checkins,
  isRefreshing,
  isSubmitting,
  isAdminUnlocked,
  onRefresh,
  onSubmitCheckin,
  onDeleteCheckin,
}: CheckinCardProps) {
  const [note, setNote] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmitCheckin(note);
    setNote('');
  };

  const recent = checkins?.recent ?? [];
  const totalCount = checkins?.totalCount ?? 0;

  return (
    <motion.section
      id="device-checkins"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111113] p-5 sm:p-6"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-[#09090B]">
              <Smartphone
                className="h-3.5 w-3.5 text-[var(--accent-text)]"
                aria-hidden="true"
              />
            </span>
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-[#FAFAFA]">
                Cross-Device Check-In Feed
              </h2>
              <p className="font-mono text-[11px] text-[#A1A1AA]">
                Workers KV log · 5/min rate-limited
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[#FAFAFA]">
              {totalCount} total
            </span>
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              aria-label="Refresh check-in feed"
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#09090B] px-2.5 font-mono text-[11px] text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#FAFAFA] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
            >
              <RefreshCw
                className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Check-In Form */}
        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={120}
            placeholder="Optional note (e.g. Testing from iPhone)…"
            className="h-10 flex-1 rounded-lg border border-white/[0.08] bg-[#09090B] px-3 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:border-white/[0.22] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#FAFAFA] px-4 text-xs sm:text-sm font-medium text-[#09090B] transition-colors hover:bg-zinc-200 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Checking in…' : 'Check In Device'}</span>
          </button>
        </form>

        {/* Recent Device Feed */}
        <div className="mt-5 space-y-2">
          {recent.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/[0.08] bg-[#09090B]/60 px-4 py-10 text-center">
              <p className="text-xs font-medium text-[#FAFAFA]">No device check-ins yet</p>
              <p className="mt-1 font-mono text-[11px] text-zinc-500">
                Submit a check-in above to test cross-device persistence.
              </p>
            </div>
          ) : (
            <ul className="max-h-[340px] space-y-2 overflow-y-auto pr-0.5">
              {recent.map((entry) => {
                const mobile = isMobileDevice(entry.device);
                return (
                  <li
                    key={entry.id}
                    className="group flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#09090B] px-3.5 py-2.5 transition-colors hover:border-white/[0.12]"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#111113] text-[#A1A1AA]">
                        {mobile ? (
                          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-xs font-medium text-[#FAFAFA]">
                            {entry.device}
                          </span>
                          <span className="font-mono text-[10px] text-zinc-500">
                            {entry.city}, {entry.country} · {entry.colo}
                          </span>
                        </div>
                        {entry.note && (
                          <p className="mt-1 text-xs leading-snug text-[#A1A1AA] break-words">
                            {entry.note}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-[10px] tabular-nums text-zinc-500">
                        {formatRelativeTime(entry.timestamp)}
                      </span>
                      {isAdminUnlocked && (
                        <button
                          type="button"
                          onClick={() => void onDeleteCheckin(entry.id)}
                          aria-label={`Delete check-in from ${entry.device}`}
                          title="Delete check-in"
                          className="inline-flex h-6 w-6 items-center justify-center rounded border border-white/[0.08] text-zinc-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <p className="mt-4 font-mono text-[11px] text-zinc-500">
        {checkins?.mode === 'live'
          ? 'Synced with Cloudflare KV · refreshes every 60s when visible.'
          : 'Preview Fallback Mode · saved locally in browser storage.'}
      </p>
    </motion.section>
  );
}
