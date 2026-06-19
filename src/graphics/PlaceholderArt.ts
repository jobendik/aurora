import type { Character } from '../engine/types';
import type { AssetProvider } from './AssetProvider';

/**
 * Generated, dependency-free placeholder art.
 *
 * Portraits are stylized anime-leaning busts drawn as inline SVG and returned
 * as data URIs; backgrounds are layered CSS gradients. Everything is derived
 * from the character's accent color + a stable seed from its id, so each
 * character looks distinct and consistent run to run.
 *
 * This intentionally implements the SAME `AssetProvider` interface as a future
 * real-art provider, so swapping is a one-line change (see AssetProvider.ts).
 */
export class PlaceholderArtProvider implements AssetProvider {
  private cache = new Map<string, string>();

  portrait(character: Character, mood: string): string {
    const key = `${character.id}:${mood}`;
    const cached = this.cache.get(key);
    if (cached) return cached;
    const svg = buildPortraitSvg(character, mood);
    const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    this.cache.set(key, uri);
    return uri;
  }

  background(key: string): string {
    return BACKGROUNDS[key] ?? BACKGROUNDS.archive;
  }
}

// ---------------------------------------------------------------------------
// Backgrounds — layered CSS gradients. Add a key here to add a new scene.
// ---------------------------------------------------------------------------

const BACKGROUNDS: Record<string, string> = {
  // Warm lantern interior washed with cool moonlight.
  archive:
    'radial-gradient(120% 80% at 78% 8%, rgba(189,208,255,0.30), transparent 55%),' +
    'radial-gradient(90% 70% at 18% 96%, rgba(255,196,128,0.20), transparent 60%),' +
    'linear-gradient(170deg, #131a3a 0%, #0d1330 45%, #0a0f26 100%)',
  // Tall arched window with a low moon.
  window:
    'radial-gradient(40% 30% at 72% 22%, rgba(253,246,201,0.55), rgba(189,208,255,0.10) 45%, transparent 70%),' +
    'linear-gradient(180deg, #0c1230 0%, #0c1638 50%, #0a1026 100%)',
  // Close on the memory desk — intimate, candlelit.
  desk:
    'radial-gradient(80% 60% at 50% 110%, rgba(255,184,120,0.30), transparent 60%),' +
    'linear-gradient(0deg, #1a1330 0%, #0e1130 60%, #0a0d24 100%)',
  // Rainy night — cooler, streaked.
  rain:
    'repeating-linear-gradient(102deg, rgba(180,200,255,0.05) 0 2px, transparent 2px 9px),' +
    'radial-gradient(100% 80% at 80% 0%, rgba(150,180,255,0.22), transparent 55%),' +
    'linear-gradient(175deg, #0c1330 0%, #0a1030 55%, #080b22 100%)',
  // Deeper, colder part of the archive.
  deep:
    'radial-gradient(90% 70% at 50% 0%, rgba(120,140,220,0.20), transparent 55%),' +
    'linear-gradient(180deg, #0a1230 0%, #0a0e28 55%, #06081c 100%)',
  // Pale, hopeful dawn — healing ending.
  dawn:
    'radial-gradient(80% 60% at 50% 8%, rgba(255,224,196,0.55), transparent 60%),' +
    'linear-gradient(180deg, #2a2350 0%, #4a3a64 45%, #b88a8a 100%)',
  // Hollow dark — broken ending.
  void:
    'radial-gradient(60% 50% at 50% 40%, rgba(70,40,90,0.45), transparent 70%),' +
    'linear-gradient(180deg, #0a0712 0%, #05030a 100%)',
  // Sealed, secret-keeping calm — hidden ending.
  veil:
    'radial-gradient(70% 55% at 50% 12%, rgba(150,170,230,0.28), transparent 60%),' +
    'linear-gradient(180deg, #10163a 0%, #0b1130 60%, #090c24 100%)',
};

// ---------------------------------------------------------------------------
// Portrait generation
// ---------------------------------------------------------------------------

/** Mood → facial parameters. Unknown moods fall back to `neutral`. */
interface MoodSpec {
  brow: number; // vertical brow offset (px). negative = raised
  eyeOpen: number; // 0..1 eyelid openness
  mouth: 'soft' | 'smile' | 'frown' | 'open' | 'flat';
  blush: number; // 0..1
}

const MOODS: Record<string, MoodSpec> = {
  neutral: { brow: 0, eyeOpen: 1, mouth: 'soft', blush: 0.25 },
  soft: { brow: 1, eyeOpen: 0.9, mouth: 'soft', blush: 0.4 },
  smile: { brow: -1, eyeOpen: 0.85, mouth: 'smile', blush: 0.5 },
  warm: { brow: -1, eyeOpen: 0.9, mouth: 'smile', blush: 0.55 },
  sad: { brow: 3, eyeOpen: 0.8, mouth: 'frown', blush: 0.2 },
  worried: { brow: 2, eyeOpen: 1, mouth: 'frown', blush: 0.2 },
  afraid: { brow: 2, eyeOpen: 1.1, mouth: 'open', blush: 0.15 },
  surprised: { brow: -3, eyeOpen: 1.2, mouth: 'open', blush: 0.3 },
  distant: { brow: 1, eyeOpen: 0.7, mouth: 'flat', blush: 0.15 },
  intense: { brow: -2, eyeOpen: 1, mouth: 'flat', blush: 0.2 },
};

/** Deterministic small integer hash from a string (for stable per-character variation). */
function seedFrom(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function lighten(hex: string, amount: number): string {
  const c = hex.replace('#', '');
  const n = parseInt(c.length === 3 ? c.replace(/(.)/g, '$1$1') : c, 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  r = Math.round(r + (255 - r) * amount);
  g = Math.round(g + (255 - g) * amount);
  b = Math.round(b + (255 - b) * amount);
  return `rgb(${r},${g},${b})`;
}

function darken(hex: string, amount: number): string {
  const c = hex.replace('#', '');
  const n = parseInt(c.length === 3 ? c.replace(/(.)/g, '$1$1') : c, 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  r = Math.round(r * (1 - amount));
  g = Math.round(g * (1 - amount));
  b = Math.round(b * (1 - amount));
  return `rgb(${r},${g},${b})`;
}

function buildPortraitSvg(character: Character, mood: string): string {
  const m = MOODS[mood] ?? MOODS.neutral;
  const seed = seedFrom(character.portraitKey || character.id);
  const accent = character.color;
  const hair = accent;
  const hairDark = darken(accent, 0.35);
  const hairLight = lighten(accent, 0.35);
  const cloth = darken(accent, 0.2);
  const skin = '#f6e2d2';
  const skinShade = '#e7c5b1';
  const lineColor = '#241a33';

  // Per-character variation.
  const hairStyle = seed % 3; // 0 long, 1 bob, 2 swept
  const eyeColor = ['#6fd1ff', '#ffd36f', '#c79bff', '#8affc0'][seed % 4];
  const ornament = ['star', 'gem', 'moon', 'none'][seed % 4];

  const cx = 240;
  const eyeY = 300 + m.brow;
  const eyeRy = 26 * m.eyeOpen;

  const mouthPath = buildMouth(cx, 372, m.mouth);
  const hairFront = buildHairFront(cx, hairStyle, hairLight);
  const hairBack = buildHairBack(cx, hairStyle, hairDark);

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640" width="480" height="640" role="img" aria-label="${esc(character.name)}">
  <defs>
    <radialGradient id="glow" cx="50%" cy="38%" r="62%">
      <stop offset="0%" stop-color="${hairLight}" stop-opacity="0.55"/>
      <stop offset="55%" stop-color="${accent}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cloth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${lighten(cloth, 0.1)}"/>
      <stop offset="100%" stop-color="${darken(cloth, 0.25)}"/>
    </linearGradient>
    <linearGradient id="hairg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${hairLight}"/>
      <stop offset="60%" stop-color="${hair}"/>
      <stop offset="100%" stop-color="${hairDark}"/>
    </linearGradient>
  </defs>

  <rect width="480" height="640" fill="url(#glow)"/>

  <!-- back hair -->
  ${hairBack}

  <!-- shoulders / clothing -->
  <path d="M90 640 Q120 470 240 452 Q360 470 390 640 Z" fill="url(#cloth)"/>
  <path d="M240 452 L240 640" stroke="${darken(cloth, 0.4)}" stroke-width="3" opacity="0.5"/>
  <path d="M205 470 Q240 510 275 470 L240 452 Z" fill="${skinShade}"/>

  <!-- neck -->
  <rect x="216" y="408" width="48" height="60" rx="20" fill="${skinShade}"/>

  <!-- face -->
  <path d="M168 300 Q168 218 240 210 Q312 218 312 300 Q312 392 240 416 Q168 392 168 300 Z" fill="${skin}"/>
  <path d="M168 300 Q176 360 240 416 Q200 392 188 330 Z" fill="${skinShade}" opacity="0.55"/>

  <!-- blush -->
  <ellipse cx="198" cy="352" rx="20" ry="11" fill="#ff9bb0" opacity="${(m.blush * 0.5).toFixed(2)}"/>
  <ellipse cx="282" cy="352" rx="20" ry="11" fill="#ff9bb0" opacity="${(m.blush * 0.5).toFixed(2)}"/>

  <!-- eyes -->
  <g>
    <ellipse cx="206" cy="${eyeY}" rx="20" ry="${eyeRy.toFixed(1)}" fill="#fff"/>
    <ellipse cx="274" cy="${eyeY}" rx="20" ry="${eyeRy.toFixed(1)}" fill="#fff"/>
    <circle cx="208" cy="${eyeY}" r="${(13 * m.eyeOpen).toFixed(1)}" fill="${eyeColor}"/>
    <circle cx="276" cy="${eyeY}" r="${(13 * m.eyeOpen).toFixed(1)}" fill="${eyeColor}"/>
    <circle cx="208" cy="${eyeY}" r="6" fill="${lineColor}"/>
    <circle cx="276" cy="${eyeY}" r="6" fill="${lineColor}"/>
    <circle cx="203" cy="${(eyeY - 6).toFixed(1)}" r="4" fill="#fff"/>
    <circle cx="271" cy="${(eyeY - 6).toFixed(1)}" r="4" fill="#fff"/>
    <!-- upper lids -->
    <path d="M186 ${eyeY - eyeRy} Q206 ${eyeY - eyeRy - 8} 226 ${eyeY - eyeRy}" stroke="${lineColor}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M254 ${eyeY - eyeRy} Q274 ${eyeY - eyeRy - 8} 294 ${eyeY - eyeRy}" stroke="${lineColor}" stroke-width="4" fill="none" stroke-linecap="round"/>
  </g>

  <!-- brows -->
  <path d="M186 ${eyeY - 34} Q206 ${eyeY - 40} 226 ${eyeY - 33}" stroke="${hairDark}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M254 ${eyeY - 33} Q274 ${eyeY - 40} 294 ${eyeY - 34}" stroke="${hairDark}" stroke-width="5" fill="none" stroke-linecap="round"/>

  <!-- nose + mouth -->
  <path d="M240 348 q4 8 -3 12" stroke="${skinShade}" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${mouthPath}

  <!-- front hair / bangs -->
  ${hairFront}

  <!-- ornament -->
  ${buildOrnament(ornament, accent, hairLight)}
</svg>`.trim();
}

function buildMouth(cx: number, y: number, kind: MoodSpec['mouth']): string {
  const stroke = '#9c5563';
  switch (kind) {
    case 'smile':
      return `<path d="M${cx - 18} ${y} Q${cx} ${y + 16} ${cx + 18} ${y}" stroke="${stroke}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'frown':
      return `<path d="M${cx - 16} ${y + 6} Q${cx} ${y - 8} ${cx + 16} ${y + 6}" stroke="${stroke}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'open':
      return `<ellipse cx="${cx}" cy="${y + 2}" rx="11" ry="14" fill="#8a3a4a"/><path d="M${cx - 11} ${y + 2} Q${cx} ${y + 8} ${cx + 11} ${y + 2}" fill="#c76b7a"/>`;
    case 'flat':
      return `<path d="M${cx - 16} ${y + 2} L${cx + 16} ${y + 2}" stroke="${stroke}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    default: // soft
      return `<path d="M${cx - 14} ${y} Q${cx} ${y + 8} ${cx + 14} ${y}" stroke="${stroke}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  }
}

function buildHairBack(cx: number, style: number, color: string): string {
  if (style === 1) {
    // bob
    return `<path d="M150 300 Q150 180 ${cx} 174 Q330 180 330 300 L330 430 Q300 400 ${cx} 408 Q180 400 150 430 Z" fill="${color}"/>`;
  }
  if (style === 2) {
    // swept long, asymmetric
    return `<path d="M150 320 Q140 180 ${cx} 172 Q336 178 338 330 Q352 520 300 600 L300 470 Q280 440 ${cx} 446 Q190 442 176 480 L170 560 Q146 470 150 320 Z" fill="${color}"/>`;
  }
  // long, symmetric
  return `<path d="M150 330 Q146 180 ${cx} 172 Q334 180 330 330 Q344 540 300 610 L300 470 Q280 442 ${cx} 448 Q200 442 180 470 L180 610 Q136 540 150 330 Z" fill="${color}"/>`;
}

function buildHairFront(cx: number, style: number, light: string): string {
  if (style === 1) {
    // straight bangs
    return `
      <path d="M150 300 Q150 176 ${cx} 172 Q330 176 330 300 Q322 232 ${cx} 232 Q158 232 150 300 Z" fill="url(#hairg)"/>
      <path d="M168 248 Q200 300 232 250 L210 232 Z" fill="url(#hairg)"/>
      <path d="M248 250 Q280 300 312 248 L270 232 Z" fill="url(#hairg)"/>
      <path d="M${cx - 4} 196 q40 6 50 40" stroke="${light}" stroke-width="3" fill="none" opacity="0.6"/>`;
  }
  if (style === 2) {
    // side-swept bangs
    return `
      <path d="M150 300 Q148 176 ${cx} 172 Q332 176 332 300 Q326 224 ${cx - 6} 224 Q176 222 150 300 Z" fill="url(#hairg)"/>
      <path d="M150 300 Q170 248 ${cx + 30} 240 Q220 300 178 322 Z" fill="url(#hairg)"/>
      <path d="M250 238 Q300 270 326 318 L322 256 Z" fill="url(#hairg)"/>
      <path d="M180 210 q60 0 96 44" stroke="${light}" stroke-width="3" fill="none" opacity="0.6"/>`;
  }
  // center-part bangs
  return `
    <path d="M150 300 Q148 176 ${cx} 172 Q332 176 332 300 Q324 226 ${cx} 226 Q156 226 150 300 Z" fill="url(#hairg)"/>
    <path d="M${cx} 226 Q200 250 172 312 L150 300 Q150 240 ${cx} 226 Z" fill="url(#hairg)"/>
    <path d="M${cx} 226 Q280 250 308 312 L330 300 Q330 240 ${cx} 226 Z" fill="url(#hairg)"/>
    <path d="M${cx} 200 q-2 30 -2 44" stroke="${light}" stroke-width="3" fill="none" opacity="0.5"/>`;
}

function buildOrnament(kind: string, accent: string, light: string): string {
  switch (kind) {
    case 'star':
      return `<g transform="translate(310,212)" fill="${light}" opacity="0.95">
        <path d="M0 -14 L4 -4 L15 -3 L6 4 L9 15 L0 8 L-9 15 L-6 4 L-15 -3 L-4 -4 Z"/>
        <circle cx="0" cy="0" r="2.5" fill="#fff"/></g>`;
    case 'gem':
      return `<g transform="translate(310,214)">
        <path d="M0 -12 L11 -3 L0 14 L-11 -3 Z" fill="${light}"/>
        <path d="M0 -12 L11 -3 L0 0 L-11 -3 Z" fill="#fff" opacity="0.7"/></g>`;
    case 'moon':
      return `<g transform="translate(312,212)">
        <circle cx="0" cy="0" r="11" fill="${light}"/>
        <circle cx="4" cy="-2" r="9" fill="${darken(accent, 0.2)}"/></g>`;
    default:
      return '';
  }
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
