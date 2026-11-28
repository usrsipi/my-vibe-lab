import { useState } from 'react';
import { CheckSquare, FlaskConical, Square } from 'lucide-react';
import { NOW_TESTING_EXPERIMENTS } from '../data/labData';

export function NowTestingCard() {
  const [activeId, setActiveId] = useState(NOW_TESTING_EXPERIMENTS[0].id);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const exp of NOW_TESTING_EXPERIMENTS) {
      for (const item of exp.checklist) {
        initial[item.id] = item.done;
      }
    }
    return initial;
  });

  const activeExperiment =
    NOW_TESTING_EXPERIMENTS.find((item) => item.id === activeId) ?? NOW_TESTING_EXPERIMENTS[0];

  const completedCount = activeExperiment.checklist.filter((c) => checkedMap[c.id]).length;
  const totalCount = activeExperiment.checklist.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  const toggleChecklistItem = (id: string) => {
    setCheckedMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section id="now-testing" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[var(--accent-text)]">
            Current Lab Bench
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
            Now Testing
          </h2>
        </div>

        {/* Interactive experiment switcher */}
        <div
          role="tablist"
          aria-label="Select active lab test"
          className="inline-flex w-full sm:w-auto items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
        >
          {NOW_TESTING_EXPERIMENTS.map((exp, idx) => {
            const isSelected = exp.id === activeExperiment.id;
            return (
              <button
                key={exp.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveId(exp.id)}
                className={`flex-1 sm:flex-initial min-h-[38px] rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                  isSelected
                    ? 'bg-white text-slate-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                Track 0{idx + 1}: {idx === 0 ? 'Audio Pad' : 'Solar E-Ink'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Now Testing status card */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left details */}
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-text)]">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                {activeExperiment.stage}
              </span>
              <span aria-hidden="true">·</span>
              <span>Started {activeExperiment.started}</span>
              <span aria-hidden="true">·</span>
              <span>{activeExperiment.iteration}</span>
            </div>

            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
              {activeExperiment.title}
            </h3>

            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-300">
              {activeExperiment.summary}
            </p>

            {/* Progress indicator */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-slate-600 dark:text-zinc-400">
                  Milestone Verification ({completedCount}/{totalCount} checks)
                </span>
                <span className="font-mono tabular-nums font-semibold text-[var(--accent-text)]">
                  {progressPercent}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-200"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="border-t border-slate-200/80 pt-4 dark:border-zinc-800">
              <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                Active Stack:{' '}
                <span className="text-slate-800 dark:text-zinc-200">{activeExperiment.stack}</span>
              </p>
            </div>
          </div>

          {/* Right interactive bench checklist & field note */}
          <div className="flex flex-col justify-between gap-5 border-t border-slate-200/80 pt-6 dark:border-zinc-800 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-zinc-400">
                Interactive Test Checklist
              </p>
              <ul className="mt-3 space-y-2.5">
                {activeExperiment.checklist.map((item) => {
                  const checked = Boolean(checkedMap[item.id]);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => toggleChecklistItem(item.id)}
                        aria-pressed={checked}
                        className="flex w-full min-h-[40px] items-start gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800/60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                      >
                        {checked ? (
                          <CheckSquare
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]"
                            aria-hidden="true"
                          />
                        ) : (
                          <Square
                            className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-zinc-500"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={
                            checked
                              ? 'text-slate-500 line-through dark:text-zinc-400'
                              : 'text-slate-800 dark:text-zinc-200'
                          }
                        >
                          {item.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="border-t border-slate-200/80 pt-4 dark:border-zinc-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                Latest Bench Note
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                “{activeExperiment.fieldNote}”
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
