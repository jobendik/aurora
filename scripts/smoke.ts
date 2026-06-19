/* Headless engine smoke test: drives full playthroughs and checks endings.
   Run via: npx esbuild scripts/smoke.ts --bundle --platform=node --format=esm | node --input-type=module */
import { StoryEngine, type EngineView } from '../src/engine/StoryEngine';
import { STORY } from '../src/content/story';
import type { SigilType } from '../src/engine/types';

// Minimal localStorage stub so SaveManager works under Node.
const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => store.set(k, v),
  removeItem: (k: string) => store.delete(k),
};

type Strategy = {
  name: string;
  choice: (view: Extract<EngineView, { kind: 'choice' }>) => number;
  sigil: SigilType;
  expect: string;
};

function play(strategy: Strategy): { ending: string; fragments: number; nodes: number } {
  store.clear();
  const engine = new StoryEngine(STORY);
  let ending = '';
  let nodes = 0;
  let guard = 0;

  engine.subscribe((view) => {
    if (++guard > 5000) throw new Error('runaway loop');
    nodes++;
    switch (view.kind) {
      case 'line':
        if (view.canContinue) engine.next();
        break;
      case 'choice':
        engine.choose(strategy.choice(view));
        break;
      case 'sigil':
        engine.pickSigil(strategy.sigil);
        break;
      case 'nightcard':
        engine.beginPendingNight();
        break;
      case 'ending':
        ending = view.ending.id;
        break;
    }
  });

  engine.startNewGame();
  return { ending, fragments: engine.variables.memoryFragments.length, nodes };
}

const strategies: Strategy[] = [
  { name: 'Compassionate / truth-seeking', choice: (v) => (v.choices.length > 1 ? 0 : 0), sigil: 'courage', expect: 'healing' },
  { name: 'Gentle but guarded', choice: () => 1, sigil: 'comfort', expect: 'hidden' },
  { name: 'Pushy / mistrustful', choice: (v) => v.choices.length - 1, sigil: 'truth', expect: 'broken' },
];

let failures = 0;
for (const s of strategies) {
  const r = play(s);
  const ok = r.ending === s.expect;
  if (!ok) failures++;
  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${s.name.padEnd(32)} -> ending=${r.ending} (expected ${s.expect}), fragments=${r.fragments}, nodes=${r.nodes}`,
  );
}

console.log(failures === 0 ? '\nAll endings reachable ✓' : `\n${failures} mismatch(es)`);
process.exit(failures === 0 ? 0 : 1);
