import './styles/main.css';
import { StoryEngine } from './engine/StoryEngine';
import { STORY } from './content/story';
import { setAssetProvider } from './graphics/AssetProvider';
import { PlaceholderArtProvider } from './graphics/PlaceholderArt';
import { UI } from './ui/UI';

/**
 * Application bootstrap.
 *
 * 1. Choose the art provider. Today: generated placeholders. To ship real art,
 *    swap this single line for your `RealAssetProvider` (see AssetProvider.ts).
 * 2. Build the engine from the story content bundle.
 * 3. Mount the UI, which subscribes to the engine and renders everything.
 */
setAssetProvider(new PlaceholderArtProvider());

const engine = new StoryEngine(STORY);
const ui = new UI(engine);

const app = document.getElementById('app');
if (!app) throw new Error('#app root element not found');
ui.mount(app);
