import type { EngineView, StoryEngine } from '../engine/StoryEngine';
import type { Character, SigilType } from '../engine/types';
import { SIGILS } from '../engine/types';
import { assets } from '../graphics/AssetProvider';
import { ParticleField } from '../graphics/particles';
import { SaveManager } from '../engine/SaveManager';
import { el, nextFrame } from './dom';
import { Typewriter } from './Typewriter';
import { loadSettings, saveSettings, type Settings, type TextSpeed } from './Settings';

const SIGIL_META: Record<SigilType, { label: string; glyph: string; blurb: string }> = {
  comfort: { label: 'Comfort', glyph: '❀', blurb: 'Soften the weight. Let it be held.' },
  truth: { label: 'Truth', glyph: '✦', blurb: 'Pull back the fog. See it whole.' },
  courage: { label: 'Courage', glyph: '⟡', blurb: 'Steady the hands. Do not look away.' },
};

/**
 * The presentation layer. Owns all DOM, subscribes to the engine, and renders
 * each `EngineView`. Deliberately the only place that touches the document — so
 * the engine and content stay portable.
 */
export class UI {
  private root!: HTMLElement;
  private sceneA!: HTMLElement;
  private sceneB!: HTMLElement;
  private activeScene: 'a' | 'b' = 'a';
  private currentBg = '';

  private portrait!: HTMLImageElement;
  private nameplate!: HTMLElement;
  private nameEl!: HTMLElement;
  private titleEl!: HTMLElement;
  private trustWrap!: HTMLElement;
  private trustFill!: HTMLElement;
  private textEl!: HTMLElement;
  private continueEl!: HTMLElement;
  private dialogueBox!: HTMLElement;
  private choicesEl!: HTMLElement;
  private sigilTray!: HTMLElement;
  private nightLabel!: HTMLElement;
  private memoryLabel!: HTMLElement;

  private titleScreen!: HTMLElement;
  private menu!: HTMLElement;
  private backlog!: HTMLElement;
  private overlay!: HTMLElement; // nightcard / ending host

  private typewriter!: Typewriter;
  private particles!: ParticleField;
  private settings: Settings = loadSettings();
  private view: EngineView | null = null;

  constructor(private engine: StoryEngine) {}

  mount(app: HTMLElement): void {
    this.root = app;
    this.build();
    this.typewriter = new Typewriter(this.textEl, this.settings.textSpeed);
    this.particles = new ParticleField(this.root.querySelector('canvas.particles')!);
    this.particles.start();

    this.engine.subscribe((view) => this.onView(view));
    this.bindGlobalInput();
    this.showTitle();
  }

  // ---- DOM construction ---------------------------------------------------

  private build(): void {
    this.sceneA = el('div', { class: 'scene-layer is-active' });
    this.sceneB = el('div', { class: 'scene-layer' });
    const canvas = el('canvas', { class: 'particles', 'aria-hidden': 'true' });
    const vignette = el('div', { class: 'vignette', 'aria-hidden': 'true' });

    // HUD
    this.nightLabel = el('span', { class: 'night-label' });
    this.memoryLabel = el('span', { class: 'memory-label' });
    const logBtn = el('button', { class: 'hud-btn', type: 'button', 'aria-label': 'Open backlog' }, ['Log']);
    const menuBtn = el('button', { class: 'hud-btn', type: 'button', 'aria-label': 'Open menu' }, ['Menu']);
    logBtn.addEventListener('click', () => this.openBacklog());
    menuBtn.addEventListener('click', () => this.openMenu());
    const hud = el('header', { class: 'hud' }, [
      el('div', { class: 'hud-left' }, [this.nightLabel, this.memoryLabel]),
      el('div', { class: 'hud-right' }, [logBtn, menuBtn]),
    ]);

    // Portrait
    this.portrait = el('img', { class: 'portrait', alt: '', 'aria-hidden': 'true' });
    const portraitArea = el('div', { class: 'portrait-area' }, [this.portrait]);

    // Dialogue
    this.nameEl = el('span', { class: 'speaker-name' });
    this.titleEl = el('span', { class: 'speaker-title' });
    this.trustFill = el('i', { class: 'trust-fill' });
    this.trustWrap = el('div', { class: 'trust-meter', 'aria-hidden': 'true' }, [this.trustFill]);
    this.nameplate = el('div', { class: 'nameplate' }, [
      el('div', { class: 'nameplate-text' }, [this.nameEl, this.titleEl]),
      this.trustWrap,
    ]);
    this.textEl = el('p', { class: 'dialogue-text' });
    this.continueEl = el('span', { class: 'continue-indicator', 'aria-hidden': 'true' }, ['▸']);
    this.choicesEl = el('div', { class: 'choices' });
    this.dialogueBox = el('div', { class: 'dialogue-box' }, [
      this.nameplate,
      el('div', { class: 'dialogue-body' }, [this.textEl, this.continueEl]),
      this.choicesEl,
    ]);
    this.dialogueBox.addEventListener('click', (e) => this.onDialogueClick(e));

    // Sigil tray
    this.sigilTray = el('div', { class: 'sigil-tray', 'aria-hidden': 'true' });

    const stage = el('div', { class: 'stage' }, [hud, portraitArea, this.sigilTray, this.dialogueBox]);

    // Overlays
    this.titleScreen = el('div', { class: 'screen title-screen' });
    this.menu = el('div', { class: 'screen modal hidden' });
    this.backlog = el('div', { class: 'screen modal hidden' });
    this.overlay = el('div', { class: 'screen overlay hidden' });

    this.root.append(
      this.sceneA,
      this.sceneB,
      canvas,
      vignette,
      stage,
      this.overlay,
      this.backlog,
      this.menu,
      this.titleScreen,
    );
  }

  // ---- view dispatch ------------------------------------------------------

  private onView(view: EngineView): void {
    this.view = view;
    this.applyBackground(view.background);

    switch (view.kind) {
      case 'line':
        this.renderLine(view);
        break;
      case 'choice':
        this.renderChoice(view);
        break;
      case 'sigil':
        this.renderSigil(view);
        break;
      case 'nightcard':
        this.renderNightcard(view);
        break;
      case 'ending':
        this.renderEnding(view);
        break;
    }
  }

  private setHud(night?: { index: number; total: number; title: string }): void {
    if (night) {
      this.nightLabel.textContent = `Night ${night.index} / ${night.total}`;
    }
    const count = this.engine.variables.memoryFragments.length;
    this.memoryLabel.textContent = count > 0 ? `✦ ${count} ${count === 1 ? 'memory' : 'memories'}` : '';
  }

  private renderLine(view: Extract<EngineView, { kind: 'line' }>): void {
    this.setMode('dialogue');
    this.setHud(view.night);
    this.setSpeaker(view.speaker, view.mood);
    this.choicesEl.replaceChildren();
    this.continueEl.classList.remove('ready');

    this.typewriter.setSpeed(this.settings.textSpeed);
    this.typewriter.play(view.text, () => {
      if (view.canContinue) this.continueEl.classList.add('ready');
    });
    if (!view.canContinue) this.continueEl.classList.remove('ready');
  }

  private renderChoice(view: Extract<EngineView, { kind: 'choice' }>): void {
    this.setMode('dialogue');
    this.setHud(view.night);
    this.setSpeaker(view.speaker, view.mood);
    this.continueEl.classList.remove('ready');

    if (view.prompt) {
      this.typewriter.setSpeed(this.settings.textSpeed);
      this.typewriter.play(view.prompt);
    } else {
      this.textEl.textContent = '';
    }

    this.choicesEl.replaceChildren(
      ...view.choices.map((c) => {
        const btn = el('button', { class: 'choice-btn', type: 'button' }, [
          el('span', { class: 'choice-text' }, [c.text]),
          ...(c.tone ? [el('span', { class: 'choice-tone' }, [c.tone])] : []),
        ]);
        btn.addEventListener('click', () => {
          if (this.typewriter.isAnimating()) this.typewriter.complete();
          this.engine.choose(c.index);
        });
        return btn;
      }),
    );
  }

  private renderSigil(view: Extract<EngineView, { kind: 'sigil' }>): void {
    this.setMode('sigil');
    this.setHud(view.night);
    this.setSpeaker(view.speaker, view.mood);
    this.choicesEl.replaceChildren();
    this.continueEl.classList.remove('ready');
    this.typewriter.setSpeed(this.settings.textSpeed);
    this.typewriter.play(view.prompt);

    this.sigilTray.setAttribute('aria-hidden', 'false');
    this.sigilTray.replaceChildren(
      ...SIGILS.map((type) => {
        const meta = SIGIL_META[type];
        const btn = el('button', { class: `sigil-btn sigil-${type}`, type: 'button' }, [
          el('span', { class: 'sigil-glyph', 'aria-hidden': 'true' }, [meta.glyph]),
          el('span', { class: 'sigil-label' }, [meta.label]),
          el('span', { class: 'sigil-blurb' }, [meta.blurb]),
        ]);
        btn.addEventListener('click', () => {
          if (this.typewriter.isAnimating()) this.typewriter.complete();
          this.engine.pickSigil(type);
        });
        return btn;
      }),
    );
  }

  private renderNightcard(view: Extract<EngineView, { kind: 'nightcard' }>): void {
    this.setMode('overlay');
    this.setHud(view.night);
    const begin = el('button', { class: 'primary-btn', type: 'button' }, ['Begin']);
    begin.addEventListener('click', () => {
      this.closeOverlay();
      this.engine.beginPendingNight();
    });
    this.overlay.replaceChildren(
      el('div', { class: 'nightcard' }, [
        el('p', { class: 'nightcard-kicker' }, [`Night ${view.night.index} of ${view.night.total}`]),
        el('h2', { class: 'nightcard-title' }, [view.night.title.replace(/^Night [^—]+—\s*/, '')]),
        el('div', { class: 'nightcard-rule', 'aria-hidden': 'true' }),
        begin,
      ]),
    );
    this.overlay.classList.remove('hidden');
  }

  private renderEnding(view: Extract<EngineView, { kind: 'ending' }>): void {
    this.setMode('overlay');
    const { ending } = view;
    const fragments = this.engine.variables.memoryFragments.length;

    const restart = el('button', { class: 'primary-btn', type: 'button' }, ['Play Again']);
    restart.addEventListener('click', () => {
      SaveManager.clear();
      this.closeOverlay();
      this.engine.startNewGame();
    });
    const toTitle = el('button', { class: 'ghost-btn', type: 'button' }, ['Return to Title']);
    toTitle.addEventListener('click', () => {
      this.closeOverlay();
      this.showTitle();
    });

    const card = el('div', { class: 'ending-card' }, [
      el('p', { class: 'ending-kicker' }, ['Your story reaches its end']),
      el('h2', { class: 'ending-title' }, [ending.title]),
      el('div', { class: 'ending-rule', 'aria-hidden': 'true' }),
      ...ending.body.map((p) => el('p', { class: 'ending-body' }, [p])),
      el('p', { class: 'ending-epigraph' }, [`“${ending.epigraph}”`]),
      el('p', { class: 'ending-stat' }, [`You gathered ${fragments} memory fragments along the way.`]),
      el('div', { class: 'ending-actions' }, [restart, toTitle]),
    ]);
    card.style.setProperty('--accent', ending.color);

    this.overlay.replaceChildren(card);
    this.overlay.classList.remove('hidden');
  }

  // ---- speaker / portrait -------------------------------------------------

  private setSpeaker(speaker: Character | null, mood?: string): void {
    if (speaker) {
      this.nameEl.textContent = speaker.name;
      this.titleEl.textContent = speaker.title;
      this.nameplate.style.setProperty('--accent', speaker.color);
      this.nameplate.classList.remove('hidden');

      const src = assets.portrait(speaker, mood ?? 'neutral');
      if (this.portrait.getAttribute('src') !== src) this.portrait.setAttribute('src', src);
      this.portrait.classList.add('visible');

      const trust = Math.max(0, Math.min(10, this.engine.variables.trust[speaker.id] ?? 0));
      this.trustWrap.classList.toggle('hidden', !(speaker.id in this.engine.variables.trust));
      this.trustFill.style.width = `${(trust / 10) * 100}%`;
      this.trustFill.style.background = speaker.color;
    } else {
      // Narration.
      this.nameplate.classList.add('hidden');
      this.portrait.classList.remove('visible');
    }
  }

  // ---- background crossfade ----------------------------------------------

  private async applyBackground(key: string): Promise<void> {
    if (key === this.currentBg) return;
    this.currentBg = key;
    const css = assets.background(key);
    const incoming = this.activeScene === 'a' ? this.sceneB : this.sceneA;
    const outgoing = this.activeScene === 'a' ? this.sceneA : this.sceneB;
    incoming.style.background = css;
    await nextFrame();
    incoming.classList.add('is-active');
    outgoing.classList.remove('is-active');
    this.activeScene = this.activeScene === 'a' ? 'b' : 'a';
  }

  // ---- modes --------------------------------------------------------------

  private setMode(mode: 'dialogue' | 'sigil' | 'overlay'): void {
    this.sigilTray.setAttribute('aria-hidden', mode === 'sigil' ? 'false' : 'true');
    this.sigilTray.classList.toggle('open', mode === 'sigil');
    this.dialogueBox.classList.toggle('hidden', mode === 'overlay');
  }

  // ---- input --------------------------------------------------------------

  private onDialogueClick(e: MouseEvent): void {
    // Ignore clicks on choice buttons (they handle themselves).
    if ((e.target as HTMLElement).closest('.choice-btn')) return;
    this.advance();
  }

  private advance(): void {
    if (!this.view || this.view.kind !== 'line') return;
    if (this.typewriter.isAnimating()) {
      this.typewriter.complete();
      return;
    }
    this.engine.next();
  }

  private bindGlobalInput(): void {
    window.addEventListener('keydown', (e) => {
      if (!this.titleScreen.classList.contains('hidden')) return;
      if (!this.menu.classList.contains('hidden') || !this.backlog.classList.contains('hidden')) {
        if (e.key === 'Escape') this.closeModals();
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (this.view?.kind === 'line') this.advance();
      } else if (this.view?.kind === 'choice' && /^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < this.view.choices.length) this.engine.choose(idx);
      } else if (this.view?.kind === 'sigil') {
        const map: Record<string, SigilType> = { c: 'comfort', t: 'truth', r: 'courage' };
        const sig = map[e.key.toLowerCase()];
        if (sig) this.engine.pickSigil(sig);
      }
    });
  }

  // ---- title screen -------------------------------------------------------

  showTitle(): void {
    this.applyBackground('window');
    const hasSave = SaveManager.hasSave();

    const newBtn = el('button', { class: 'primary-btn', type: 'button' }, ['Begin a New Story']);
    newBtn.addEventListener('click', () => {
      SaveManager.clear();
      this.hideTitle();
      this.engine.startNewGame();
    });

    const children: (Node | string)[] = [
      el('div', { class: 'title-emblem', 'aria-hidden': 'true' }, ['☾']),
      el('h1', { class: 'game-title' }, ['Lumenarchive']),
      el('p', { class: 'game-subtitle' }, ['Keeper of the Moonlit Archive']),
      el('p', { class: 'title-tagline' }, ['Some memories are kept. Some are kept company.']),
    ];

    if (hasSave) {
      const resumeBtn = el('button', { class: 'primary-btn', type: 'button' }, ['Continue']);
      resumeBtn.addEventListener('click', () => {
        this.hideTitle();
        if (!this.engine.resume()) this.engine.startNewGame();
      });
      children.push(el('div', { class: 'title-actions' }, [resumeBtn, newBtn]));
    } else {
      children.push(el('div', { class: 'title-actions' }, [newBtn]));
    }

    children.push(this.buildSpeedControl());

    this.titleScreen.replaceChildren(el('div', { class: 'title-inner' }, children));
    this.titleScreen.classList.remove('hidden');
  }

  private hideTitle(): void {
    this.titleScreen.classList.add('hidden');
  }

  // ---- menu / backlog -----------------------------------------------------

  private openMenu(): void {
    const close = el('button', { class: 'ghost-btn', type: 'button' }, ['Close']);
    close.addEventListener('click', () => this.closeModals());
    const restart = el('button', { class: 'ghost-btn danger', type: 'button' }, ['Restart Story']);
    restart.addEventListener('click', () => {
      if (confirm('Restart from the first night? Your current progress will be lost.')) {
        SaveManager.clear();
        this.closeModals();
        this.engine.startNewGame();
      }
    });
    const title = el('button', { class: 'ghost-btn', type: 'button' }, ['Return to Title']);
    title.addEventListener('click', () => {
      this.closeModals();
      this.showTitle();
    });

    this.menu.replaceChildren(
      el('div', { class: 'modal-card' }, [
        el('h2', { class: 'modal-title' }, ['Menu']),
        this.buildSpeedControl(),
        el('div', { class: 'menu-actions' }, [restart, title, close]),
      ]),
    );
    this.menu.classList.remove('hidden');
  }

  private openBacklog(): void {
    const entries = this.engine.backlog();
    const list = el(
      'div',
      { class: 'backlog-list' },
      entries.length
        ? entries.map((entry) =>
            el('div', { class: 'backlog-entry' }, [
              ...(entry.speaker ? [el('span', { class: 'backlog-speaker' }, [entry.speaker])] : []),
              el('span', { class: 'backlog-text' }, [entry.text]),
            ]),
          )
        : [el('p', { class: 'backlog-empty' }, ['No dialogue yet.'])],
    );
    const close = el('button', { class: 'ghost-btn', type: 'button' }, ['Close']);
    close.addEventListener('click', () => this.closeModals());

    this.backlog.replaceChildren(
      el('div', { class: 'modal-card' }, [
        el('h2', { class: 'modal-title' }, ['Backlog']),
        list,
        el('div', { class: 'menu-actions' }, [close]),
      ]),
    );
    this.backlog.classList.remove('hidden');
    // Scroll to the most recent line.
    list.scrollTop = list.scrollHeight;
  }

  private closeModals(): void {
    this.menu.classList.add('hidden');
    this.backlog.classList.add('hidden');
  }

  private closeOverlay(): void {
    this.overlay.classList.add('hidden');
    this.overlay.replaceChildren();
  }

  // ---- shared controls ----------------------------------------------------

  private buildSpeedControl(): HTMLElement {
    const speeds: TextSpeed[] = ['slow', 'normal', 'fast', 'instant'];
    const wrap = el('div', { class: 'speed-control' }, [
      el('span', { class: 'speed-label' }, ['Text Speed']),
    ]);
    const group = el('div', { class: 'speed-options', role: 'group', 'aria-label': 'Text speed' });
    for (const speed of speeds) {
      const btn = el(
        'button',
        { class: 'speed-btn', type: 'button', 'aria-pressed': speed === this.settings.textSpeed },
        [speed],
      );
      btn.addEventListener('click', () => {
        this.settings.textSpeed = speed;
        saveSettings(this.settings);
        this.typewriter.setSpeed(speed);
        group.querySelectorAll('.speed-btn').forEach((b) =>
          b.setAttribute('aria-pressed', String(b === btn)),
        );
      });
      group.append(btn);
    }
    wrap.append(group);
    return wrap;
  }
}
