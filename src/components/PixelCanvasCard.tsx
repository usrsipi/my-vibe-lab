import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eraser, Grid3X3, Sparkles } from 'lucide-react';
import {
  BURST_EMOJIS,
  BurstEmoji,
  CANVAS_CELLS,
  PIXEL_PALETTE,
} from '../types/hub';

interface PixelCanvasCardProps {
  canvas: string[];
  liveConnected: boolean;
  liveCount: number;
  onPaintCell: (index: number, color: string) => void;
  onSendBurst: (emoji: BurstEmoji) => void;
}

export function PixelCanvasCard({
  canvas,
  liveConnected,
  liveCount,
  onPaintCell,
  onSendBurst,
}: PixelCanvasCardProps) {
  const [selectedColor, setSelectedColor] = useState<string>(PIXEL_PALETTE[1].hex);
  const [isEraser, setIsEraser] = useState(false);

  const filledCount = canvas.filter(Boolean).length;
  const activePaint = isEraser ? '' : selectedColor;

  return (
    <motion.section
      id="pixel-canvas"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111113] p-5 sm:p-6"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-[#09090B]">
              <Grid3X3 className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-[#FAFAFA]">
                Live Shared Pixel Canvas
              </h2>
              <p className="font-mono text-[11px] text-[#A1A1AA]">
                12×12 multiplayer grid · DO SQLite
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] tabular-nums ${
              liveConnected
                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                liveConnected ? 'bg-emerald-400' : 'bg-zinc-500'
              }`}
              aria-hidden="true"
            />
            <span>{liveConnected ? `Live · ${liveCount} online` : 'Preview Sync'}</span>
          </span>
        </div>

        {/* Color Palette + Eraser */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Pixel color palette">
            {PIXEL_PALETTE.map((swatch) => {
              const active = !isEraser && selectedColor === swatch.hex;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={`Select ${swatch.label}`}
                  title={swatch.label}
                  onClick={() => {
                    setIsEraser(false);
                    setSelectedColor(swatch.hex);
                  }}
                  className={`h-6 w-6 rounded-md transition-transform touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)] ${
                    active
                      ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#09090B]'
                      : 'opacity-80 hover:scale-105 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEraser((prev) => !prev)}
              aria-pressed={isEraser}
              className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 font-mono text-[11px] transition-colors touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)] ${
                isEraser
                  ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[#FAFAFA]'
                  : 'border-white/[0.08] bg-[#111113] text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#FAFAFA]'
              }`}
            >
              <Eraser className="h-3 w-3" aria-hidden="true" />
              <span>Eraser</span>
            </button>

            <span className="font-mono text-[10px] tabular-nums text-zinc-500">
              {filledCount}/{CANVAS_CELLS}
            </span>
          </div>
        </div>

        {/* 12x12 Tactile Grid */}
        <div
          className="mt-3.5 grid grid-cols-12 gap-1 rounded-xl border border-white/[0.08] bg-[#09090B] p-2.5 sm:p-3"
          role="grid"
          aria-label="Shared 12 by 12 pixel canvas"
        >
          {canvas.map((cellColor, idx) => {
            const isPainted = Boolean(cellColor);
            return (
              <motion.button
                key={idx}
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.86 }}
                transition={{ type: 'spring', stiffness: 520, damping: 28 }}
                onClick={() => onPaintCell(idx, activePaint)}
                aria-label={`Pixel ${idx + 1}${isPainted ? ` painted ${cellColor}` : ' empty'}`}
                className={`aspect-square w-full rounded-[4px] border transition-colors touch-manipulation cursor-crosshair focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent-ring)] ${
                  isPainted
                    ? 'border-white/15 shadow-xs'
                    : 'border-white/[0.04] bg-[#141417] hover:border-white/[0.18] hover:bg-[#1B1B20]'
                }`}
                style={isPainted ? { backgroundColor: cellColor } : undefined}
              />
            );
          })}
        </div>
      </div>

      {/* Live Screen Burst Row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2">
        <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#A1A1AA]">
          <Sparkles className="h-3 w-3 text-[var(--accent-text)]" aria-hidden="true" />
          <span>Live Screen Burst</span>
        </div>

        <div className="flex items-center gap-1.5">
          {BURST_EMOJIS.map((emoji) => (
            <motion.button
              key={emoji}
              type="button"
              whileHover={{ scale: 1.12, y: -1 }}
              whileTap={{ scale: 0.86 }}
              transition={{ type: 'spring', stiffness: 520, damping: 24 }}
              onClick={() => onSendBurst(emoji)}
              aria-label={`Send ${emoji} live burst`}
              className="inline-flex h-8 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#111113] text-sm transition-colors hover:border-white/[0.2] hover:bg-white/[0.05] touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
            >
              {emoji}
            </motion.button>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
