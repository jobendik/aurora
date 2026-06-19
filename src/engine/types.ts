/**
 * Shared type definitions for the Lumenarchive engine.
 *
 * The story is a graph of nodes keyed by id. Content files (src/content/*) build
 * arrays of these nodes; the StoryEngine walks the graph, applies effects, and
 * hands a resolved "view" to the UI. Keeping content as plain data (not code)
 * makes it trivial to add nights/characters without touching the engine.
 */

/** The three "memory sigils" — the lightweight magical mechanic. */
export type SigilType = 'comfort' | 'truth' | 'courage';

export const SIGILS: SigilType[] = ['comfort', 'truth', 'courage'];

/** A value that can either be a constant or computed from the current variables. */
export type Dynamic<T> = T | ((v: GameVariables) => T);

/** All persistent story state. Everything the endings depend on lives here. */
export interface GameVariables {
  /** Trust per character id (0–100-ish, unbounded but clamped on display). */
  trust: Record<string, number>;
  /** How much of the central mystery has been uncovered. */
  truthDiscovered: number;
  /** Compassionate choices accumulate here. */
  kindnessScore: number;
  /** Pushy / mistrustful choices accumulate here. */
  suspicionScore: number;
  /** Collected memory fragments (also used as a soft progress meter). */
  memoryFragments: string[];
  /** Arbitrary named booleans set by content for fine-grained branching. */
  flags: Record<string, boolean>;
  /** Every sigil the player has offered, in order. */
  sigilsUsed: SigilType[];
}

/** A mutation applied to the variables when a node/choice is taken. */
export interface Effect {
  /** Trust deltas keyed by character id, e.g. `{ seraphine: +2 }`. */
  trust?: Record<string, number>;
  kindness?: number;
  suspicion?: number;
  truth?: number;
  /** Add a memory fragment (deduplicated). */
  fragment?: string;
  /** Set named flags. */
  flag?: Record<string, boolean>;
}

/** A selectable response. */
export interface Choice {
  text: string;
  next: Dynamic<string>;
  effects?: Effect;
  /** Optional flavor tag shown subtly on the button. */
  tone?: string;
  /** Hide the choice unless this predicate passes. */
  showIf?: (v: GameVariables) => boolean;
}

interface NodeBase {
  id: string;
  /** Optional background scene key (falls back to the previous background). */
  background?: string;
}

/** A spoken or narrated line. */
export interface LineNode extends NodeBase {
  type: 'line';
  /** Character id of the speaker; omit for narration. */
  speaker?: string;
  /** Mood/expression key for the portrait. */
  mood?: Dynamic<string>;
  text: Dynamic<string>;
  effects?: Effect;
  /** Next node id. If omitted, the engine ends the current night. */
  next?: Dynamic<string>;
}

/** A branching choice point. */
export interface ChoiceNode extends NodeBase {
  type: 'choice';
  speaker?: string;
  mood?: Dynamic<string>;
  /** Optional line shown above the choices. */
  prompt?: Dynamic<string>;
  choices: Choice[];
}

/** The magical interaction: offer one of three sigils. */
export interface SigilNode extends NodeBase {
  type: 'sigil';
  speaker?: string;
  mood?: Dynamic<string>;
  prompt: Dynamic<string>;
  outcomes: Record<SigilType, { next: string; effects?: Effect }>;
}

/** Terminates a night, or the whole game with a computed/explicit ending. */
export interface EndNode extends NodeBase {
  type: 'end';
  /** When true the engine advances to the next night. */
  endNight?: boolean;
  /**
   * Ending id when the game is over. Use 'auto' to let the EndingCalculator
   * pick based on accumulated variables.
   */
  ending?: string;
}

export type StoryNode = LineNode | ChoiceNode | SigilNode | EndNode;

/** Character definition (see src/content/characters.ts). */
export interface Character {
  id: string;
  name: string;
  /** Short role/epithet shown under the name. */
  title: string;
  /** Accent color (hex) for the nameplate + glow. */
  color: string;
  description: string;
  personality: string;
  secret: string;
  dialogueStyle: string;
  /** Key into the AssetProvider for this character's portrait set. */
  portraitKey: string;
  moods: string[];
}

/** A single night chapter. */
export interface Night {
  index: number;
  title: string;
  /** Node id the night starts on. */
  entry: string;
  nodes: StoryNode[];
}

/** A possible ending. */
export interface Ending {
  id: string;
  title: string;
  /** Accent color for the ending card. */
  color: string;
  /** Background scene key for the ending screen. */
  background: string;
  /** Multi-paragraph closing text. */
  body: string[];
  /** One-line epilogue / "thank you for playing" flavor. */
  epigraph: string;
}

/** A line recorded in the backlog. */
export interface LogEntry {
  speaker: string | null;
  text: string;
}

/** Persisted save payload. */
export interface SaveData {
  version: number;
  variables: GameVariables;
  currentNode: string;
  nightIndex: number;
  log: LogEntry[];
  updatedAt: number;
}
