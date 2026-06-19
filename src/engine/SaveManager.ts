import type { SaveData } from './types';

/**
 * Thin, defensive wrapper around localStorage for persistent progress.
 *
 * Saves are versioned; if the schema version changes or the data is corrupt we
 * discard rather than crash. All access is try/caught so private-mode browsers
 * (where localStorage throws) degrade gracefully to a no-save experience.
 */
const STORAGE_KEY = 'lumenarchive.save.v1';
export const SAVE_VERSION = 1;

export class SaveManager {
  static available(): boolean {
    try {
      const probe = '__lumen_probe__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  }

  static save(data: SaveData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* storage full or unavailable — ignore, gameplay continues in-memory */
    }
  }

  static load(): SaveData | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SaveData;
      if (parsed.version !== SAVE_VERSION) return null;
      if (!parsed.variables || typeof parsed.currentNode !== 'string') return null;
      return parsed;
    } catch {
      return null;
    }
  }

  static hasSave(): boolean {
    return this.load() !== null;
  }

  static clear(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
}
