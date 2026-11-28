export type AccentThemeId = 'cyber-cyan' | 'sunset-orange' | 'neon-lime';
export type ColorMode = 'light' | 'dark';

export interface AccentThemeOption {
  id: AccentThemeId;
  label: string;
  swatch: string;
  note: string;
}

export interface ShowcaseProject {
  id: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  imagePath: string;
  imageAlt: string;
  fallbackGradient: string;
  stack: string[];
  details: string;
  highlights: string[];
  outcome: string;
}

export interface TestingExperiment {
  id: string;
  title: string;
  stage: string;
  started: string;
  iteration: string;
  progress: number;
  summary: string;
  stack: string;
  checklist: {
    id: string;
    label: string;
    done: boolean;
  }[];
  fieldNote: string;
}

export interface ProjectIdea {
  id: string;
  title: string;
  category: string;
  scope: 'Afternoon Hack' | 'Weekend Sprint' | 'Deep Dive';
  pitch: string;
  stack: string;
}

export const ACCENT_THEMES: AccentThemeOption[] = [
  {
    id: 'cyber-cyan',
    label: 'Cyber Cyan',
    swatch: '#06b6d4',
    note: 'Cool studio electric blue-cyan',
  },
  {
    id: 'sunset-orange',
    label: 'Sunset Orange',
    swatch: '#f97316',
    note: 'Warm anodized amber-tangerine',
  },
  {
    id: 'neon-lime',
    label: 'Neon Lime',
    swatch: '#84cc16',
    note: 'Crisp high-visibility signal lime',
  },
];

export const CREATOR_PROFILE = {
  name: 'Linnea Chen',
  role: 'Creative Technologist',
  location: 'San Francisco, CA',
  avatarPath: '/src/assets/images/avatar_vibe_creator_1795848959467.jpg',
  avatarAlt: 'Studio portrait of Linnea Chen, founder of My Vibe Lab',
  bio: 'Prototyping tactile browser instruments, calm hardware companions, and playful kinetic type systems.',
};

export const NOW_TESTING_EXPERIMENTS: TestingExperiment[] = [
  {
    id: 'spatial-pad',
    title: 'Audiolys Web Synth · Patch 04',
    stage: 'In Bench Testing',
    started: 'Nov 2026',
    iteration: 'Iteration 04',
    progress: 75,
    summary:
      'Testing low-latency Web Audio spatial panning paired with weighted rotary encoder physics on desktop and touchscreens.',
    stack: 'TypeScript · Web Audio API · Canvas 2D',
    checklist: [
      { id: 'sp-1', label: 'Lock 60fps pointer-drag rotary inertia curve', done: true },
      { id: 'sp-2', label: 'Balance binaural convolution impulse dry/wet mix', done: true },
      { id: 'sp-3', label: 'Add touch-friendly multi-finger XY pad gestures', done: true },
      { id: 'sp-4', label: 'Export clean 16-bar JSON patch snapshots', done: false },
    ],
    fieldNote:
      'Replacing linear drag mapping with logarithmic velocity damping made subtle filter sweeps feel surprisingly physical on mobile glass.',
  },
  {
    id: 'eink-reader',
    title: 'Era Pocket E-Ink · Firmware Rev B',
    stage: 'Field Calibration',
    started: 'Oct 2026',
    iteration: 'Revision B',
    progress: 60,
    summary:
      'Calibrating solar trickle-charge curves and distraction-free daily agenda typography on a 4.2-inch matte e-paper screen.',
    stack: 'Embedded Rust · E-Paper LUT · Solar PMIC',
    checklist: [
      { id: 'ei-1', label: 'Verify zero-ghosting partial refresh under 350ms', done: true },
      { id: 'ei-2', label: 'Measure indoor desk lamp solar harvest baseline', done: true },
      { id: 'ei-3', label: 'Finalize high-contrast 1-bit weather iconography', done: false },
      { id: 'ei-4', label: 'Run 14-day continuous battery autonomy check', done: false },
    ],
    fieldNote:
      'Switching to a custom 14px bitmap sans cut partial screen flicker in half while keeping morning weather forecasts legible from arm’s length.',
  },
];

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: 'audiolys',
    title: 'Audiolys Spatial Pad',
    category: 'Audio Hardware & Web',
    year: '2026',
    summary:
      'Brushed aluminum USB-C MIDI controller paired with a browser-based spatial delay and feedback sculpting surface.',
    imagePath: '/src/assets/images/showcase_spatial_audio_1795848959853.jpg',
    imageAlt: 'Minimalist brushed aluminum spatial audio controller prototype with matte black dials on a studio desk',
    fallbackGradient: 'from-cyan-500/20 via-slate-200 to-sky-500/20 dark:from-cyan-500/20 dark:via-zinc-900 dark:to-sky-500/20',
    stack: ['WebMIDI', 'Web Audio API', 'CNC Aluminum', 'TypeScript'],
    details:
      'Built to bridge physical studio ergonomics with zero-install browser sound design. Ten endless optical encoders map automatically to spatial coordinates, feedback decay, and room damping.',
    highlights: [
      'Sub-8ms round-trip WebMIDI parameter feedback loop',
      'Machined 6061 aluminum enclosure with magnetic felt base',
      'Shareable URL preset encoding with zero server storage',
    ],
    outcome: 'Tested across 18 live ambient sets and open-sourced the rotary inertia math.',
  },
  {
    id: 'geometric-flux',
    title: 'Geometric Flux Type Engine',
    category: 'Kinetic Typography',
    year: '2026',
    summary:
      'Variable-font grid playground where editorial headlines bend smoothly around cursor gravity and scroll rhythm.',
    imagePath: '/src/assets/images/showcase_kinetic_type_1795848959838.jpg',
    imageAlt: 'Studio monitor displaying a bold geometric black-and-paper kinetic typography layout in a sunlit design lab',
    fallbackGradient: 'from-orange-500/20 via-stone-200 to-amber-500/20 dark:from-orange-500/20 dark:via-zinc-900 dark:to-amber-500/20',
    stack: ['React', 'Variable Fonts', 'SVG Path Morph', 'CSS Grid'],
    details:
      'An exploration of Swiss modernist grids loosened by spring-driven typographic interpolation. Designers can tweak baseline tension, optical weight, and export clean poster frames.',
    highlights: [
      'GPU-composited transform interpolation with reduced-motion fallback',
      'Live poster grid presets with instant light and dark paper modes',
      'Exportable crisp vector SVG snapshots directly from the browser',
    ],
    outcome: 'Featured in two independent typography newsletters and used for three exhibition posters.',
  },
  {
    id: 'era-eink',
    title: 'Era Solar Focus Companion',
    category: 'Calm Hardware',
    year: '2026',
    summary:
      'Pocket-sized e-ink desk tile displaying today’s deep-work blocks and local weather, topped up by ambient window light.',
    imagePath: '/src/assets/images/showcase_solar_eink_1795848959822.jpg',
    imageAlt: 'Pocket-sized matte charcoal aluminum e-ink focus and weather device resting on smooth travertine stone',
    fallbackGradient: 'from-lime-500/20 via-zinc-200 to-emerald-500/20 dark:from-lime-500/20 dark:via-zinc-900 dark:to-emerald-500/20',
    stack: ['E-Ink Display', 'Solar Harvesting', 'BLE Sync', '1-Bit UI'],
    details:
      'Designed as an antidote to phone notifications during deep studio sessions. It pulls only three daily focus blocks and a 3-day weather strip once each morning.',
    highlights: [
      'Monocrystalline solar strip maintains charge near a bright window',
      'Custom 1-bit pixel weather icons tuned for high-glare readability',
      'Single tactile side button toggles focus timer or calendar view',
    ],
    outcome: 'Daily driver on the studio desk for 4 months running without a USB-C top-up.',
  },
];

export const PROJECT_IDEAS: ProjectIdea[] = [
  {
    id: 'idea-1',
    title: 'Ambient Rain & Mechanical Key Mixer',
    category: 'Audio & Focus',
    scope: 'Afternoon Hack',
    pitch:
      'A tactile 4-fader browser soundboard blending procedural rain, tape hiss, cafe murmur, and synthesized mechanical switch clicks.',
    stack: 'React · Web Audio API · Noise Buffers',
  },
  {
    id: 'idea-2',
    title: 'Contrast-First Palette Lab',
    category: 'Design Tooling',
    scope: 'Weekend Sprint',
    pitch:
      'Pick one accent color and instantly generate accessible light/dark UI surface tokens with live WCAG AA contrast badges.',
    stack: 'TypeScript · OKLCH Color Math · Tailwind',
  },
  {
    id: 'idea-3',
    title: 'Offline Field Sketchbook PWA',
    category: 'Creative Web',
    scope: 'Weekend Sprint',
    pitch:
      'A distraction-free monochrome canvas for quick architecture diagrams and timestamped studio notes stored purely in IndexedDB.',
    stack: 'Canvas 2D · IndexedDB · Service Worker',
  },
  {
    id: 'idea-4',
    title: 'Polyrhythm Metronome Ring',
    category: 'Music Tech',
    scope: 'Afternoon Hack',
    pitch:
      'Visualize 3-against-4 and 5-against-7 beats on concentric rotating rings with crisp click tones and tap-tempo sync.',
    stack: 'SVG Geometry · Web Audio Clock · React',
  },
  {
    id: 'idea-5',
    title: 'Sunlit Hour Window Planner',
    category: 'Everyday Tool',
    scope: 'Afternoon Hack',
    pitch:
      'Enter your city coordinates to see exact golden hour, blue hour, and harsh midday light windows for photography walks.',
    stack: 'Solar Position Math · LocalStorage · TypeScript',
  },
  {
    id: 'idea-6',
    title: 'Variable Font Specimen Workbench',
    category: 'Typography',
    scope: 'Weekend Sprint',
    pitch:
      'Drop any `.woff2` variable font file onto the page to scrub weight, slant, and optical size axes with real editorial paragraphs.',
    stack: 'FontFace API · FileDrop · CSS Custom Props',
  },
  {
    id: 'idea-7',
    title: 'Tactile Pomodoro Flip Clock',
    category: 'Productivity',
    scope: 'Afternoon Hack',
    pitch:
      'Full-screen Braun-inspired split-flap focus timer with subtle mechanical tick option and keyboard-only session controls.',
    stack: 'CSS 3D Transforms · Web Audio · React',
  },
  {
    id: 'idea-8',
    title: 'Analog Film Receipt Printer',
    category: 'Hardware & IoT',
    scope: 'Deep Dive',
    pitch:
      'Pair a pocket thermal receipt printer via Web Bluetooth to print daily reading highlights or compact pixel-art to-do lists.',
    stack: 'Web Bluetooth · ESC/POS · Dithering',
  },
  {
    id: 'idea-9',
    title: 'Micro-Shader Paper Textures',
    category: 'Graphics',
    scope: 'Weekend Sprint',
    pitch:
      'Interactive WebGL generator for seamless risograph grain, linen paper, and halftone overlays exportable as crisp PNG tiles.',
    stack: 'WebGL2 · GLSL Fragment Shaders · Canvas',
  },
  {
    id: 'idea-10',
    title: 'Keyboard Switch Sound Tester',
    category: 'Audio & Hardware',
    scope: 'Afternoon Hack',
    pitch:
      'Type any paragraph and audition recorded tactile, linear, and clicky switch acoustic profiles with live WPM rhythm metrics.',
    stack: 'Web Audio Sampler · Keydown Events · React',
  },
  {
    id: 'idea-11',
    title: 'Transit Arrival Minimalist Display',
    category: 'Calm Display',
    scope: 'Weekend Sprint',
    pitch:
      'Wall-mountable tablet dashboard formatted like a classic Swiss railway split-flap board showing local departures and weather.',
    stack: 'Open Transit Feeds · Tabular Typography · PWA',
  },
  {
    id: 'idea-12',
    title: 'Interactive CSS Bezier Curve Toy',
    category: 'Motion Design',
    scope: 'Afternoon Hack',
    pitch:
      'Drag cubic-bezier handles and immediately test how the easing curve feels on drawers, cards, and springy toggle switches.',
    stack: 'SVG Handles · Pointer Events · CSS Transitions',
  },
];
