import { useEffect, useState } from 'react';
import { Loader2, Lock, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface AdminPinModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVerifyPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
}

export function AdminPinModal({
  open,
  onOpenChange,
  onVerifyPin,
}: AdminPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setPin('');
      setError(null);
      setSubmitting(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    const res = await onVerifyPin(pin.trim());
    setSubmitting(false);
    if (res.ok) {
      onOpenChange(false);
    } else {
      setError(res.error ?? 'Incorrect PIN.');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-pin-title"
          onClick={() => onOpenChange(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-white/[0.1] bg-[#111113] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.1] bg-[#09090B] text-[var(--accent-text)]">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="admin-pin-title"
                    className="text-sm font-semibold tracking-tight text-[#FAFAFA]"
                  >
                    Admin Mode
                  </h2>
                  <p className="font-mono text-[11px] text-[#A1A1AA]">
                    Verified server-side via ADMIN_PIN
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close admin modal"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#09090B] text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-3">
              <div>
                <label htmlFor="admin-pin-input" className="sr-only">
                  Admin PIN
                </label>
                <input
                  id="admin-pin-input"
                  type="password"
                  autoFocus
                  autoComplete="current-password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter Admin PIN"
                  className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3 font-mono text-sm tracking-widest text-[#FAFAFA] placeholder:tracking-normal placeholder:text-zinc-500 focus:border-[var(--accent-ring)] focus:outline-none"
                />
              </div>

              {error && (
                <p className="font-mono text-xs text-rose-400" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !pin.trim()}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#FAFAFA] px-4 text-xs font-medium text-[#09090B] transition-colors hover:bg-zinc-200 disabled:opacity-50 cursor-pointer"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{submitting ? 'Verifying…' : 'Unlock Controls'}</span>
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
