export type AccentThemeId = 'vercel-white' | 'linear-indigo' | 'cyber-cyan' | 'emerald';
export type SurfaceMode = 'obsidian' | 'void';

export interface AccentThemeOption {
  id: AccentThemeId;
  label: string;
  swatch: string;
  description: string;
}

export interface NowBuildingTab {
  id: string;
  label: string;
  projectTitle: string;
  subtitle: string;
  metrics: { label: string; value: string }[];
  nodes: { id: string; title: string; meta: string }[];
}

export interface ShippedBuild {
  id: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  imagePath: string;
  imageAlt: string;
  stack: string[];
  details: string;
  highlights: string[];
}

export interface CommandIdea {
  id: string;
  command: string;
  title: string;
  category: string;
  scope: string;
  pitch: string;
  stack: string;
}

export interface DockTool {
  id: string;
  name: string;
  shortLabel: string;
  role: string;
  note: string;
}

export const ACCENT_THEMES: AccentThemeOption[] = [
  {
    id: 'vercel-white',
    label: 'Vercel White',
    swatch: '#fafafa',
    description: 'High-contrast monochrome titanium sheen',
  },
  {
    id: 'linear-indigo',
    label: 'Linear Indigo',
    swatch: '#818cf8',
    description: 'Precision violet-indigo studio glow',
  },
  {
    id: 'cyber-cyan',
    label: 'Cyber Cyan',
    swatch: '#22d3ee',
    description: 'Electric cyan hardware trace',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    swatch: '#34d399',
    description: 'Clean signal green telemetry glow',
  },
];

export const NOW_BUILDING_TABS: NowBuildingTab[] = [
  {
    id: 'ui-engine',
    label: 'UI Engine',
    projectTitle: 'Vortex Canvas & Spring Primitives',
    subtitle:
      'Composable dark-mode interface primitives with pointer-tracked spotlights, spring physics, and zero-layout-shift transitions.',
    metrics: [
      { label: 'Frame Budget', value: '120Hz' },
      { label: 'Bundle Footprint', value: '14.2 kB' },
      { label: 'Active Components', value: '18' },
    ],
    nodes: [
      { id: 'n1', title: 'Spotlight Surface', meta: 'Pointer radial tracking' },
      { id: 'n2', title: 'Command Palette', meta: 'Keyboard-first ⌘K flow' },
      { id: 'n3', title: 'Dock Physics', meta: 'Proximity spring scale' },
    ],
  },
  {
    id: 'spatial-audio',
    label: 'Spatial Audio',
    projectTitle: 'Audiolys Browser DSP Patch 04',
    subtitle:
      'Low-latency Web Audio spatial delay matrix coupled with weighted rotary inertia curves for desktop and touch glass.',
    metrics: [
      { label: 'Audio Latency', value: '6.4 ms' },
      { label: 'Sample Rate', value: '48 kHz' },
      { label: 'Encoder Channels', value: '10' },
    ],
    nodes: [
      { id: 'a1', title: 'Binaural Panner', meta: 'HRTF azimuth field' },
      { id: 'a2', title: 'Tape Feedback', meta: 'Soft saturation loop' },
      { id: 'a3', title: 'Patch Snapshot', meta: 'URL state encoder' },
    ],
  },
  {
    id: 'edge-sync',
    label: 'Edge Static',
    projectTitle: 'Zero-Server Workers Pipeline',
    subtitle:
      'Ultra-fast static personal hubs deployed directly to Cloudflare Workers Static Assets with instant global edge caching.',
    metrics: [
      { label: 'Cold Boot', value: '0 ms' },
      { label: 'Asset Cache', value: 'Edge CDN' },
      { label: 'Runtime Deps', value: 'Static' },
    ],
    nodes: [
      { id: 'e1', title: 'Vite Rollup', meta: 'Tree-shaken ES chunks' },
      { id: 'e2', title: 'SPA Fallback', meta: 'Wrangler static routing' },
      { id: 'e3', title: 'Local Storage', meta: 'Zero-DB state sync' },
    ],
  },
];

export const SHIPPED_BUILDS: ShippedBuild[] = [
  {
    id: 'audiolys',
    title: 'Audiolys Spatial Pad',
    category: 'Audio Hardware',
    year: '2026',
    summary: 'Anodized aluminum MIDI controller paired with a browser spatial synth.',
    imagePath: '/src/assets/images/showcase_spatial_audio_1795848959853.jpg',
    imageAlt: 'Brushed aluminum spatial audio controller prototype with matte black rotary encoders',
    stack: ['WebMIDI', 'Web Audio API', 'TypeScript', 'CNC 6061'],
    details:
      'Engineered by Sipiliano Vahai to merge tactile hardware knobs with instant browser synthesis. Every optical encoder syncs bi-directionally over WebMIDI with zero driver setup.',
    highlights: [
      'Sub-8ms parameter round-trip with logarithmic velocity curves',
      'Shareable URL patch presets stored without any backend',
      'Custom CNC-milled enclosure with weighted felt studio base',
    ],
  },
  {
    id: 'geometric-flux',
    title: 'Geometric Flux Engine',
    category: 'Kinetic Type',
    year: '2026',
    summary: 'Swiss grid playground where variable typography bends to pointer gravity.',
    imagePath: '/src/assets/images/showcase_kinetic_type_1795848959838.jpg',
    imageAlt: 'Studio monitor displaying geometric kinetic typography layout on a dark minimal desk',
    stack: ['React 19', 'Variable Fonts', 'Motion', 'SVG Geometry'],
    details:
      'An editorial motion study exploring how rigid typographic grids deform fluidly under spring physics while honoring strict reduced-motion accessibility.',
    highlights: [
      'GPU-composited transform interpolation at 120fps',
      'Live axis scrubbing for weight, optical size, and slant',
      'One-click crisp vector SVG poster export',
    ],
  },
  {
    id: 'era-eink',
    title: 'Era Solar Companion',
    category: 'Calm Hardware',
    year: '2026',
    summary: 'Pocket e-ink focus & weather tile powered by ambient window light.',
    imagePath: '/src/assets/images/showcase_solar_eink_1795848959822.jpg',
    imageAlt: 'Matte charcoal aluminum solar e-ink daily focus companion device on travertine stone',
    stack: ['E-Ink LUT', 'Embedded Rust', 'Solar PMIC', '1-Bit UI'],
    details:
      'A distraction-free desk companion displaying three daily focus blocks and local weather forecasts in crisp 1-bit ink, sustained by an integrated solar strip.',
    highlights: [
      'Zero-flicker partial screen refresh under 350ms',
      'Four months of desk autonomy without cable charging',
      'Custom pixel iconography calibrated for glare-free viewing',
    ],
  },
];

export const COMMAND_IDEAS: CommandIdea[] = [
  {
    id: 'cmd-1',
    command: 'init spatial-rain-mixer',
    title: 'Procedural Rain & Keyswitch Studio',
    category: 'Audio & Focus',
    scope: 'Afternoon Hack',
    pitch:
      '4-channel Web Audio soundboard blending real-time pink-noise rain, vinyl warmth, and synthesized mechanical switch clicks.',
    stack: 'React · Web Audio API · Canvas',
  },
  {
    id: 'cmd-2',
    command: 'build oklch-token-forge',
    title: 'OKLCH Dark-Mode Contrast Forge',
    category: 'Design Systems',
    scope: 'Weekend Sprint',
    pitch:
      'Generate perceptually uniform dark UI surface scales with automated APCA/WCAG AA contrast verification badges.',
    stack: 'TypeScript · OKLCH Math · Tailwind v4',
  },
  {
    id: 'cmd-3',
    command: 'launch polyrhythm-ring',
    title: 'Concentric Polyrhythm Sequencer',
    category: 'Music Tech',
    scope: 'Afternoon Hack',
    pitch:
      'Visualize 3-against-4 and 5-against-7 subdivisions on rotating orbital rings with crisp click synth hits.',
    stack: 'SVG Geometry · Web Audio Clock · Motion',
  },
  {
    id: 'cmd-4',
    command: 'spawn glsl-grain-lab',
    title: 'Risograph & Paper Shader Studio',
    category: 'WebGL Graphics',
    scope: 'Weekend Sprint',
    pitch:
      'Interactive GLSL fragment workbench generating seamless film grain, halftone screens, and metallic noise tiles.',
    stack: 'WebGL2 · GLSL · Blob Export',
  },
  {
    id: 'cmd-5',
    command: 'create split-flap-focus',
    title: 'Braun-Inspired Split-Flap Timer',
    category: 'Productivity',
    scope: 'Afternoon Hack',
    pitch:
      'Keyboard-driven full-screen deep-work clock with realistic CSS 3D flap flips and subtle acoustic click cues.',
    stack: 'CSS 3D · Motion · Keyboard Shortcuts',
  },
  {
    id: 'cmd-6',
    command: 'deploy bezier-spring-toy',
    title: 'Interactive Spring & Easing Playground',
    category: 'Motion Design',
    scope: 'Afternoon Hack',
    pitch:
      'Tweak stiffness, damping, and mass live while testing real drawer, toast, and card press micro-interactions.',
    stack: 'Motion · Pointer Events · SVG',
  },
  {
    id: 'cmd-7',
    command: 'craft thermal-receipt-cli',
    title: 'Web Bluetooth Pocket Printer Companion',
    category: 'Hardware & IoT',
    scope: 'Deep Dive',
    pitch:
      'Dither monochrome pixel sketches and daily sprint cards in the browser and print straight to a thermal pocket printer.',
    stack: 'Web Bluetooth · ESC/POS · Floyd-Steinberg',
  },
  {
    id: 'cmd-8',
    command: 'open font-axis-inspector',
    title: 'Drag-and-Drop Variable Font Lab',
    category: 'Typography',
    scope: 'Weekend Sprint',
    pitch:
      'Drop any .woff2 variable font onto the canvas to scrub weight, width, and optical axes with live CSS export.',
    stack: 'FontFace API · CSS Vars · React',
  },
  {
    id: 'cmd-9',
    command: 'sync sunlit-golden-hour',
    title: 'Local Golden Hour Window Tracker',
    category: 'Everyday Tool',
    scope: 'Afternoon Hack',
    pitch:
      'Compute exact solar elevation windows for photography walks and warm-light desk breaks purely offline.',
    stack: 'Solar Math · LocalStorage · TypeScript',
  },
];

export const TECH_DOCK_ITEMS: DockTool[] = [
  {
    id: 'react',
    name: 'React 19',
    shortLabel: 'Re',
    role: 'UI Architecture',
    note: 'Concurrent UI trees, declarative state, and zero-flicker transitions.',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    shortLabel: 'TS',
    role: 'Type Safety',
    note: 'Strict static contracts for design tokens, audio DSP nodes, and data schemas.',
  },
  {
    id: 'tailwind',
    name: 'Tailwind v4',
    shortLabel: 'TW',
    role: 'Styling Engine',
    note: 'Oxide-powered utility tokens paired with live CSS custom property themes.',
  },
  {
    id: 'motion',
    name: 'Motion',
    shortLabel: 'Mo',
    role: 'Spring Physics',
    note: 'Shared layoutId tabs, proximity dock magnification, and GPU transforms.',
  },
  {
    id: 'webaudio',
    name: 'Web Audio',
    shortLabel: 'Au',
    role: 'Browser DSP',
    note: 'Real-time spatial panning, convolution reverbs, and sub-10ms synth graphs.',
  },
  {
    id: 'webgl',
    name: 'Three.js / GLSL',
    shortLabel: '3D',
    role: 'Shaders & 3D',
    note: 'Procedural grain shaders, lighting probes, and interactive spatial viewports.',
  },
  {
    id: 'cloudflare',
    name: 'Workers Static',
    shortLabel: 'CF',
    role: 'Edge Delivery',
    note: 'Zero-backend static asset hosting on Cloudflare global edge via Wrangler.',
  },
  {
    id: 'figma',
    name: 'Figma Systems',
    shortLabel: 'Fg',
    role: 'Visual Craft',
    note: 'Component token parity, hairline geometry, and kinetic prototypes.',
  },
];

export const MARQUEE_DISCIPLINES = [
  'Dark-Mode Design Systems',
  'Spring Physics & Micro-Interactions',
  'Web Audio Synthesis',
  'Command-K Interfaces',
  'Edge Static Architecture',
  'Tactile Hardware Prototypes',
  'Variable Font Engineering',
  'Shader & Grain Aesthetics',
];
