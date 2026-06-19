import type { GameVariables } from './types';

/**
 * Decides which ending the player has earned.
 *
 * Endings are NOT chosen by a single final button. The night-three decision
 * sets a flag (decisionHeal / decisionProtect / decisionForce), but whether that
 * intention SUCCEEDS depends on everything accumulated across all three nights —
 * the trust you built, the kindness vs. suspicion in how you treated people.
 *
 *   • Try to heal, but without the trust to carry it -> the truth stays sealed
 *     anyway (Hidden). Compassion alone isn't enough; you had to earn the room.
 *   • Treat people with suspicion throughout, or force the seal -> it breaks.
 *
 * Tuning the game's "feel" is mostly a matter of editing this one function.
 * Returns one of the ending ids defined in src/content/endings.ts.
 */
export function calculateEnding(v: GameVariables): string {
  const totalTrust = Object.values(v.trust).reduce((a, b) => a + b, 0);
  const net = v.kindnessScore - v.suspicionScore;

  // BROKEN — forced the seal, or were hostile enough that trust collapsed.
  if (v.flags.decisionForce || v.suspicionScore - v.kindnessScore >= 4 || totalTrust <= 1) {
    return 'broken';
  }

  // HEALING — chose to face it together AND earned the trust/compassion to
  // actually pull it off. Deliberately the hardest ending to reach.
  if (v.flags.decisionHeal && net >= 3 && totalTrust >= 9) {
    return 'healing';
  }

  // HIDDEN — protected everyone (or tried to heal without the standing to do
  // so); the mystery stays gently sealed. The bittersweet default.
  return 'hidden';
}
