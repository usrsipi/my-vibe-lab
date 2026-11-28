import { useState } from 'react';
import { Bookmark, Check, Copy, Shuffle, Trash2 } from 'lucide-react';
import { PROJECT_IDEAS, ProjectIdea } from '../data/labData';

type ScopeFilter = 'All' | ProjectIdea['scope'];

const SCOPE_OPTIONS: ScopeFilter[] = ['All', 'Afternoon Hack', 'Weekend Sprint', 'Deep Dive'];
const SAVED_IDEAS_KEY = 'vibe-lab-saved-ideas';

interface IdeaGeneratorProps {
  generatorSectionRef: React.RefObject<HTMLElement | null>;
}

export function IdeaGenerator({ generatorSectionRef }: IdeaGeneratorProps) {
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('All');
  const [currentIdea, setCurrentIdea] = useState<ProjectIdea>(PROJECT_IDEAS[0]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rollCount, setRollCount] = useState<number>(1);
  const [savedIdeas, setSavedIdeas] = useState<ProjectIdea[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_IDEAS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const persistSaved = (next: ProjectIdea[]) => {
    setSavedIdeas(next);
    try {
      localStorage.setItem(SAVED_IDEAS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const generateNextIdea = (overrideScope?: ScopeFilter) => {
    const activeScope = overrideScope ?? scopeFilter;
    const pool =
      activeScope === 'All'
        ? PROJECT_IDEAS
        : PROJECT_IDEAS.filter((item) => item.scope === activeScope);

    const candidates = pool.filter((item) => item.id !== currentIdea.id);
    const source = candidates.length > 0 ? candidates : pool;
    const picked = source[Math.floor(Math.random() * source.length)];
    setCurrentIdea(picked);
    setRollCount((c) => c + 1);
    setCopiedId(null);
  };

  const handleScopeChange = (nextScope: ScopeFilter) => {
    setScopeFilter(nextScope);
    if (nextScope !== 'All' && currentIdea.scope !== nextScope) {
      generateNextIdea(nextScope);
    }
  };

  const handleCopyIdea = async () => {
    const formatted = `${currentIdea.title} (${currentIdea.scope})\n${currentIdea.pitch}\nSuggested Stack: ${currentIdea.stack}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(currentIdea.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const isSaved = savedIdeas.some((item) => item.id === currentIdea.id);

  const handleToggleSave = () => {
    if (isSaved) {
      persistSaved(savedIdeas.filter((item) => item.id !== currentIdea.id));
    } else {
      persistSaved([currentIdea, ...savedIdeas]);
    }
  };

  const handleRemoveSaved = (id: string) => {
    persistSaved(savedIdeas.filter((item) => item.id !== id));
  };

  return (
    <section
      id="idea-lab"
      ref={generatorSectionRef}
      className="border-t border-slate-200/80 dark:border-zinc-800/80 mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[var(--accent-text)]">
            Interactive Playground
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
            Random Project Idea Generator
          </h2>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600 dark:text-zinc-400">
            Need a spark for your next build session? Filter by build scope and roll a fresh
            concept.
          </p>
        </div>

        {/* Scope filter buttons */}
        <div
          role="group"
          aria-label="Filter project idea scope"
          className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
        >
          {SCOPE_OPTIONS.map((scope) => {
            const active = scopeFilter === scope;
            return (
              <button
                key={scope}
                type="button"
                aria-pressed={active}
                onClick={() => handleScopeChange(scope)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                  active
                    ? 'bg-white text-slate-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {scope}
              </button>
            );
          })}
        </div>
      </div>

      {/* Generator Card */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 dark:text-zinc-400">
              <span className="font-semibold text-[var(--accent-text)]">
                {currentIdea.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentIdea.scope}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Prompt #{String(rollCount).padStart(2, '0')}</span>
            </div>

            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
              {currentIdea.title}
            </h3>

            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-300">
              {currentIdea.pitch}
            </p>

            <p className="pt-1 text-xs font-medium text-slate-500 dark:text-zinc-400">
              Suggested Stack:{' '}
              <span className="text-slate-800 dark:text-zinc-200">{currentIdea.stack}</span>
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch shrink-0">
            <button
              type="button"
              onClick={() => generateNextIdea()}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-on-primary)] transition-transform duration-150 active:scale-[0.98] hover:bg-[var(--accent-primary-hover)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
            >
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              <span>Generate Random Idea</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyIdea}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
              >
                {copiedId === currentIdea.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleSave}
                aria-pressed={isSaved}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                  isSaved
                    ? 'border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent-text)] font-semibold'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Saved Bench Ideas */}
        {savedIdeas.length > 0 && (
          <div className="mt-7 border-t border-slate-200/80 pt-5 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Saved to Your Bench ({savedIdeas.length})
              </p>
              <button
                type="button"
                onClick={() => persistSaved([])}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
              >
                Clear All
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {savedIdeas.map((saved) => (
                <div
                  key={saved.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60"
                >
                  <button
                    type="button"
                    onClick={() => setCurrentIdea(saved)}
                    className="min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                  >
                    <p className="truncate font-display text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {saved.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                      {saved.category} · {saved.scope}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveSaved(saved.id)}
                    aria-label={`Remove ${saved.title}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
