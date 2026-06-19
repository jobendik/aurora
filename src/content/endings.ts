import type { Ending } from '../engine/types';

/**
 * The three endings. Which one the player reaches is decided entirely by
 * src/engine/EndingCalculator.ts from accumulated variables.
 *
 * To add a new ending: add an entry here and a new branch in calculateEnding().
 */
export const ENDINGS: Record<string, Ending> = {
  healing: {
    id: 'healing',
    title: 'The Healing Tide',
    color: '#ffd9a8',
    background: 'dawn',
    body: [
      'You take Wren\'s hand, and Vesper\'s, and together you do not unseal the night ' +
      'so much as you let it finish — gently, the way a held breath is finally released.',
      'The endless dark behind Wren\'s eyes tips at last into morning. Lantern Reach is ' +
      'still gone. But it is grieved now, instead of buried. Remembered, instead of erased.',
      'Seraphine learns the bells were never hers to carry alone. Kestrel keeps a face or ' +
      'two, and his home, and stops running. And Wren — Wren gets to grow up, here, ' +
      'in a place where being remembered is the same as being loved.',
    ],
    epigraph: 'Some memories don\'t need to be kept. They need to be kept company.',
  },

  hidden: {
    id: 'hidden',
    title: 'The Kept Secret',
    color: '#bcd0ff',
    background: 'veil',
    body: [
      'You choose mercy over answers. The seal stays shut, and the night stays soft ' +
      'around Wren like a blanket that will never quite let her wake.',
      'No one is hurt. No one is healed. Seraphine sleeps without nightmares but never ' +
      'learns their source. Kestrel keeps wandering, lantern-lit and lonely. The town of ' +
      'Lantern Reach sinks one fathom deeper into the world\'s forgetting.',
      'You did protect them. You tell yourself that, on the quiet nights — and it is even ' +
      'true. But the archive holds one door you will never again be brave enough to open.',
    ],
    epigraph: 'Kindness and courage are not always the same thing. Tonight, you chose kindness.',
  },

  broken: {
    id: 'broken',
    title: 'The Broken Memory',
    color: '#ff8a8a',
    background: 'void',
    body: [
      'You pushed too hard, or mistrusted too much, and the sealed night could not bear ' +
      'the weight of your certainty. It tears.',
      'Lantern Reach floods out all at once — too fast, too sharp — and Wren comes apart ' +
      'in the current like a paper boat in a storm. Vesper\'s light gutters trying to reach ' +
      'her and cannot. The truth survives. The girl does not.',
      'You have the whole answer now. Every detail, every name. It sits in the archive like ' +
      'cold water, and you are its only Keeper, and there is no one left inside it to tell ' +
      'it to.',
    ],
    epigraph: 'Not every truth is worth the way you reach for it.',
  },
};
