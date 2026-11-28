import { useEffect, useState } from 'react';
import { ArrowUpRight, Layers, X } from 'lucide-react';
import { SHOWCASE_PROJECTS, ShowcaseProject } from '../data/labData';

export function ShowcaseGrid() {
  const [selectedProject, setSelectedProject] = useState<ShowcaseProject | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      id="showcase"
      className="border-t border-slate-200/80 dark:border-zinc-800/80 mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[var(--accent-text)]">
            Selected Builds
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
            Lab Showcase
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-zinc-400">
          03 Prototypes · Hardware, Typography &amp; Audio
        </p>
      </div>

      {/* 3-card showcase grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SHOWCASE_PROJECTS.map((project) => {
          const imgFailed = Boolean(failedImages[project.id]);
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => setSelectedProject(project)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[var(--accent-border)] hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
            >
              {/* 4:3 visual container */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-zinc-800">
                {!imgFailed ? (
                  <img
                    src={project.imagePath}
                    alt={project.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(project.id)}
                    className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div
                    className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br ${project.fallbackGradient} p-6 text-center`}
                  >
                    <Layers className="h-7 w-7 text-[var(--accent-text)]" aria-hidden="true" />
                    <span className="font-display text-sm font-semibold text-slate-800 dark:text-zinc-100">
                      {project.title}
                    </span>
                  </div>
                )}
              </div>

              {/* Card content */}
              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                    {project.category} <span aria-hidden="true">·</span> {project.year}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-slate-950 dark:text-zinc-50 group-hover:text-[var(--accent-text)] transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-800 dark:border-zinc-800 dark:text-zinc-200">
                  <span className="truncate pr-2 text-slate-500 font-normal dark:text-zinc-400">
                    {project.stack.slice(0, 2).join(' · ')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--accent-text)] whitespace-nowrap shrink-0">
                    Inspect Build
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[var(--accent-text)]">
                  {selectedProject.category} <span aria-hidden="true">·</span>{' '}
                  {selectedProject.year}
                </p>
                <h3
                  id="project-modal-title"
                  className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50"
                >
                  {selectedProject.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-zinc-800">
              {!failedImages[selectedProject.id] ? (
                <img
                  src={selectedProject.imagePath}
                  alt={selectedProject.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => markImageFailed(selectedProject.id)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${selectedProject.fallbackGradient}`}
                >
                  <span className="font-display text-lg font-semibold text-slate-800 dark:text-zinc-100">
                    {selectedProject.title}
                  </span>
                </div>
              )}
            </div>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-zinc-300">
              {selectedProject.details}
            </p>

            <div className="mt-5 border-t border-slate-200 pt-4 dark:border-zinc-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                Key Highlights
              </p>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-700 dark:text-zinc-300">
                {selectedProject.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-col gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-zinc-800 dark:text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
              <span>Stack: {selectedProject.stack.join(' · ')}</span>
              <span className="font-medium text-slate-800 dark:text-zinc-200">
                {selectedProject.outcome}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
