import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Music, Play, Shuffle, Square } from 'lucide-react';

const STEPS = 8;
const TRACKS = [
  { id: 'kick', label: 'Kick', color: '#FAFAFA' },
  { id: 'snare', label: 'Snare', color: '#38BDF8' },
  { id: 'hat', label: 'Hi-Hat', color: '#10B981' },
  { id: 'synth', label: 'Synth', color: '#6366F1' },
] as const;

// C minor / pentatonic lo-fi frequencies across the 8 steps
const SYNTH_NOTES = [261.63, 311.13, 349.23, 392.0, 466.16, 523.25, 392.0, 311.13];

function createDefaultPattern(): boolean[][] {
  return [
    [true, false, false, true, false, false, true, false], // Kick
    [false, false, true, false, false, false, true, false], // Snare
    [true, true, false, true, true, false, true, true], // Hi-Hat
    [true, false, false, false, true, false, true, false], // Synth
  ];
}

function createMusicalRandomPattern(): boolean[][] {
  const kick = Array.from({ length: STEPS }, (_, i) =>
    i === 0 ? true : i === 4 ? Math.random() > 0.35 : Math.random() > 0.72
  );
  const snare = Array.from({ length: STEPS }, (_, i) =>
    i === 2 || i === 6 ? Math.random() > 0.15 : Math.random() > 0.85
  );
  const hat = Array.from({ length: STEPS }, (_, i) =>
    i % 2 === 0 ? Math.random() > 0.25 : Math.random() > 0.55
  );
  const synth = Array.from({ length: STEPS }, () => Math.random() > 0.58);
  return [kick, snare, hat, synth];
}

export function BeatSequencerCard() {
  const [pattern, setPattern] = useState<boolean[][]>(createDefaultPattern);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(112);
  const [currentStep, setCurrentStep] = useState<number>(-1);

  const patternRef = useRef(pattern);
  const bpmRef = useRef(bpm);
  const stepRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);

  useEffect(() => {
    patternRef.current = pattern;
  }, [pattern]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    if (!noiseBufferRef.current) {
      const length = Math.floor(ctx.sampleRate * 0.25);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      noiseBufferRef.current = buffer;
    }

    return ctx;
  }, []);

  const triggerStepAudio = useCallback(
    (stepIdx: number) => {
      const ctx = audioCtxRef.current;
      if (!ctx || ctx.state !== 'running') return;

      const now = ctx.currentTime;
      const grid = patternRef.current;

      // 0: Kick
      if (grid[0]?.[stepIdx]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

        gain.gain.setValueAtTime(0.75, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.21);
      }

      // 1: Snare
      if (grid[1]?.[stepIdx] && noiseBufferRef.current) {
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBufferRef.current;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1850, now);
        filter.Q.setValueAtTime(0.9, now);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.35, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.15);

        const body = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(185, now);
        body.frequency.exponentialRampToValueAtTime(95, now + 0.08);
        bodyGain.gain.setValueAtTime(0.28, now);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        body.connect(bodyGain);
        bodyGain.connect(ctx.destination);
        body.start(now);
        body.stop(now + 0.1);
      }

      // 2: Hi-Hat
      if (grid[2]?.[stepIdx] && noiseBufferRef.current) {
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBufferRef.current;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(7200, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

        noise.connect(hp);
        hp.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.06);
      }

      // 3: Lo-Fi Synth Pluck
      if (grid[3]?.[stepIdx]) {
        const freq = SYNTH_NOTES[stepIdx % SYNTH_NOTES.length];
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2200, now);
        filter.frequency.exponentialRampToValueAtTime(520, now + 0.22);

        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      }
    },
    []
  );

  useEffect(() => {
    if (!isPlaying) {
      setCurrentStep(-1);
      stepRef.current = 0;
      return;
    }

    let timeoutId: number | null = null;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      const step = stepRef.current;
      setCurrentStep(step);
      triggerStepAudio(step);
      stepRef.current = (step + 1) % STEPS;

      // Eighth-note step interval based on live BPM ref
      const stepMs = Math.round(60000 / bpmRef.current / 2);
      timeoutId = window.setTimeout(tick, stepMs);
    };

    tick();

    return () => {
      cancelled = true;
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [isPlaying, triggerStepAudio]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  const togglePlay = () => {
    ensureAudioContext();
    setIsPlaying((prev) => !prev);
  };

  const toggleCell = (row: number, col: number) => {
    ensureAudioContext();
    setPattern((prev) =>
      prev.map((r, rIdx) =>
        rIdx === row ? r.map((val, cIdx) => (cIdx === col ? !val : val)) : r
      )
    );
  };

  const handleRandomize = () => {
    ensureAudioContext();
    setPattern(createMusicalRandomPattern());
  };

  return (
    <motion.section
      id="beat-sequencer"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111113] p-5 sm:p-6"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-[#09090B]">
              <Music
                className="h-3.5 w-3.5 text-[var(--accent-text)]"
                aria-hidden="true"
              />
            </span>
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-[#FAFAFA]">
                Micro Beat Sequencer
              </h2>
              <p className="font-mono text-[11px] text-[#A1A1AA]">
                4×8 Web Audio synth &amp; lo-fi drums
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 font-mono text-[11px] text-[#A1A1AA] transition-colors hover:border-white/[0.18] hover:text-[#FAFAFA] touch-manipulation cursor-pointer"
            >
              <Shuffle className="h-3 w-3" aria-hidden="true" />
              <span>Randomize Beat</span>
            </button>

            <button
              type="button"
              onClick={togglePlay}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors touch-manipulation cursor-pointer ${
                isPlaying
                  ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'bg-[#FAFAFA] text-[#09090B] hover:bg-zinc-200'
              }`}
            >
              {isPlaying ? (
                <>
                  <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span>Play</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* BPM Slider Bar */}
        <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-[#09090B] px-3.5 py-2.5">
          <label
            htmlFor="sequencer-bpm"
            className="font-mono text-[11px] text-[#A1A1AA] whitespace-nowrap"
          >
            Tempo
          </label>
          <input
            id="sequencer-bpm"
            type="range"
            min={80}
            max={140}
            step={1}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="h-1.5 w-full accent-indigo-500 cursor-pointer"
          />
          <span className="w-16 text-right font-mono text-xs font-medium tabular-nums text-[#FAFAFA]">
            {bpm} BPM
          </span>
        </div>

        {/* 4x8 Step Matrix */}
        <div className="mt-4 space-y-2 rounded-xl border border-white/[0.08] bg-[#09090B] p-3">
          {/* Playhead Indicator Row */}
          <div className="grid grid-cols-[56px_repeat(8,minmax(0,1fr))] items-center gap-1.5">
            <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-600">
              Step
            </span>
            {Array.from({ length: STEPS }, (_, stepIdx) => {
              const active = currentStep === stepIdx;
              return (
                <div key={stepIdx} className="flex justify-center">
                  <motion.span
                    animate={{
                      scale: active ? 1.35 : 1,
                      opacity: active ? 1 : 0.35,
                    }}
                    transition={{ duration: 0.1 }}
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? 'bg-emerald-400' : 'bg-zinc-600'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {TRACKS.map((track, rowIdx) => (
            <div
              key={track.id}
              className="grid grid-cols-[56px_repeat(8,minmax(0,1fr))] items-center gap-1.5"
            >
              <span className="truncate font-mono text-[11px] text-[#A1A1AA]">
                {track.label}
              </span>

              {Array.from({ length: STEPS }, (_, colIdx) => {
                const isOn = pattern[rowIdx][colIdx];
                const isPlayhead = currentStep === colIdx;
                return (
                  <motion.button
                    key={colIdx}
                    type="button"
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.88 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 28 }}
                    onClick={() => toggleCell(rowIdx, colIdx)}
                    aria-pressed={isOn}
                    aria-label={`${track.label} step ${colIdx + 1}`}
                    className={`h-9 sm:h-10 w-full rounded-md border transition-colors touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent-ring)] ${
                      isPlayhead
                        ? isOn
                          ? 'border-white ring-1 ring-white/50'
                          : 'border-white/25 bg-[#1C1C21]'
                        : isOn
                          ? 'border-white/20'
                          : 'border-white/[0.06] bg-[#141417] hover:border-white/[0.16]'
                    }`}
                    style={
                      isOn
                        ? {
                            backgroundColor: track.color,
                            opacity: isPlayhead ? 1 : 0.85,
                          }
                        : undefined
                    }
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <p className="mt-4 font-mono text-[11px] text-zinc-500">
        Zero audio files — synthesized live in your browser with AudioContext.
      </p>
    </motion.section>
  );
}
