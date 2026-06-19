import type { Night } from '../engine/types';

/**
 * Night Two — "The Lamplighter Who Forgets Faces"
 * Visitor: Kestrel. Deepens the central mystery: the Tide of Lantern Reach was
 * deliberately sealed, and remembering it carries a price.
 */
export const NIGHT_TWO: Night = {
  index: 1,
  title: 'Night Two — The Man Who Forgets',
  entry: 'n2_open',
  nodes: [
    {
      id: 'n2_open',
      type: 'line',
      background: 'rain',
      text:
        'Rain threads the windows tonight, each drop catching the moon. The archive ' +
        'hums, content, the way old houses do when they are full of stories.',
      next: 'n2_vesper',
    },
    {
      id: 'n2_vesper',
      type: 'line',
      speaker: 'vesper',
      mood: 'neutral',
      text:
        '"The thread you pulled last night has tightened," Vesper says. "Memories that ' +
        'share a wound tend to find the same door. Listen well tonight."',
      next: 'n2_arrive',
    },
    {
      id: 'n2_arrive',
      type: 'line',
      text:
        'The door bangs open without the bell. A man stumbles in laughing, coat strung ' +
        'with tiny lanterns, rain steaming off all of them. "Lights still on! Oh, good. ' +
        'I was afraid I\'d imagined this place again."',
      next: 'n2_k1',
    },
    {
      id: 'n2_k1',
      type: 'line',
      speaker: 'kestrel',
      mood: 'smile',
      text:
        '"Kestrel. Lamplighter, wanderer, professional disappointment." He bows with a ' +
        'flourish. "Don\'t worry if I forget your face by morning. It\'s nothing personal. ' +
        'It\'s everything personal, actually. Long story."',
      next: 'n2_greet',
    },
    {
      id: 'n2_greet',
      type: 'choice',
      speaker: 'kestrel',
      mood: 'smile',
      prompt: 'How do you meet his brightness?',
      choices: [
        {
          text: 'Match his grin. "Then I\'ll be a stranger you like meeting twice."',
          tone: 'warm',
          effects: { trust: { kestrel: 3 }, kindness: 1, flag: { kestrelLikes: true } },
          next: 'n2_k2',
        },
        {
          text: 'Gently. "You don\'t have to perform here. Sit. Breathe."',
          tone: 'kind',
          effects: { trust: { kestrel: 2 }, kindness: 2 },
          next: 'n2_k2',
        },
        {
          text: '"A man who forgets faces. How convenient, for a man with secrets."',
          tone: 'pressing',
          effects: { trust: { kestrel: -2 }, suspicion: 2 },
          next: 'n2_k2',
        },
      ],
    },
    {
      id: 'n2_k2',
      type: 'line',
      speaker: 'kestrel',
      mood: 'warm',
      text:
        '"Sharp Keeper." The grin holds, but his eyes go somewhere far off. "I came to ' +
        'leave something with you. A memory I can\'t keep carrying — but I can\'t let go of it either. ' +
        'That\'s the trick of it, isn\'t it."',
      next: 'n2_k3',
    },
    {
      id: 'n2_k3',
      type: 'line',
      speaker: 'kestrel',
      mood: 'sad',
      text:
        'He opens his hand. A bead of black water hangs above his palm, refusing to fall. ' +
        '"A piece of the night the sea took Lantern Reach. I stole it. So I\'d remember home, ' +
        'after someone tried to make the whole world forget."',
      effects: { truth: 2, fragment: 'Someone tried to make the world forget Lantern Reach.' },
      next: 'n2_ask',
    },
    {
      id: 'n2_ask',
      type: 'choice',
      speaker: 'kestrel',
      mood: 'sad',
      prompt: 'What do you ask?',
      choices: [
        {
          text: '"Who tried to make everyone forget?"',
          tone: 'seeking',
          effects: { truth: 2, fragment: 'A Keeper before you sealed the Tide away — on purpose.' },
          next: 'n2_who',
        },
        {
          text: '"Is the forgetting why you lose faces?"',
          tone: 'careful',
          effects: { trust: { kestrel: 2 }, truth: 1, fragment: 'The stolen fragment is what curses Kestrel to forget.' },
          next: 'n2_curse',
        },
        {
          text: '"Then give it to me. Let me carry it instead."',
          tone: 'kind',
          effects: { trust: { kestrel: 3 }, kindness: 2, flag: { offeredToCarry: true } },
          next: 'n2_offer',
        },
      ],
    },
    {
      id: 'n2_who',
      type: 'line',
      speaker: 'kestrel',
      mood: 'worried',
      text:
        '"The old Keeper of this very archive. Kind eyes, they say. She gathered every ' +
        'memory of that night and locked them in one place — to spare the survivors. ' +
        'Mercy, maybe. But mercy that erases you is a strange gift."',
      next: 'n2_curse',
    },
    {
      id: 'n2_curse',
      type: 'line',
      speaker: 'kestrel',
      mood: 'sad',
      text:
        '"And yes — the piece I kept is hungry. To remember Lantern Reach, I forget ' +
        'everything else, a face at a time. My mother. My friends. The girl I —" He stops, ' +
        'and laughs, and the laugh doesn\'t work. "See? Already gone."',
      effects: { fragment: 'To hold the Tide, Kestrel loses everyone he loves.' },
      next: 'n2_sera_link',
    },
    {
      id: 'n2_sera_link',
      type: 'line',
      speaker: 'kestrel',
      mood: 'neutral',
      text: (v) =>
        v.trust.seraphine >= 4
          ? '"There was a Vale girl on the bell-tower that night. I think she lived. I ' +
            'hope she did. Tell her — if she ever finds you — that the bells weren\'t hers to carry alone."'
          : '"There were bell-keepers that night. The Vales. People blamed them. People ' +
            'always need someone to blame, when the sea is too big to shout at."',
      next: 'n2_offer',
    },
    {
      id: 'n2_offer',
      type: 'line',
      speaker: 'vesper',
      mood: 'worried',
      text:
        'Vesper\'s light trembles. "Keeper — three sigils again. But weigh this: comfort ' +
        'eases him, truth feeds the fragment, courage asks him to face what he\'s losing. ' +
        'Choose kindly."',
      next: 'n2_sigil',
    },
    {
      id: 'n2_sigil',
      type: 'sigil',
      speaker: 'kestrel',
      mood: 'sad',
      prompt: 'What do you offer Kestrel?',
      outcomes: {
        comfort: {
          next: 'n2_comfort',
          effects: { trust: { kestrel: 3 }, kindness: 2, fragment: 'You let him rest, just for a night.' },
        },
        truth: {
          next: 'n2_truth',
          effects: { truth: 2, suspicion: 1, fragment: 'The sealed memory has a center — a single locked night.' },
        },
        courage: {
          next: 'n2_courage',
          effects: { trust: { kestrel: 2 }, kindness: 1, truth: 1, fragment: 'He named the girl aloud and did not lose her — yet.' },
        },
      },
    },
    {
      id: 'n2_comfort',
      type: 'line',
      speaker: 'kestrel',
      mood: 'soft',
      text:
        'The Comfort sigil settles over him like a blanket of warm lamplight. The black ' +
        'bead stills. "Huh," he whispers. "I forgot what it feels like to not be running. ' +
        'Thank you, Keeper. Whoever you are."',
      next: 'n2_converge',
    },
    {
      id: 'n2_truth',
      type: 'line',
      speaker: 'kestrel',
      mood: 'worried',
      text:
        'The Truth sigil makes the bead bloom into a vision: a town of a thousand lanterns, ' +
        'and at its heart a single locked memory the old Keeper could not bear to seal alone. ' +
        '"There\'s something inside the seal," Kestrel breathes. "Something alive."',
      next: 'n2_converge',
    },
    {
      id: 'n2_courage',
      type: 'line',
      speaker: 'kestrel',
      mood: 'warm',
      text:
        'The Courage sigil steadies his voice. He says a name — soft, frightened, defiant — ' +
        'and for once it stays. "Still here," he laughs, wet-eyed. "She\'s still here. Maybe ' +
        'I don\'t have to trade my whole heart to keep my home."',
      next: 'n2_converge',
    },
    {
      id: 'n2_converge',
      type: 'line',
      speaker: 'kestrel',
      mood: (v) => (v.trust.kestrel >= 5 ? 'warm' : 'neutral'),
      text: (v) =>
        v.trust.kestrel >= 5
          ? '"I\'ll leave the fragment here, with you. Safer than my leaky pockets. And ' +
            'I\'ll come back to check you haven\'t lost it — and maybe to be reminded of my own name." He winks.'
          : '"I\'ll keep my piece, I think. Old habit. But I\'ll remember this room, if ' +
            'nothing else." He pockets the bead and tips an imaginary hat.',
      effects: { fragment: 'Kestrel\'s fragment: a stolen sliver of the sealed Tide.' },
      next: 'n2_vesper_close',
    },
    {
      id: 'n2_vesper_close',
      type: 'line',
      speaker: 'vesper',
      mood: 'distant',
      text:
        '"Something alive, inside the seal," Vesper repeats, very quietly, after he\'s ' +
        'gone. "Keeper. I must tell you something tomorrow that I have kept for twelve years. ' +
        'If you still wish to hear it."',
      next: 'n2_end',
    },
    {
      id: 'n2_end',
      type: 'end',
      endNight: true,
    },
  ],
};
