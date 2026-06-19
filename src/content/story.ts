import type { Story } from '../engine/StoryEngine';
import { CHARACTERS } from './characters';
import { ENDINGS } from './endings';
import { NIGHT_ONE } from './night1';
import { NIGHT_TWO } from './night2';
import { NIGHT_THREE } from './night3';

/**
 * Assembles the complete story bundle the engine runs on.
 *
 * To add a night: create src/content/nightN.ts exporting a `Night`, import it
 * here, and append it to `nights`. The last night's terminal node should use
 * `{ type: 'end', ending: 'auto' }`; earlier nights use `{ endNight: true }`.
 */
export const STORY: Story = {
  openingBackground: 'archive',
  characters: CHARACTERS,
  endings: ENDINGS,
  nights: [NIGHT_ONE, NIGHT_TWO, NIGHT_THREE],
};
