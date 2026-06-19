# Lumenarchive — Keeper of the Moonlit Archive

A short, story-driven visual novel prototype. You are the Keeper of the
**Lumenarchive**, a moonlit place where people bring the memories, secrets, and
regrets they can no longer carry alone. Over three nights, three visitors arrive
— and one of them is bound to a forgotten tragedy. Your choices decide whether
the truth is **healed**, **buried**, or **broken**.

Calm, cozy, a little melancholy. Inspired by the *structure* of conversational,
fixed-location story games — but with entirely original characters and lore.

> **Play it:** once GitHub Pages finishes deploying, the game is live at
> `https://<owner>.github.io/aurora/`.

A 10–20 minute vertical slice with anime-leaning placeholder art, a magical
"memory sigil" mechanic, relationship/trust tracking, persistent progress, and
three branching endings.

---

## Tech stack

- **TypeScript** (strict) + **Vite** — fast dev server, typed build, tiny bundle.
- **Zero runtime dependencies.** All art is generated (SVG portraits + CSS-gradient
  backgrounds + a canvas particle field), so nothing is fetched at runtime.
- Mobile-first, touch-friendly, works in portrait and landscape.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # type-check + production build to dist/
npm run preview    # serve the production build locally
npm run typecheck  # type-check only
```

## Project structure

```
src/
├── main.ts                  # bootstrap: pick art provider, build engine, mount UI
├── engine/                  # UI-agnostic game logic
│   ├── types.ts             # the story-graph data model (nodes, effects, ...)
│   ├── GameState.ts         # the story variables + safe mutators
│   ├── StoryEngine.ts       # walks the node graph, emits render-ready views
│   ├── EndingCalculator.ts  # turns accumulated variables into an ending
│   └── SaveManager.ts       # versioned localStorage persistence
├── content/                 # pure data — the actual story
│   ├── characters.ts        # cast definitions
│   ├── night1.ts .. night3.ts
│   ├── endings.ts
│   └── story.ts             # assembles everything into one bundle
├── graphics/                # the swappable art seam
│   ├── AssetProvider.ts     # interface + registry (the one seam you replace)
│   ├── PlaceholderArt.ts    # generated SVG portraits + gradient backgrounds
│   └── particles.ts         # moonlight particle canvas
├── ui/                      # the only code that touches the DOM
│   ├── UI.ts                # main controller (title, HUD, dialogue, sigils, ...)
│   ├── Typewriter.ts        # text reveal + speed setting
│   ├── Settings.ts          # persisted text-speed preference
│   └── dom.ts               # tiny element helpers
└── styles/main.css          # the entire visual-novel look
```

The dependency direction is one-way: **content → engine → UI**. The engine knows
nothing about the DOM, and content is plain data. That's what makes it easy to
extend.

---

## How it works

### Core gameplay loop

Each night a visitor arrives. You **read** dialogue, **choose** responses, learn
a piece of the central mystery, and end the encounter with a **memory sigil** —
*Comfort*, *Truth*, or *Courage*. Every choice and sigil quietly adjusts hidden
variables. After three nights, those variables resolve into one of three endings.

The sigil is the prototype's lightweight "magical interaction" (the thing that
replaces drink-making in the genre): three seconds, thematic, and it genuinely
shifts trust / kindness / truth — never cosmetic.

### Story variables (`src/engine/types.ts → GameVariables`)

| Variable | Meaning |
| --- | --- |
| `trust` (per character) | How safe each visitor feels with you. Shown as the nameplate meter. |
| `kindnessScore` | Compassionate choices. |
| `suspicionScore` | Pushy / mistrustful choices. |
| `truthDiscovered` | How much of the Tide of Lantern Reach you've uncovered. |
| `memoryFragments` | Collected lore beats (also the visible progress counter). |
| `flags` | Named booleans for fine branching (e.g. the night-three decision). |
| `sigilsUsed` | Every sigil you've offered, in order. |

Choices aren't cosmetic: they change dialogue lines, moods, which options appear
(`showIf`), and the ending.

### How endings are calculated (`src/engine/EndingCalculator.ts`)

The ending is **not** a single final button. The night-three decision sets an
intention flag, but whether it *succeeds* depends on everything you accumulated:

- **Broken Memory** — you forced the seal, or were hostile enough that trust collapsed.
- **Healing** — you chose to face it together **and** earned the trust + compassion to pull it off (the hardest to reach).
- **Hidden Truth** — you protected everyone, or tried to heal without the standing to do so; the mystery stays gently sealed (the bittersweet default).

All three are verified reachable by `scripts/smoke.ts`.

---

## Extending the prototype

### Add a new character

1. Add an entry to `src/content/characters.ts` with a unique `id`, an accent
   `color`, and a `portraitKey`. A distinct placeholder portrait is generated
   automatically.
2. Reference the character's `id` as the `speaker` of any story node.

### Add a new night

1. Create `src/content/night4.ts` exporting a `Night` (a list of nodes, an
   `entry` id). End it with `{ type: 'end', endNight: true }` — or, if it's the
   final night, `{ type: 'end', ending: 'auto' }`.
2. Import it in `src/content/story.ts` and append it to `nights`. Earlier nights
   automatically flow into it via the night-card interstitial.

Node types available: `line` (speech/narration), `choice`, `sigil`, and `end`.
`text`, `next`, `mood`, and `prompt` may each be a function of the current
variables for dynamic, reactive dialogue.

### Replace the placeholder art with real drawings

This is a **one-line swap** — see the reference implementation in
`src/graphics/AssetProvider.ts`.

1. Drop real assets under `public/art/`:
   - `public/art/portraits/<portraitKey>/<mood>.png`
   - `public/art/backgrounds/<key>.jpg`
2. Implement the `AssetProvider` interface (`portrait()` returns an `<img>` src,
   `background()` returns a CSS `background` value). Use
   `import.meta.env.BASE_URL` for GitHub-Pages-safe paths.
3. In `src/main.ts`, change the single line
   `setAssetProvider(new PlaceholderArtProvider())` to your new provider. You can
   keep `PlaceholderArtProvider` as a fallback for any asset you haven't drawn yet.

Nothing else changes — the UI keeps calling `assets.portrait(...)` and
`assets.background(...)`.

---

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages on
every push to `main` (and the working branch). It enables Pages automatically
(build type "GitHub Actions"), so no manual repo setting is normally required.
If your org restricts that, set **Settings → Pages → Source → GitHub Actions**
once.

The build's `base` path is derived from the repository name automatically, so the
asset URLs resolve correctly under `https://<owner>.github.io/<repo>/`.

---

*Original work. Characters, setting, and story are invented for this prototype.*
