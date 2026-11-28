export type AccentPreference = 'zinc' | 'indigo' | 'emerald';

export const PROFILE = {
  monogram: 'SV',
  name: 'Sipiliano Vahai',
  role: 'Systems & Interface Engineer',
  handle: '@sipilianovahai',
  email: 'hello@sipiliano.dev',
};

export const ACCENT_OPTIONS: {
  id: AccentPreference;
  label: string;
  swatch: string;
}[] = [
  { id: 'zinc', label: 'Zinc', swatch: '#FAFAFA' },
  { id: 'indigo', label: 'Indigo', swatch: '#6366F1' },
  { id: 'emerald', label: 'Emerald', swatch: '#10B981' },
];

export const PIXEL_PALETTE: {
  id: string;
  label: string;
  hex: string;
}[] = [
  { id: 'snow', label: 'White', hex: '#FAFAFA' },
  { id: 'indigo', label: 'Indigo', hex: '#6366F1' },
  { id: 'emerald', label: 'Emerald', hex: '#10B981' },
  { id: 'sky', label: 'Sky', hex: '#38BDF8' },
  { id: 'amber', label: 'Amber', hex: '#F59E0B' },
  { id: 'rose', label: 'Rose', hex: '#F43F5E' },
];

export const BURST_EMOJIS = ['🔥', '⚡', '🚀', '👀', '🎉'] as const;
export type BurstEmoji = (typeof BURST_EMOJIS)[number];

export const STATUS_PRESETS = [
  'Available / Building',
  'Shipping on Cloudflare',
  'Deep Focus · Do Not Disturb',
  'Testing Live Hardware',
];

export const CANVAS_SIZE = 12;
export const CANVAS_CELLS = CANVAS_SIZE * CANVAS_SIZE;
