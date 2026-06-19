import type { Character } from '../engine/types';

/**
 * The cast of the Lumenarchive.
 *
 * To add a character: add an entry here (give it a unique `id`, an accent
 * `color`, and a `portraitKey`), then reference its id from story nodes. The
 * placeholder art generator will produce a distinct portrait automatically; to
 * use real art, drop files under public/art/portraits/<portraitKey>/<mood>.png.
 */
export const CHARACTERS: Record<string, Character> = {
  seraphine: {
    id: 'seraphine',
    name: 'Seraphine Vale',
    title: 'Lady of Ash Hollow',
    color: '#c79bff',
    description:
      'Tall and composed, in a high-collared violet coat stitched with silver thread. ' +
      'Every motion is rehearsed; her gloves never come off.',
    personality:
      'Proud and precise, using elegance as armor. Beneath it she is afraid of a ' +
      'memory she cannot name.',
    secret:
      'Her family was charged with ringing the warning bells the night Lantern Reach ' +
      'drowned. She carries a guilt she does not remember earning.',
    dialogueStyle: 'Formal, clipped, with sudden cracks of vulnerability.',
    portraitKey: 'seraphine',
    moods: ['neutral', 'distant', 'worried', 'afraid', 'soft', 'sad'],
  },

  kestrel: {
    id: 'kestrel',
    name: 'Kestrel',
    title: 'The Wandering Lamplighter',
    color: '#ffb86c',
    description:
      'Sun-weathered and grinning, a patched coat hung with tiny lanterns that never ' +
      'quite go out. Always halfway out the door.',
    personality:
      'Warm, restless, quick to joke. He keeps moving because stillness lets the ' +
      'forgetting catch up to him.',
    secret:
      'He survived the Tide as a child. The fragment of memory he stole to remember it ' +
      'cursed him to forget every face he loves.',
    dialogueStyle: 'Breezy and teasing, hiding old grief under easy laughter.',
    portraitKey: 'kestrel',
    moods: ['neutral', 'smile', 'warm', 'worried', 'sad', 'soft'],
  },

  wren: {
    id: 'wren',
    name: 'Wren',
    title: 'The Late Student',
    color: '#6fd1ff',
    description:
      'Small, ink-stained, half-buried in a scarf. Carries far too many books and a ' +
      'lantern shaped like a paper boat.',
    personality:
      'Quiet and watchful, painfully honest. She speaks rarely, but never wastes a word.',
    secret:
      'She remembers Lantern Reach in perfect detail — though she was born long after ' +
      'it drowned. She is the child the old Keeper hid inside a sealed memory.',
    dialogueStyle: 'Soft, careful, occasionally startlingly direct.',
    portraitKey: 'wren',
    moods: ['neutral', 'soft', 'sad', 'surprised', 'afraid', 'warm'],
  },

  vesper: {
    id: 'vesper',
    name: 'Mother Vesper',
    title: 'The Archive Lantern',
    color: '#8affc0',
    description:
      'Not quite a person — a gentle figure of green lantern-light who tends the ' +
      'shelves, flickering when troubled.',
    personality:
      'Patient and protective, the memory of the Keeper who came before you. She ' +
      'warns against unsealing what was sealed for mercy.',
    secret:
      'She is the last echo of the previous Keeper, who buried the Tide Memory to ' +
      'spare the survivors — and hid her own daughter, Wren, inside it.',
    dialogueStyle: 'Calm, weightless, speaking in soft certainties.',
    portraitKey: 'vesper',
    moods: ['neutral', 'soft', 'worried', 'distant', 'warm'],
  },
};
