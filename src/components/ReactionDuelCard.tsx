import { FormEvent, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Gauge,
  Laptop,
  RotateCcw,
  Save,
  Smartphone,
  Trophy,
} from 'lucide-react';
import { ReactionScoreEntry } from '../lib/api';

interface ReactionDuelCardProps {
  scores: ReactionScoreEntry[];
  mode: 'live' | 'preview';
  isSavingScore: boolean;
  onSaveScore: (name: string, ms: number) => Promise<boolean>;
}

type DuelPhase = 'idle' | 'waiting' | 'ready' | 'falseStart' | 'result';

function getTierLabel(ms: number): string {
  if (ms < 80) return 'Too Fast (<80ms)';
  if (ms < 185) return 'F1 Reflex';
  if (ms < 245) return 'Razor Sharp';
  if (ms < 340) return 'Solid';
  return 'Warming Up';
}

function isMobileDevice(device: string): boolean {
  return /iPhone|Android Phone|iPad|Tablet/i.test(device);
}

export function ReactionDuelCard({
  scores,
  mode,
  isSavingScore,
  onSaveScore,
}: ReactionDuelCardProps) {
  const [phase, setPhase] = useState<DuelPhase>('idle');
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [nickname, setNickname] = useState('');
  const [savedRun, setSavedRun] = useState(false);

  const timerRef = useRef<number | null>(null);
  const startPerfRef = useRef<number>(0);

  const clearWaitTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearWaitTimer();
  }, []);

  const startRound = () => {
    clearWaitTimer();
    setSavedRun(false);
    setLastMs(null);
    setPhase('waiting');

    const delayMs = 1350 + Math.floor(Math.random() * 2450);
    timerRef.current = window.setTimeout(() => {
      startPerfRef.current = performance.now();
      setPhase('ready');
      timerRef.current = null;
    }, delayMs);
  };

  const handlePadPointerDown = () => {
    if (phase === 'idle' || phase === 'falseStart') {
      startRound();
      return;
    }

    if (phase === 'waiting') {
      clearWaitTimer();
      setPhase('falseStart');
      return;
    }

    if (phase === 'ready') {
      const elapsed = Math.max(1, Math.round(performance.now() - startPerfRef.current));
      setLastMs(elapsed);
      setPhase('result');
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (lastMs === null || lastMs < 80 || lastMs > 2000 || savedRun) return;
    const ok = await onSaveScore(nickname, lastMs);
    if (ok) {
      setSavedRun(true);
    }
  };

  const canSave =
    phase === 'result' &&
    lastMs !== null &&
    lastMs >= 80 &&
    lastMs <= 2000 &&
    !savedRun;

  return (
    <motion.section
      id="reaction-duel"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111113] p-5 sm:p-6"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-[#09090B]">
              <Gauge
                className="h-3.5 w-3.5 text-[var(--accent-text)]"
                aria-hidden="true"
              />
            </span>
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-[#FAFAFA]">
                Reaction Speed Duel
              </h2>
              <p className="font-mono text-[11px] text-[#A1A1AA]">
                F1 start lights · Top 5 KV leaderboard
              </p>
            </div>
          </div>

          <span className="rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-0.5 font-mono text-[10px] tabular-nums text-[#A1A1AA]">
            {scores.length > 0 ? `#1 ${scores[0].ms} ms` : 'No record yet'}
          </span>
        </div>

        {/* F1 Start Lights + Interactive Pad */}
        <div className="mt-4">
          {phase === 'result' && lastMs !== null ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    {getTierLabel(lastMs)}
                  </div>
                  <div className="mt-0.5 font-mono text-3xl font-semibold tabular-nums tracking-tight text-[#FAFAFA]">
                    {lastMs} <span className="text-base text-[#A1A1AA]">ms</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startRound}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111113] px-3 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.2] hover:bg-white/[0.05] touch-manipulation cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>

              {lastMs < 80 || lastMs > 2000 ? (
                <p className="mt-3 font-mono text-[11px] text-amber-300">
                  {lastMs < 80
                    ? 'Scores under 80ms are filtered as early taps. Hit Retry for a valid run.'
                    : 'Scores above 2000ms are not recorded. Hit Retry for a faster run.'}
                </p>
              ) : (
                <form
                  onSubmit={handleSave}
                  className="mt-3.5 flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    maxLength={20}
                    disabled={savedRun}
                    placeholder="Nickname (e.g. Sipi)…"
                    className="h-9 flex-1 rounded-lg border border-white/[0.08] bg-[#111113] px-3 text-xs text-[#FAFAFA] placeholder:text-zinc-500 focus:border-white/[0.22] focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={!canSave || isSavingScore}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#FAFAFA] px-3.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-zinc-200 disabled:opacity-50 whitespace-nowrap shrink-0 touch-manipulation cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {savedRun
                        ? 'Saved'
                        : isSavingScore
                          ? 'Saving…'
                          : 'Save Score'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          ) : (
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onPointerDown={handlePadPointerDown}
              className={`flex h-36 w-full flex-col items-center justify-center gap-3 rounded-xl border px-4 text-center transition-colors touch-manipulation select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)] ${
                phase === 'ready'
                  ? 'border-emerald-400 bg-emerald-500 text-[#09090B]'
                  : phase === 'waiting'
                    ? 'border-rose-500/40 bg-rose-950/35 text-[#FAFAFA]'
                    : phase === 'falseStart'
                      ? 'border-amber-500/35 bg-amber-950/30 text-amber-200'
                      : 'border-white/[0.08] bg-[#09090B] text-[#FAFAFA] hover:border-white/[0.18]'
              }`}
            >
              {/* F1 Light Gantry */}
              <div className="flex items-center gap-2" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((dot) => (
                  <span
                    key={dot}
                    className={`h-2.5 w-2.5 rounded-full transition-colors ${
                      phase === 'ready'
                        ? 'bg-[#09090B]'
                        : phase === 'waiting'
                          ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]'
                          : phase === 'falseStart'
                            ? 'bg-amber-400'
                            : 'bg-zinc-700'
                    }`}
                  />
                ))}
              </div>

              <div>
                <div className="text-sm font-semibold tracking-tight">
                  {phase === 'ready'
                    ? 'TAP NOW!'
                    : phase === 'waiting'
                      ? 'Wait for green…'
                      : phase === 'falseStart'
                        ? 'Jump start! Tap to retry'
                        : 'Tap to Start Duel'}
                </div>
                <div
                  className={`mt-1 font-mono text-[11px] ${
                    phase === 'ready' ? 'text-[#09090B]/80' : 'text-[#A1A1AA]'
                  }`}
                >
                  {phase === 'ready'
                    ? 'Measured via performance.now()'
                    : phase === 'waiting'
                      ? 'Hold steady until the pad flashes green'
                      : 'Compete across iPhone, Chromebook & Desktop'}
                </div>
              </div>
            </motion.button>
          )}
        </div>

        {/* Top 5 Leaderboard */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              <Trophy className="h-3 w-3 text-amber-400" aria-hidden="true" />
              <span>Top 5 Fastest</span>
            </span>
            <span className="font-mono text-[10px] text-zinc-600">80–2000 ms</span>
          </div>

          {scores.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/[0.08] bg-[#09090B]/60 px-4 py-6 text-center">
              <p className="text-xs font-medium text-[#FAFAFA]">
                Leaderboard is open
              </p>
              <p className="mt-1 font-mono text-[11px] text-zinc-500">
                Set the first record above to claim #1.
              </p>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {scores.map((score, idx) => {
                const mobile = isMobileDevice(score.device);
                const isFirst = idx === 0;
                return (
                  <li
                    key={score.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                      isFirst
                        ? 'border-amber-500/30 bg-amber-500/[0.06]'
                        : 'border-white/[0.06] bg-[#09090B]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`font-mono text-[11px] font-semibold tabular-nums ${
                          isFirst ? 'text-amber-300' : 'text-zinc-500'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <span className="truncate text-xs font-medium text-[#FAFAFA]">
                        {score.name}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded border border-white/[0.08] bg-[#111113] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
                        {mobile ? (
                          <Smartphone className="h-2.5 w-2.5" aria-hidden="true" />
                        ) : (
                          <Laptop className="h-2.5 w-2.5" aria-hidden="true" />
                        )}
                        <span>{score.device}</span>
                      </span>
                    </div>

                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#FAFAFA]">
                      {score.ms} ms
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <p className="mt-4 font-mono text-[11px] text-zinc-500">
        {mode === 'live'
          ? 'Global Top 5 stored in Cloudflare KV · #1 beats trigger Discord.'
          : 'Preview Fallback Mode · Top 5 saved in browser storage.'}
      </p>
    </motion.section>
  );
}
