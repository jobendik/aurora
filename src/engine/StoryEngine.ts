import { GameState } from './GameState';
import { SaveManager, SAVE_VERSION } from './SaveManager';
import { calculateEnding } from './EndingCalculator';
import type {
  Character,
  Choice,
  Dynamic,
  Ending,
  GameVariables,
  LogEntry,
  Night,
  SigilType,
  StoryNode,
} from './types';

/** The full content bundle the engine runs on. */
export interface Story {
  nights: Night[];
  characters: Record<string, Character>;
  endings: Record<string, Ending>;
  /** Background key shown before the first line. */
  openingBackground: string;
}

export interface NightHeader {
  index: number;
  total: number;
  title: string;
}

/** Discriminated view model handed to the UI on every state change. */
export type EngineView =
  | {
      kind: 'line';
      background: string;
      speaker: Character | null;
      mood?: string;
      text: string;
      canContinue: boolean;
      night: NightHeader;
    }
  | {
      kind: 'choice';
      background: string;
      speaker: Character | null;
      mood?: string;
      prompt?: string;
      choices: { index: number; text: string; tone?: string }[];
      night: NightHeader;
    }
  | {
      kind: 'sigil';
      background: string;
      speaker: Character | null;
      mood?: string;
      prompt: string;
      night: NightHeader;
    }
  | {
      kind: 'nightcard';
      background: string;
      night: NightHeader;
    }
  | {
      kind: 'ending';
      ending: Ending;
      background: string;
    };

type Listener = (view: EngineView) => void;

function resolve<T>(value: Dynamic<T>, vars: GameVariables): T {
  return typeof value === 'function'
    ? (value as (v: GameVariables) => T)(vars)
    : value;
}

/**
 * Walks the story graph, applies effects, and emits a render-ready view.
 *
 * The engine is UI-agnostic: it knows nothing about the DOM. The UI subscribes
 * via `subscribe()` and reacts to the emitted `EngineView`. This separation is
 * what keeps the presentation layer (and the placeholder art) easy to replace.
 *
 * Navigation rule: side effects (variable mutation + backlog) are applied
 * exactly once, when a node is *entered*. Building the view is pure, so it is
 * safe to re-render — e.g. when resuming a save — without double-counting.
 */
export class StoryEngine {
  private state = new GameState();
  private nightIndex = 0;
  private currentNodeId = '';
  private background: string;
  private log: LogEntry[] = [];
  private view!: EngineView;
  private listeners = new Set<Listener>();
  /** A night queued behind an interstitial "night card". */
  private pendingNight: Night | null = null;

  constructor(private story: Story) {
    this.background = story.openingBackground;
  }

  // ---- subscription -------------------------------------------------------

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    for (const listener of this.listeners) listener(this.view);
  }

  currentView(): EngineView {
    return this.view;
  }

  get variables(): GameVariables {
    return this.state.variables;
  }

  characters(): Record<string, Character> {
    return this.story.characters;
  }

  backlog(): LogEntry[] {
    return this.log;
  }

  // ---- lifecycle ----------------------------------------------------------

  startNewGame(): void {
    this.state.reset();
    this.nightIndex = 0;
    this.log = [];
    this.pendingNight = null;
    this.background = this.story.openingBackground;
    this.enter(this.story.nights[0].entry);
  }

  /** Restore from a save. Returns false if no usable save exists. */
  resume(): boolean {
    const save = SaveManager.load();
    if (!save) return false;
    this.state = new GameState(save.variables);
    this.nightIndex = save.nightIndex;
    this.currentNodeId = save.currentNode;
    this.log = save.log ?? [];
    this.pendingNight = null;
    this.setView(); // pure: no effects re-applied
    this.emit();
    return true;
  }

  // ---- player actions -----------------------------------------------------

  /** Continue a line node. */
  next(): void {
    const node = this.node();
    if (node.type !== 'line' || node.next === undefined) return;
    this.enter(resolve(node.next, this.variables));
  }

  /** Pick visible choice `index` on the current choice node. */
  choose(index: number): void {
    const node = this.node();
    if (node.type !== 'choice') return;
    const choice = this.visibleChoices(node.choices)[index];
    if (!choice) return;
    this.state.applyEffect(choice.effects);
    this.enter(resolve(choice.next, this.variables));
  }

  /** Offer a sigil on the current sigil node. */
  pickSigil(sigil: SigilType): void {
    const node = this.node();
    if (node.type !== 'sigil') return;
    this.state.recordSigil(sigil);
    const outcome = node.outcomes[sigil];
    this.state.applyEffect(outcome.effects);
    this.enter(outcome.next);
  }

  /** Advance past a between-nights interstitial card. */
  beginPendingNight(): void {
    if (!this.pendingNight) return;
    const night = this.pendingNight;
    this.pendingNight = null;
    this.enter(night.entry);
  }

  // ---- internal navigation ------------------------------------------------

  /** Move to a node, applying its one-time entry side effects, then render. */
  private enter(nodeId: string): void {
    this.currentNodeId = nodeId;
    const node = this.node();
    if (node.background) this.background = node.background;

    if (node.type === 'line') {
      this.state.applyEffect(node.effects);
      const speaker = this.speaker(node.speaker);
      this.pushLog(speaker?.name ?? null, resolve(node.text, this.variables));
    }

    this.setView();
    this.persist();
    this.emit();
  }

  /** Build `this.view` from the current node. Pure: never mutates variables. */
  private setView(): void {
    const node = this.node();
    if (node.background) this.background = node.background;

    switch (node.type) {
      case 'line':
        this.view = {
          kind: 'line',
          background: this.background,
          speaker: this.speaker(node.speaker),
          mood: this.resolveMood(node.mood),
          text: resolve(node.text, this.variables),
          canContinue: node.next !== undefined,
          night: this.header(),
        };
        break;
      case 'choice': {
        const visible = this.visibleChoices(node.choices);
        this.view = {
          kind: 'choice',
          background: this.background,
          speaker: this.speaker(node.speaker),
          mood: this.resolveMood(node.mood),
          prompt: node.prompt ? resolve(node.prompt, this.variables) : undefined,
          choices: visible.map((c, i) => ({ index: i, text: c.text, tone: c.tone })),
          night: this.header(),
        };
        break;
      }
      case 'sigil':
        this.view = {
          kind: 'sigil',
          background: this.background,
          speaker: this.speaker(node.speaker),
          mood: this.resolveMood(node.mood),
          prompt: resolve(node.prompt, this.variables),
          night: this.header(),
        };
        break;
      case 'end':
        this.setEndView(node);
        break;
    }
  }

  private setEndView(node: Extract<StoryNode, { type: 'end' }>): void {
    if (node.ending) {
      const id = node.ending === 'auto' ? calculateEnding(this.variables) : node.ending;
      const ending = this.story.endings[id];
      this.background = ending.background;
      this.view = { kind: 'ending', ending, background: this.background };
      return;
    }
    if (node.endNight) {
      const next = this.story.nights[this.nightIndex + 1];
      if (!next) {
        const ending = this.story.endings[calculateEnding(this.variables)];
        this.background = ending.background;
        this.view = { kind: 'ending', ending, background: this.background };
        return;
      }
      this.nightIndex += 1;
      this.pendingNight = next;
      this.view = { kind: 'nightcard', background: this.background, night: this.header() };
    }
  }

  private node(): StoryNode {
    const found = this.findNode(this.currentNodeId);
    if (!found) throw new Error(`Story node not found: "${this.currentNodeId}"`);
    return found;
  }

  private findNode(id: string): StoryNode | undefined {
    for (const night of this.story.nights) {
      const n = night.nodes.find((node) => node.id === id);
      if (n) return n;
    }
    return undefined;
  }

  private visibleChoices(choices: Choice[]): Choice[] {
    return choices.filter((c) => !c.showIf || c.showIf(this.variables));
  }

  private speaker(id?: string): Character | null {
    return id ? this.story.characters[id] ?? null : null;
  }

  private resolveMood(mood?: Dynamic<string>): string | undefined {
    return mood === undefined ? undefined : resolve(mood, this.variables);
  }

  private header(): NightHeader {
    const night = this.story.nights[this.nightIndex];
    return {
      index: this.nightIndex + 1,
      total: this.story.nights.length,
      title: night.title,
    };
  }

  private pushLog(speaker: string | null, text: string): void {
    this.log.push({ speaker, text });
    if (this.log.length > 120) this.log.shift();
  }

  private persist(): void {
    SaveManager.save({
      version: SAVE_VERSION,
      variables: this.variables,
      currentNode: this.currentNodeId,
      nightIndex: this.nightIndex,
      log: this.log,
      updatedAt: Date.now(),
    });
  }
}
