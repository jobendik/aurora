import type { Character } from '../engine/types';

/**
 * Abstraction over every visual asset in the game.
 *
 * The rest of the app NEVER hard-codes an image path or an SVG. It asks the
 * active provider for a portrait or a background by key. This is the single
 * seam you swap to replace placeholder art with real drawings:
 *
 *   1. Implement `AssetProvider` (see `RealAssetProvider` sketch below).
 *   2. Call `setAssetProvider(new RealAssetProvider())` once at startup.
 *
 * Nothing else changes — the UI keeps calling `assets.portrait(...)` /
 * `assets.background(...)`.
 */
export interface AssetProvider {
  /**
   * Returns a value usable directly as an <img> `src` (a URL or data URI) for
   * the given character + mood.
   */
  portrait(character: Character, mood: string): string;

  /**
   * Returns a value usable directly as the CSS `background` shorthand for the
   * given scene key (e.g. a gradient stack or `url(...)`).
   */
  background(key: string): string;
}

let active: AssetProvider | null = null;

export function setAssetProvider(provider: AssetProvider): void {
  active = provider;
}

export function getAssetProvider(): AssetProvider {
  if (!active) throw new Error('No AssetProvider set. Call setAssetProvider() at startup.');
  return active;
}

/** Convenience accessor used throughout the UI. */
export const assets = {
  portrait: (character: Character, mood: string) => getAssetProvider().portrait(character, mood),
  background: (key: string) => getAssetProvider().background(key),
};

/*
 * ---------------------------------------------------------------------------
 * SWAPPING IN REAL ART — reference implementation (kept as documentation).
 *
 * Drop real images under `public/art/portraits/<portraitKey>/<mood>.png` and
 * `public/art/backgrounds/<key>.jpg`, then register this provider in main.ts.
 * Because files in `public/` are served at the site root (respecting Vite's
 * `base`), `import.meta.env.BASE_URL` makes the paths GitHub-Pages-safe.
 *
 *   import { setAssetProvider, type AssetProvider } from './graphics/AssetProvider';
 *   import { PlaceholderArtProvider } from './graphics/PlaceholderArt';
 *
 *   class RealAssetProvider implements AssetProvider {
 *     private base = import.meta.env.BASE_URL;
 *     // Fall back to generated art for any asset not yet drawn.
 *     private fallback = new PlaceholderArtProvider();
 *
 *     portrait(character: Character, mood: string): string {
 *       return `${this.base}art/portraits/${character.portraitKey}/${mood}.png`;
 *       // or, with fallback existence checks, defer to this.fallback.portrait(...)
 *     }
 *     background(key: string): string {
 *       return `url("${this.base}art/backgrounds/${key}.jpg") center/cover no-repeat`;
 *     }
 *   }
 *
 *   setAssetProvider(new RealAssetProvider());
 * ---------------------------------------------------------------------------
 */
