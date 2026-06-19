import type { Night } from '../engine/types';

/**
 * Night One — "The Lady Who Forgot Her Guilt"
 * Visitor: Seraphine Vale. Introduces the archive, Mother Vesper, the sigil
 * mechanic, and the first thread of the Tide of Lantern Reach.
 */
export const NIGHT_ONE: Night = {
  index: 0,
  title: 'Night One — The Lady Who Forgot',
  entry: 'n1_open',
  nodes: [
    {
      id: 'n1_open',
      type: 'line',
      background: 'archive',
      text:
        'Moonlight pours through the tall windows of the Lumenarchive, where the ' +
        'forgotten things of the world are kept warm until someone comes to claim them.',
      next: 'n1_open2',
    },
    {
      id: 'n1_open2',
      type: 'line',
      text:
        'You are its Keeper now. People do not bring you coffee orders or letters. ' +
        'They bring you the memories they can no longer carry alone.',
      next: 'n1_vesper1',
    },
    {
      id: 'n1_vesper1',
      type: 'line',
      speaker: 'vesper',
      mood: 'soft',
      text:
        '"Another quiet night," murmurs the green light drifting along the shelves. ' +
        '"Or it was. The bell-rope just swayed, and no wind touched it."',
      next: 'n1_vesper2',
    },
    {
      id: 'n1_vesper2',
      type: 'line',
      speaker: 'vesper',
      mood: 'worried',
      text:
        '"Be gentle tonight, Keeper. Some memories are sealed for mercy. Help the ' +
        'visitor — but do not pry open what was closed on purpose."',
      next: 'n1_bell',
    },
    {
      id: 'n1_bell',
      type: 'line',
      text:
        'The brass bell above the door rings once. Cold air, the smell of rain and ' +
        'expensive perfume. A woman in a violet coat steps inside as if entering a court.',
      next: 'n1_sera1',
    },
    {
      id: 'n1_sera1',
      type: 'line',
      speaker: 'seraphine',
      mood: 'distant',
      text:
        '"So this is the archive of lost things. How quaint." She does not remove her ' +
        'gloves. "I am Seraphine Vale, of Ash Hollow. I require... discretion."',
      next: 'n1_greet',
    },
    {
      id: 'n1_greet',
      type: 'choice',
      speaker: 'seraphine',
      mood: 'distant',
      prompt: 'How do you receive her?',
      choices: [
        {
          text: 'Welcome her warmly. "You\'re safe here. Take your time."',
          tone: 'kind',
          effects: { trust: { seraphine: 3 }, kindness: 1, flag: { seraWarm: true } },
          next: 'n1_sera2',
        },
        {
          text: 'Receive her formally. "The archive is at your service, my lady."',
          tone: 'measured',
          effects: { trust: { seraphine: 1 } },
          next: 'n1_sera2',
        },
        {
          text: 'Study her. "Discretion costs honesty. What are you hiding?"',
          tone: 'pressing',
          effects: { trust: { seraphine: -2 }, suspicion: 1 },
          next: 'n1_sera2',
        },
      ],
    },
    {
      id: 'n1_sera2',
      type: 'line',
      speaker: 'seraphine',
      mood: (v) => (v.flags.seraWarm ? 'soft' : 'neutral'),
      text: (v) =>
        v.flags.seraWarm
          ? '"...Safe." She tastes the word as if it were unfamiliar. "How strange that ' +
            'you would offer me that. Very well."'
          : '"Service. Yes. Let us keep this professional." Her gloved fingers tighten ' +
            'on her sleeve all the same.',
      next: 'n1_sera3',
    },
    {
      id: 'n1_sera3',
      type: 'line',
      speaker: 'seraphine',
      mood: 'worried',
      text:
        '"There is a memory that does not belong to me. Or — it must, but I cannot ' +
        'find its edges. I only feel its weight. Guilt, Keeper. For something I cannot name."',
      effects: { truth: 1, fragment: 'A nameless guilt, heavy as a bell.' },
      next: 'n1_sera4',
    },
    {
      id: 'n1_sera4',
      type: 'line',
      speaker: 'seraphine',
      mood: 'sad',
      text:
        '"House Vale kept the warning bells of the coast. That is all I know. When I ' +
        'reach for the rest, there is only... water. And a sound I should have made, and didn\'t."',
      effects: { truth: 1, fragment: 'The Vale family kept the warning bells.' },
      next: 'n1_probe',
    },
    {
      id: 'n1_probe',
      type: 'choice',
      speaker: 'seraphine',
      mood: 'sad',
      prompt: 'She is trembling beneath the poise. What do you do?',
      choices: [
        {
          text: '"You don\'t have to name it tonight. We can go slowly."',
          tone: 'kind',
          effects: { trust: { seraphine: 3 }, kindness: 2 },
          next: 'n1_sera5',
        },
        {
          text: '"Tell me about the water. What do you see?"',
          tone: 'careful',
          effects: { trust: { seraphine: 1 }, truth: 1, fragment: 'A black tide, rising under an eclipse.' },
          next: 'n1_sera5',
        },
        {
          text: '"A whole coast drowned. Did your family fail it?"',
          tone: 'pressing',
          effects: { trust: { seraphine: -3 }, suspicion: 2 },
          next: 'n1_sera_flinch',
        },
      ],
    },
    {
      id: 'n1_sera_flinch',
      type: 'line',
      speaker: 'seraphine',
      mood: 'afraid',
      text:
        'She flinches as though struck. "You say it so easily. Failed. Perhaps that is ' +
        'the word the water keeps." Her composure thins to a thread.',
      next: 'n1_sera5',
    },
    {
      id: 'n1_sera5',
      type: 'line',
      speaker: 'seraphine',
      mood: 'worried',
      text:
        '"Can you do anything? You keep memories. Can you... help me look at this one ' +
        'without it swallowing me whole?"',
      next: 'n1_sigil_intro',
    },
    {
      id: 'n1_sigil_intro',
      type: 'line',
      speaker: 'vesper',
      mood: 'soft',
      text:
        'Mother Vesper\'s light gathers at your hand, and three sigils bloom there — ' +
        'Comfort, Truth, and Courage. "Choose what you offer her," she whispers. "It matters."',
      next: 'n1_sigil',
    },
    {
      id: 'n1_sigil',
      type: 'sigil',
      speaker: 'seraphine',
      mood: 'worried',
      prompt: 'Which sigil do you press into Seraphine\'s memory?',
      outcomes: {
        comfort: {
          next: 'n1_comfort',
          effects: { trust: { seraphine: 3 }, kindness: 2, fragment: 'You held the grief still so she could breathe.' },
        },
        truth: {
          next: 'n1_truth',
          effects: { truth: 2, suspicion: 1, fragment: 'The eclipse-tide had a name once: the Lantern Reach.' },
        },
        courage: {
          next: 'n1_courage',
          effects: { trust: { seraphine: 2 }, kindness: 1, truth: 1, fragment: 'She chose to look, and did not look away.' },
        },
      },
    },
    {
      id: 'n1_comfort',
      type: 'line',
      speaker: 'seraphine',
      mood: 'soft',
      text:
        'The Comfort sigil softens the memory\'s edges. The weight remains, but bearable. ' +
        '"Oh," she breathes. "It doesn\'t have to drown me. I forgot a thing could simply... be held."',
      next: 'n1_converge',
    },
    {
      id: 'n1_truth',
      type: 'line',
      speaker: 'seraphine',
      mood: 'afraid',
      text:
        'The Truth sigil pulls the fog back. She sees a town of lanterns and a black ' +
        'wave taller than the cliffs. "Lantern Reach," she gasps. "It had a name. Why did I forget its name?"',
      next: 'n1_converge',
    },
    {
      id: 'n1_courage',
      type: 'line',
      speaker: 'seraphine',
      mood: 'sad',
      text:
        'The Courage sigil steadies her hands. She faces the memory without fleeing it. ' +
        '"I was a child on the bell-tower stair," she says quietly. "I remember being afraid. ' +
        'I don\'t yet remember what came after. But I will."',
      next: 'n1_converge',
    },
    {
      id: 'n1_converge',
      type: 'line',
      speaker: 'seraphine',
      mood: (v) => (v.trust.seraphine >= 5 ? 'soft' : 'neutral'),
      text: (v) =>
        v.trust.seraphine >= 5
          ? '"Thank you, Keeper. I will return — and I will bring the rest of it, if you ' +
            'will sit with me while I find it." For the first time, she removes one glove, and shakes your hand."'
          : '"...That will do, for tonight." She gathers her coat. "I may return. Or I may ' +
            'decide some doors are better left shut. We shall see."',
      effects: { fragment: 'Lantern Reach — a drowned town no one will name.' },
      next: 'n1_vesper_close',
    },
    {
      id: 'n1_vesper_close',
      type: 'line',
      speaker: 'vesper',
      mood: 'worried',
      text:
        'When the door closes, Vesper\'s light dims. "Lantern Reach," she echoes. ' +
        '"You are pulling a thread, Keeper. Be certain you wish to see what is tied to its end."',
      next: 'n1_end',
    },
    {
      id: 'n1_end',
      type: 'end',
      endNight: true,
    },
  ],
};
