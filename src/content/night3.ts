import type { Night } from '../engine/types';

/**
 * Night Three — "The Child Inside the Seal"
 * Visitor: Wren. The mystery resolves. The ending is NOT chosen by the final
 * button — the last node is `ending: 'auto'`, and the EndingCalculator reads
 * everything the player has accumulated across all three nights.
 */
export const NIGHT_THREE: Night = {
  index: 2,
  title: 'Night Three — The Child Inside the Seal',
  entry: 'n3_open',
  nodes: [
    {
      id: 'n3_open',
      type: 'line',
      background: 'deep',
      text:
        'Tonight the archive feels deeper than it is, as if the shelves go down into ' +
        'cold water. Mother Vesper waits by the oldest door — one you have never seen open.',
      next: 'n3_confess',
    },
    {
      id: 'n3_confess',
      type: 'line',
      speaker: 'vesper',
      mood: 'sad',
      text:
        '"I was the Keeper before you," she says. The light that is her body wavers. ' +
        '"Twelve years ago the moon-tide took Lantern Reach in one night. I could not save ' +
        'the town. So I did the only mercy left: I gathered the memory of it, and I sealed it."',
      effects: { truth: 1, fragment: 'Vesper was the old Keeper who sealed the Tide.' },
      next: 'n3_confess2',
    },
    {
      id: 'n3_confess2',
      type: 'line',
      speaker: 'vesper',
      mood: 'worried',
      text:
        '"But I sealed something else inside it, too. My daughter. She was dying in the ' +
        'water. I could not pull her out — so I hid her within the memory, where the night ' +
        'never ends and she could never drown. I told myself it was saving her."',
      effects: { truth: 2, fragment: 'Vesper hid her dying daughter inside the sealed memory.' },
      next: 'n3_arrive',
    },
    {
      id: 'n3_arrive',
      type: 'line',
      text:
        'The bell rings — small, uncertain. A girl slips in, half-lost in a scarf, ' +
        'clutching books and a paper-boat lantern. She looks at Vesper\'s light and her ' +
        'eyes fill, though she says nothing at all.',
      next: 'n3_w1',
    },
    {
      id: 'n3_w1',
      type: 'line',
      speaker: 'wren',
      mood: 'soft',
      text:
        '"I\'m Wren. I came because I remember a town that the books say drowned before ' +
        'I was born. I remember its bells. Its lantern festival. The taste of the sea-fog." ' +
        'She swallows. "How can I remember a place I was never alive to see?"',
      effects: { truth: 1, fragment: 'Wren remembers Lantern Reach though born after it drowned.' },
      next: 'n3_greet',
    },
    {
      id: 'n3_greet',
      type: 'choice',
      speaker: 'wren',
      mood: 'soft',
      prompt: 'She is the thread\'s end. How do you hold this moment?',
      choices: [
        {
          text: 'Kneel to her level. "You\'re not broken. You\'re remembered. Take my hand."',
          tone: 'kind',
          effects: { trust: { wren: 3 }, kindness: 2 },
          next: 'n3_w2',
        },
        {
          text: '"You remember it because you were there — and you never left."',
          tone: 'gentle truth',
          effects: { trust: { wren: 2 }, truth: 1, fragment: 'Wren never truly left the night of the Tide.' },
          next: 'n3_w2',
        },
        {
          text: '"Prove it. Tell me something only a survivor would know."',
          tone: 'testing',
          effects: { trust: { wren: -2 }, suspicion: 2 },
          next: 'n3_w_hurt',
        },
      ],
    },
    {
      id: 'n3_w_hurt',
      type: 'line',
      speaker: 'wren',
      mood: 'afraid',
      text:
        '"You sound like the water," she whispers, stepping back. "It always wanted me ' +
        'to prove I was real, too." Her lantern flickers like it might go out.',
      next: 'n3_w2',
    },
    {
      id: 'n3_w2',
      type: 'line',
      speaker: 'vesper',
      mood: 'sad',
      text:
        '"Wren." Vesper\'s light reaches toward the girl and stops, afraid to touch. ' +
        '"You are the something alive inside the seal. I kept you in the one night I could ' +
        'not bear to end — because ending it meant letting you finish dying. Forgive me."',
      effects: { fragment: 'Wren is the life Vesper hid inside the endless sealed night.' },
      next: 'n3_w3',
    },
    {
      id: 'n3_w3',
      type: 'line',
      speaker: 'wren',
      mood: 'sad',
      text:
        '"Then I\'m not really here." Wren looks at her own hands. "I\'m a memory you ' +
        'couldn\'t close. Every night I walk a town that\'s already gone." She looks up at you. ' +
        '"Keeper — you decide what happens to a memory. So. What happens to me?"',
      next: 'n3_decision',
    },
    {
      id: 'n3_decision',
      type: 'choice',
      speaker: 'wren',
      mood: 'sad',
      prompt:
        'This is the heart of it. (Your answer matters — but so does everything you have ' +
        'already done across these three nights.)',
      choices: [
        {
          text: 'Help her face the truth together, gently, and let the night finally end.',
          tone: 'healing',
          effects: {
            trust: { wren: 3 },
            kindness: 3,
            truth: 2,
            flag: { decisionHeal: true },
            fragment: 'You chose to help her face it with compassion.',
          },
          next: 'n3_sigil',
        },
        {
          text: 'Keep her safe. Leave the seal closed, the mystery unspoken.',
          tone: 'protective',
          effects: {
            trust: { wren: 1 },
            kindness: 1,
            flag: { decisionProtect: true },
            fragment: 'You chose to protect her and leave the seal shut.',
          },
          next: 'n3_sigil',
        },
        {
          text: 'Tear the seal open now. You need the whole truth, whatever it costs her.',
          tone: 'forceful',
          effects: {
            trust: { wren: -3 },
            suspicion: 4,
            truth: 1,
            flag: { decisionForce: true },
            fragment: 'You chose to force the seal open.',
          },
          next: 'n3_sigil',
        },
      ],
    },
    {
      id: 'n3_sigil',
      type: 'line',
      speaker: 'vesper',
      mood: 'soft',
      text:
        '"One last sigil, Keeper," Vesper says. "Whatever you have decided — the way you ' +
        'do it will be the thing she remembers of you forever. Choose."',
      next: 'n3_sigil_pick',
    },
    {
      id: 'n3_sigil_pick',
      type: 'sigil',
      speaker: 'wren',
      mood: 'worried',
      prompt: 'The final sigil. What do you give Wren?',
      outcomes: {
        comfort: {
          next: 'n3_after',
          effects: { trust: { wren: 2 }, kindness: 2, fragment: 'You met the ending with comfort.' },
        },
        truth: {
          next: 'n3_after',
          effects: { truth: 2, kindness: 1, fragment: 'You met the ending with honesty.' },
        },
        courage: {
          next: 'n3_after',
          effects: { trust: { wren: 2 }, kindness: 1, truth: 1, fragment: 'You met the ending with courage.' },
        },
      },
    },
    {
      id: 'n3_after',
      type: 'line',
      speaker: 'wren',
      mood: (v) => (v.trust.wren >= 3 ? 'warm' : v.suspicionScore >= 6 ? 'afraid' : 'soft'),
      text: (v) =>
        v.suspicionScore >= 6
          ? 'The light around Wren shudders. "You\'re pulling too hard," she gasps. "It ' +
            'hurts—" The town behind her eyes begins to come apart at the seams.'
          : v.trust.wren >= 3
          ? 'Wren breathes out, and for the first time the endless night behind her eyes ' +
            'shows a hint of dawn. "Okay," she says softly. "Okay. I\'m not afraid, if you\'re here."'
          : 'Wren nods slowly, and pulls her scarf a little tighter, as if bracing for ' +
            'whatever you have decided the truth should be.',
      next: 'n3_end',
    },
    {
      id: 'n3_end',
      type: 'end',
      // The ending is computed from accumulated variables, not this node.
      ending: 'auto',
    },
  ],
};
