import type { Effect, GameVariables, SigilType } from './types';

/**
 * Holds the mutable story variables and provides safe mutators.
 *
 * All gameplay state that influences dialogue, choices, and endings lives here.
 * Nothing else in the engine should mutate variables directly — go through
 * `applyEffect` so changes stay consistent and auditable.
 */
export class GameState {
  variables: GameVariables;

  constructor(initial?: Partial<GameVariables>) {
    this.variables = GameState.freshVariables();
    if (initial) Object.assign(this.variables, initial);
  }

  static freshVariables(): GameVariables {
    return {
      trust: {},
      truthDiscovered: 0,
      kindnessScore: 0,
      suspicionScore: 0,
      memoryFragments: [],
      flags: {},
      sigilsUsed: [],
    };
  }

  /** Apply a content-defined effect to the variables. */
  applyEffect(effect?: Effect): void {
    if (!effect) return;
    const v = this.variables;

    if (effect.trust) {
      for (const [id, delta] of Object.entries(effect.trust)) {
        v.trust[id] = (v.trust[id] ?? 0) + delta;
      }
    }
    if (typeof effect.kindness === 'number') v.kindnessScore += effect.kindness;
    if (typeof effect.suspicion === 'number') v.suspicionScore += effect.suspicion;
    if (typeof effect.truth === 'number') v.truthDiscovered += effect.truth;

    if (effect.fragment && !v.memoryFragments.includes(effect.fragment)) {
      v.memoryFragments.push(effect.fragment);
    }
    if (effect.flag) {
      for (const [key, value] of Object.entries(effect.flag)) {
        v.flags[key] = value;
      }
    }
  }

  recordSigil(sigil: SigilType): void {
    this.variables.sigilsUsed.push(sigil);
  }

  trustOf(characterId: string): number {
    return this.variables.trust[characterId] ?? 0;
  }

  flag(key: string): boolean {
    return Boolean(this.variables.flags[key]);
  }

  reset(): void {
    this.variables = GameState.freshVariables();
  }
}
