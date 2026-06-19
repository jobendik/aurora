/** Persisted UI preferences (text speed). Kept separate from the save file. */

export type TextSpeed = 'slow' | 'normal' | 'fast' | 'instant';

/** Milliseconds per character for the typewriter, by speed. */
export const SPEED_MS: Record<TextSpeed, number> = {
  slow: 42,
  normal: 22,
  fast: 10,
  instant: 0,
};

const KEY = 'lumenarchive.settings.v1';

export interface Settings {
  textSpeed: TextSpeed;
}

const DEFAULTS: Settings = { textSpeed: 'normal' };

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return { ...DEFAULTS, ...parsed };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}
